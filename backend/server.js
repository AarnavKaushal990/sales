const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");
const express = require("express");
const multer = require("multer");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const nodemailer = require("nodemailer");
const rateLimit = require("express-rate-limit");
const XLSX = require("xlsx");
require("dotenv").config();

const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();

// Security: CORS - only allow specified origins in production
const allowedOrigins = process.env.CLIENT_URL ? [process.env.CLIENT_URL] : ["http://localhost:5173", "http://localhost:3000"];
app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

// Security: Rate limiting
const analyzeLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: "Too many requests, please try again later"
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const upload = multer({ 
  dest: "uploads/",
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (['.csv', '.xlsx', '.xls'].includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV and Excel files are allowed'));
    }
  }
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Email Configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASSWORD
  }
});

// Utility: Validate email format
const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

// Utility: Parse CSV data
const parseCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', (error) => reject(error));
  });
};

// Utility: Parse Excel data
const parseExcel = (filePath) => {
  try {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);
    return Promise.resolve(data);
  } catch (error) {
    return Promise.reject(error);
  }
};

// Utility: Generate AI summary
const generateAISummary = async (data) => {
  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash"
  });

  const prompt = `
Analyze the following sales dataset and provide a professional executive summary in 2-3 paragraphs.

Dataset:
${JSON.stringify(data, null, 2)}

Provide:
• Total revenue insight
• Top performing region/category
• Product trends
• Key business recommendations

Format the response as a professional business summary suitable for executive presentation.
`;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  return response.text();
};

// Utility: Send email
const sendEmail = async (recipientEmail, summary, fileName) => {
  const mailOptions = {
    from: process.env.GMAIL_USER,
    to: recipientEmail,
    subject: `Sales Insight Summary - ${fileName}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2 style="color: #2c3e50;">Sales Insight Summary</h2>
        <p>Dear Team Member,</p>
        <p>Your AI-generated sales analysis is ready:</p>
        <div style="background-color: #ecf0f1; padding: 15px; border-radius: 5px; margin: 20px 0;">
          ${summary.replace(/\n/g, '<br>')}
        </div>
        <p>Generated on: ${new Date().toLocaleString()}</p>
        <p>Best regards,<br>Sales Insight Automator</p>
      </div>
    `
  };

  return transporter.sendMail(mailOptions);
};


/**
 * @swagger
 * /analyze:
 *   post:
 *     summary: Upload sales data and generate AI summary
 *     description: Upload a CSV or Excel file containing sales data and optionally send summary to email
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *               email:
 *                 type: string
 *                 description: Optional recipient email for the summary
 *     responses:
 *       200:
 *         description: AI summary generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 summary:
 *                   type: string
 *                 emailSent:
 *                   type: boolean
 *       400:
 *         description: Bad request (missing file, invalid email, etc)
 *       500:
 *         description: Server error
 */

app.post("/analyze", analyzeLimit, upload.single("file"), async (req, res) => {

  try {
    // Validate file was uploaded
    if (!req.file) {
      console.error("FILE ERROR: No file uploaded");
      return res.status(400).json({
        error: "No file uploaded. Please select a CSV or Excel file."
      });
    }

    // Validate API key exists
    if (!process.env.GEMINI_API_KEY) {
      console.error("CONFIG ERROR: GEMINI_API_KEY not set");
      return res.status(500).json({
        error: "Server configuration error: API key not configured"
      });
    }

    // Parse file based on type
    let results;
    const filePath = req.file.path;
    const fileName = req.file.originalname;
    const ext = path.extname(fileName).toLowerCase();

    console.log(`Processing file: ${fileName}`);

    if (ext === '.csv') {
      results = await parseCSV(filePath);
    } else if (['.xlsx', '.xls'].includes(ext)) {
      results = await parseExcel(filePath);
    } else {
      return res.status(400).json({
        error: "Invalid file format. Please upload a CSV or Excel file."
      });
    }

    if (results.length === 0) {
      return res.status(400).json({
        error: "File is empty. Please upload a file with sales data."
      });
    }

    console.log(`Successfully parsed ${results.length} rows from ${fileName}`);

    // Generate AI summary
    console.log("Generating AI summary...");
    const summary = await generateAISummary(results);

    console.log("AI summary generated successfully");

    let emailSent = false;
    let emailResponse = null;

    // Send email if provided
    if (req.body.email || req.query.email) {
      const recipientEmail = req.body.email || req.query.email;
      
      if (!validateEmail(recipientEmail)) {
        return res.status(400).json({
          error: "Invalid email address provided",
          summary: summary
        });
      }

      if (process.env.GMAIL_USER && process.env.GMAIL_PASSWORD) {
        try {
          emailResponse = await sendEmail(recipientEmail, summary, fileName);
          emailSent = true;
          console.log(`Email sent successfully to ${recipientEmail}`);
        } catch (emailError) {
          console.error("EMAIL ERROR:", emailError.message);
          // Don't fail the entire request if email fails
          console.log("Summary generated but email could not be sent");
        }
      } else {
        console.log("Email service not configured, skipping email delivery");
      }
    }

    // Cleanup uploaded file
    fs.unlink(filePath, (err) => {
      if (err) console.error("Error deleting file:", err);
    });

    res.json({
      summary: summary,
      emailSent: emailSent,
      message: emailSent ? "Summary generated and sent to email" : "Summary generated successfully"
    });

  } catch (error) {
    console.error("ERROR:", error.message || error);

    // Cleanup file on error
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error("Error deleting file:", err);
      });
    }

    res.status(500).json({
      error: "Error processing file: " + (error.message || "Unknown error")
    });
  }

});

app.get("/", (req, res) => {
  res.json({
    message: "Sales Insight Automator API",
    version: "1.0.0",
    docs: "/docs",
    endpoints: {
      analyze: "/analyze (POST)"
    }
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API docs available at http://localhost:${PORT}/docs`);
});