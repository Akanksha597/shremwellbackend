const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5055;

/**
 * TRUST PROXY
 */
app.set("trust proxy", 1);

/**
 * CORS
 */
const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "https://shreemwell.in",
  "https://www.shreemwell.in",
  "https://me.shreemwell.in",
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow Postman / Thunder Client / Server-to-Server
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.log("❌ CORS Blocked:", origin);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

/**
 * BODY PARSER
 */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/**
 * DEBUG MIDDLEWARE
 */
app.use((req, res, next) => {
  console.log("\n==============================");
  console.log("Method:", req.method);
  console.log("URL:", req.originalUrl);
  console.log("Content-Type:", req.headers["content-type"]);
  console.log("Body:", req.body);
  console.log("==============================\n");
  next();
});

/**
 * DATABASE CONNECTION
 */
connectDB()
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => {
    console.error("❌ MongoDB Error:", err.message);
    process.exit(1);
  });

/**
 * HEALTH CHECK
 */
app.get("/api/v1/health", (req, res) => {
  res.json({
    success: true,
    message: "API Running 🚀",
  });
});

/**
 * ROUTES
 */
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/company", require("./routes/companyRoutes"));
app.use("/api/team", require("./routes/teamRoutes"));
app.use("/api/contacts", require("./routes/contactRoutes"));
app.use(
    "/api/connection-requests",
    require("./routes/connectionRequestRoutes")
);

/**
 * 404
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route Not Found: ${req.originalUrl}`,
  });
});

/**
 * ERROR HANDLER
 */
app.use(errorHandler);

/**
 * START SERVER
 */
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
});