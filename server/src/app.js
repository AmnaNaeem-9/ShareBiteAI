
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");

const { CLIENT_URL } = require("./config/env");

const authRoutes = require("./routes/authRoutes");
const donationRoutes = require("./routes/donationRoutes");
const requestRoutes = require("./routes/requestRoutes");
const organizationRoutes = require("./routes/organizationRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const matchingRoutes = require("./routes/matchingRoutes");
const connectDB = require("./config/db");

const errorHandler = require("./middleware/errorMiddleware");

const app = express();

// Security headers
app.use(helmet());

// Frontend connection
app.use(
    cors({
        origin: CLIENT_URL,
        credentials: true,
    })
);

// Request parsing
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());

// General API rate limit
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please try again later.",
    },
});

app.use("/api", apiLimiter);
// Connect to MongoDB before processing API requests
app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        next(error);
    }
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Donation routes
app.use("/api/donations", donationRoutes);
// Donation request routes
app.use("/api/requests", requestRoutes);
// Organization routes
app.use("/api/organizations", organizationRoutes);
// Settings routes
app.use("/api/settings", settingsRoutes);
// Smart Donation Matching routes
app.use("/api/matching", matchingRoutes);

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ShareBite AI backend is running.",
        timestamp: new Date().toISOString(),
    });
});

// Centralized error handler (must be after routes)
app.use(errorHandler);

module.exports = app;
