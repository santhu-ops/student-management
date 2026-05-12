const express = require("express");
const cors    = require("cors");
const morgan  = require("morgan");

const studentRoutes = require("./routes/students");
const courseRoutes  = require("./routes/courses");

const app  = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Student Management API is running!",
    version: "1.0.0"
  });
});

// Routes
app.use("/api/students", studentRoutes);
app.use("/api/courses",  courseRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Error Handler
app.use((err, req, res, next) => {
  res.status(500).json({
    success: false,
    message: "Server Error",
    error: err.message
  });
});

// Start Server
app.listen(PORT, () => {
  console.log("\n✅ Student Management API running!");
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log("\n📋 ENDPOINTS:");
  console.log("   GET    /api/health");
  console.log("   GET    /api/students");
  console.log("   GET    /api/students/stats");
  console.log("   GET    /api/students/:id");
  console.log("   POST   /api/students");
  console.log("   PUT    /api/students/:id");
  console.log("   PATCH  /api/students/:id/fees");
  console.log("   DELETE /api/students/:id");
  console.log("   GET    /api/courses");
  console.log("   GET    /api/courses/:id\n");
});