const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5055;

/**
 * TRUST PROXY (NGINX VPS FIX)
 */
app.set("trust proxy", 1);

/**
 * CORS (FIXED - NO MORE WRONG ORIGIN ISSUE)
 */
const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "https://shreemwell.in",
  "https://www.shreemwell.in",
   "https://me.shreemwell.in",
];

app.use(cors({
  origin: function (origin, callback) {
    // allow server-to-server / postman
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    console.log("❌ CORS Blocked:", origin);
    return callback(null, false);
  },
  credentials: true
}));



/**
 * BODY PARSER
 */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/**
 * DB CONNECTION
 */
connectDB()
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => {
    console.error("❌ DB Error:", err.message);
    process.exit(1);
  });

/**
 * HEALTH CHECK
 */
app.get("/api/v1/health", (req, res) => {
  res.json({
    success: true,
    message: "API running 🚀"
  });
});

/**
 * ROUTES (ONLY YOUR EXISTING FILES)
 */
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/company", require("./routes/companyRoutes"));
app.use("/api/team", require("./routes/teamRoutes"));   // optional but you HAVE it

/**
 * ❌ DO NOT ADD THIS unless file exists
 * app.use("/api/events", require("./routes/eventRoutes"));
 */

/**
 * 404 HANDLER (FIXED - NO "*")
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Not Found - ${req.originalUrl}`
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
