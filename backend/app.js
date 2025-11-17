import express from "express";
import axios from "axios";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const PYTHON_MODEL_URL = process.env.PYTHON_MODEL_URL || "http://127.0.0.1:5000";

// Middleware
app.use(express.json());
app.use(cors());

// Health check endpoint
app.get("/", (req, res) => {
  res.json({ 
    status: "Backend is running! 🚀",
    endpoints: {
      message: "POST /api/message",
      health: "GET /health"
    }
  });
});

// Health check for Python model
app.get("/health", async (req, res) => {
  try {
    const response = await axios.get(`${PYTHON_MODEL_URL}/health`);
    res.json({ 
      backend: "healthy",
      model: response.data 
    });
  } catch (error) {
    res.status(500).json({ 
      backend: "healthy",
      model: "unavailable",
      error: "Python model service is not running"
    });
  }
});

// Main message endpoint - forwards to Python ML model
app.post("/api/message", async (req, res) => {
  const { message } = req.body;

  if (!message || message.trim() === "") {
    return res.status(400).json({ error: "Message cannot be empty" });
  }

  try {
    console.log(`📩 Received message: "${message}"`);
    
    // Forward to Python model
    const response = await axios.post(`${PYTHON_MODEL_URL}/predict`, { 
      message 
    }, {
      timeout: 30000 // 30 second timeout
    });

    console.log(`✅ Model response received`);
    
    res.json({ 
      reply: response.data.reply,
      sentiment: response.data.sentiment || "neutral"
    });

  } catch (error) {
    console.error("❌ Error:", error.message);
    
    if (error.code === "ECONNREFUSED") {
      res.status(503).json({ 
        error: "ML model service is not running. Please start the Python server.",
        details: "Run 'python app.py' in the model folder"
      });
    } else if (error.code === "ETIMEDOUT") {
      res.status(504).json({ 
        error: "Model response timeout",
        details: "The model took too long to respond"
      });
    } else {
      res.status(500).json({ 
        error: "Failed to get response from model",
        details: error.message
      });
    }
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📡 Expecting Python model at ${PYTHON_MODEL_URL}`);
  console.log(`\n📋 Available endpoints:`);
  console.log(`   GET  /          - Server info`);
  console.log(`   GET  /health    - Health check`);
  console.log(`   POST /api/message - Send chat message`);
});
