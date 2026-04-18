const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

dotenv.config();

const app = express();

// ===============================
// PORT
// ===============================
const PORT = process.env.PORT || 5040;

// ===============================
// Middleware
// ===============================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===============================
// MongoDB Connection
// ===============================
let isConnected = false;

app.use(async (req, res, next) => {
  if (!isConnected) {
    try {
      await connectDB();
      isConnected = true;
      console.log("✅ MongoDB Connected");
    } catch (err) {
      console.error("❌ DB Connection Error:", err.message);
      return res.status(500).json({
        success: false,
        message: "Database connection failed",
      });
    }
  }
  next();
});

// ===============================
// Test Route
// ===============================
app.get("/", (req, res) => {
  res.send("🚀 Server Running Successfully on Port 5040");
});

// ===============================
// API Routes
// ===============================
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/company", require("./routes/companyRoutes"));
app.use("/api/team", require("./routes/teamRoutes"));

// ===============================
// 404 Route
// ===============================
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
});

// ===============================
// Error Middleware
// ===============================
app.use(errorHandler);

// ===============================
// Start Server
// ===============================
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
});