const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const fs = require("fs");
const morgan = require("morgan");
const path = require("path");
const rateLimit = require("express-rate-limit");

const indexRouter = require("./src/routes/index");

const app = express();

// Morgan access log stream
const accessLogStream = fs.createWriteStream(
  path.join(__dirname, "access.log"),
  { flags: "a" }
);

// Logger middleware
app.use(morgan("combined", { stream: accessLogStream }));

// MongoDB connection
const mongoDB = process.env.MONGO_URI || "mongodb://localhost:27017/spendwise-new";

main().catch((err) => console.log(err));

async function main() {
  await mongoose.connect(mongoDB);
  console.log("✅ MongoDB connected");
}

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors({
  origin: '*',
  exposedHeaders: ["Authorization", "Link"]
}));

// Rate Limiters
const authenticatedLimiter = rateLimit({
  windowMs: 1000,
  max: 15,
  message: "Too many requests, please try again later.",
});
const nonAuthenticatedLimiter = rateLimit({
  windowMs: 1000,
  max: 15,
  message: "Too many requests, please try again later.",
});

// Choose limiter based on authentication
app.use((req, res, next) => {
  if (req.user) {
    authenticatedLimiter(req, res, next);
  } else {
    nonAuthenticatedLimiter(req, res, next);
  }
});

// Logging route access
app.use((req, res, next) => {
  console.log(`Received request for route: ${req.originalUrl}`);
  next();
});

// Mount API routes
app.use("/api", indexRouter);

// Start server
const PORT = process.env.PORT || 4600;
app.listen(PORT, () => {
  console.log(`🚀 SpendWise API running at http://localhost:${PORT}`);
});

module.exports = app;
