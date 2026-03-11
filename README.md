# 📊 Sales Insight Automator

[![CI/CD Pipeline](https://github.com/your-username/sales-insight-automator/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/your-username/sales-insight-automator/actions)

A production-ready AI-powered application that transforms raw sales data into professional executive summaries with instant email delivery.

## 🎯 Features

- **AI-Powered Analysis**: Leverages Google Gemini AI to generate professional executive summaries
- **Multi-Format Support**: Upload CSV and Excel files
- **Email Delivery**: Automatically send summaries to stakeholder inboxes
- **Real-Time Feedback**: Interactive UI with loading states and error messages
- **API Documentation**: Live Swagger/OpenAPI documentation
- **Security First**: Rate limiting, CORS protection, input validation, non-root containers
- **Containerized**: Production-ready Docker setup with docker-compose
- **CI/CD Ready**: GitHub Actions pipeline for automated testing and building

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- OR Node.js 20+, npm
- Google Gemini API Key (free tier available)

### Option 1: Docker Compose (Recommended)

```bash
# Clone the repository
git clone <repository-url>
cd sales-insight-automator

# Create .env file
cp backend/.env.example backend/.env

# Edit .env with your API keys
nano backend/.env

# Start the entire stack
docker-compose up -d

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# Swagger Docs: http://localhost:8000/docs
```

### Option 2: Local Development

#### Backend Setup

```bash
cd backend

# Create .env file
cp .env.example .env

# Edit with your credentials
nano .env

# Install dependencies
npm install

# Start the server
npm start
```

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 📋 Configuration

### Required Environment Variables

```env
# Google Gemini API Key (required)
GEMINI_API_KEY=your-api-key-here

# Email Delivery (optional)
GMAIL_USER=your-email@gmail.com
GMAIL_PASSWORD=your-app-password

# Server
PORT=8000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### Obtaining Gmail App Password

1. Enable 2-Factor Authentication on your Gmail account
2. Visit [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
3. Generate a password for "Mail" and "Windows Computer"
4. Use this password in `.env` as `GMAIL_PASSWORD`

## 🔒 Security Implementation

### Endpoint Protection

#### 1. **Rate Limiting**
- 10 requests per 15 minutes per IP address
- Prevents abuse and DDoS attacks

#### 2. **Input Validation**
- File type validation (CSV, XLSX only)
- File size limit: 10MB
- Email format validation
- Content type checking

#### 3. **CORS Protection**
- Whitelist allowed origins
- Credentials handling
- Only allow specified frontend URLs

#### 4. **Container Security**
- Non-root user execution (nodejs:1001)
- Minimal base images (Alpine Linux)
- dumb-init for proper signal handling
- Security headers in nginx

#### 5. **Data Protection**
- Automatic file cleanup after processing
- No sensitive data in logs
- HTTPS recommended in production

## 🛠️ API Endpoints

### POST /analyze

Upload a file and generate AI summary with optional email delivery.

**Request:**
```bash
curl -X POST http://localhost:8000/analyze \
  -F "file=@sales_data.csv" \
  -F "email=user@example.com"
```

**Response:**
```json
{
  "summary": "Professional sales analysis...",
  "emailSent": true,
  "message": "Summary generated and sent to email"
}
```

**Error Response:**
```json
{
  "error": "Invalid email address provided"
}
```

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2026-03-11T10:30:00.000Z"
}
```

### GET /docs

Interactive Swagger/OpenAPI documentation

## 📦 Docker Deployment

### Build Images Separately

```bash
# Backend
docker build -t sales-automator-backend:latest ./backend

# Frontend
docker build -t sales-automator-frontend:latest ./frontend
```

### Run with Docker Compose

```bash
docker-compose up --build

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Stop services
docker-compose down
```

## 🔄 CI/CD Pipeline

Automated workflow on push to `main` branch:

1. **Lint & Build Backend**
   - Node.js dependency installation
   - Syntax checking
   - Optional linting

2. **Lint & Build Frontend**
   - Dependencies installation
   - Linting (if configured)
   - Build production bundle

3. **Docker Build**
   - Build backend and frontend images
   - Verify image integrity

4. **Security Scan**
   - npm audit on dependencies
   - Identify vulnerabilities

## 🌐 Deployment Targets

### Backend (Render)

```bash
# Push to GitHub, then:
1. Connect repo to Render
2. Create new Web Service
3. Build command: npm install
4. Start command: npm start
5. Add environment variables from .env
6. Deploy
```

### Frontend (Vercel)

```bash
1. Connect repo to Vercel
2. Framework: Vite
3. Build command: npm run build
4. Output directory: dist
5. Environment: VITE_API_URL=<backend-url>
6. Deploy
```

## 📊 Sample Data

Use the provided test CSV file:

```csv
Date,Product_Category,Region,Units_Sold,Unit_Price,Revenue,Status
2026-01-05,Electronics,North,150,1200,180000,Shipped
2026-01-12,Home Appliances,South,45,450,20250,Shipped
2026-01-20,Electronics,East,80,1100,88000,Delivered
2026-02-15,Electronics,North,210,1250,262500,Delivered
2026-02-28,Home Appliances,North,60,400,24000,Cancelled
2026-03-10,Electronics,West,95,1150,109250,Shipped
```

## 🐛 Troubleshooting

### Backend won't start

```bash
# Check port 8000 is available
lsof -i :8000

# Verify environment variables
cat backend/.env

# Check logs
docker-compose logs backend
```

### API Key errors

- Verify `GEMINI_API_KEY` is set correctly in `.env`
- Check API key has necessary permissions
- Ensure quota limits not exceeded

### Email not sending

- Verify Gmail 2FA is enabled
- Use app-specific password, not Gmail password
- Check `GMAIL_USER` and `GMAIL_PASSWORD` match

### Docker build fails

```bash
# Clear Docker cache
docker system prune -a

# Rebuild
docker-compose up --build --no-cache
```

## 📝 Project Structure

```
sales-insight-automator/
├── backend/
│   ├── server.js           # Express API server
│   ├── swagger.js           # OpenAPI spec
│   ├── package.json         # Dependencies
│   ├── .env.example         # Environment template
│   ├── Dockerfile           # Container definition
│   └── uploads/             # Temporary file storage
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Main component
│   │   ├── App.css          # Styling
│   │   └── main.jsx         # Entry point
│   ├── package.json
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml       # Multi-container orchestration
└── .github/
    └── workflows/
        └── ci-cd.yml        # GitHub Actions pipeline
```

## 🔐 Security Best Practices

1. **Never commit `.env` files** - use `.env.example` template
2. **Use strong API keys** - rotate regularly
3. **Enable HTTPS** in production (use reverse proxy)
4. **Monitor logs** for suspicious activity
5. **Run containers as non-root** - configured in Dockerfile
6. **Keep dependencies updated** - run `npm audit` regularly

## 📈 Performance Optimization

- Multi-stage Docker builds reduce image size
- Nginx gzip compression enabled
- Asset caching for static files
- Connection pooling for email service
- Minimal Alpine Linux base images

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

## 🆘 Support

For issues and questions:
- Open a GitHub issue
- Check existing documentation
- Review error messages carefully

## 🙏 Acknowledgments

- Google Gemini AI for powerful language model
- Express.js for robust backend framework
- React for interactive frontend
- Docker for containerization
- GitHub Actions for CI/CD automation

---

**Created with ❤️ for sales teams everywhere**
