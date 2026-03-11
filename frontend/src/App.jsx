import { useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);
  const [email, setEmail] = useState("");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [emailSent, setEmailSent] = useState(false);

  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a CSV or Excel file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    if (email) {
      formData.append("email", email);
    }

    try {
      setLoading(true);
      setError("");
      setSummary("");
      setSuccess("");
      setEmailSent(false);

      const res = await axios.post(`${API_BASE_URL}/analyze`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setSummary(res.data.summary);
      setSuccess(res.data.message || "Summary generated successfully!");
      setEmailSent(res.data.emailSent || false);
      setFile(null);
      setEmail("");

    } catch (err) {
      console.error(err);
      const errorMsg = err.response?.data?.error || err.message || "Error generating summary";
      setError(errorMsg);
    }

    setLoading(false);
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>📊 Sales Insight Automator</h1>
        <p>Transform your sales data into actionable AI insights instantly</p>
      </header>

      <main className="main-content">
        <div className="card">
          <h2>Upload Your Data</h2>
          
          <div className="form-group">
            <label htmlFor="file-input">📁 Select File (CSV or Excel)</label>
            <input
              id="file-input"
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={(e) => setFile(e.target.files[0])}
              disabled={loading}
              className="file-input"
            />
            {file && <p className="file-name">✓ {file.name} selected</p>}
          </div>

          <div className="form-group">
            <label htmlFor="email-input">📧 Recipient Email (Optional)</label>
            <input
              id="email-input"
              type="email"
              placeholder="your-email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="email-input"
            />
            <small>Leave empty to skip email delivery</small>
          </div>

          <button 
            onClick={handleUpload} 
            disabled={!file || loading}
            className="submit-button"
          >
            {loading ? "⏳ Processing..." : "🚀 Generate Summary"}
          </button>
        </div>

        {error && (
          <div className="alert alert-error">
            <strong>❌ Error:</strong> {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            <strong>✅ Success:</strong> {success}
            {emailSent && <p>Email has been sent to the recipient.</p>}
          </div>
        )}

        {summary && (
          <div className="card result-card">
            <h2>📈 AI Summary</h2>
            <div className="summary-content">
              {summary.split('\n').map((line, idx) => (
                <p key={idx}>{line}</p>
              ))}
            </div>
            <button 
              onClick={() => {
                navigator.clipboard.writeText(summary);
                setSuccess("Summary copied to clipboard!");
              }}
              className="copy-button"
            >
              📋 Copy to Clipboard
            </button>
          </div>
        )}
      </main>

      <footer className="footer">
        <p>Powered by Google Gemini AI • Secure File Processing • Enterprise-Ready</p>
      </footer>
    </div>
  );
}

export default App;