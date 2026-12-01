
const mongoose = require("mongoose");
const { MONGODB_URI } = require("./env");

// Reuse the connection promise in Vercel serverless instances
let connectionPromise = null;

const connectDB = async () => {
    // Return immediately if MongoDB is already connected
    if (mongoose.connection.readyState === 1) {
        return mongoose;
    }

    // Reuse an existing connection attempt
    if (connectionPromise) {
        return connectionPromise;
    }

    try {
        connectionPromise = mongoose.connect(MONGODB_URI, {
            serverSelectionTimeoutMS: 10000,
        });

        await connectionPromise;

        console.log(
            `MongoDB connected successfully: ${mongoose.connection.host}`
        );

        return mongoose;
    } catch (error) {
        // Allow another connection attempt if this one fails
        connectionPromise = null;

        console.error("MongoDB connection failed:", error.message);
        throw error;
    }
};

module.exports = connectDB;
