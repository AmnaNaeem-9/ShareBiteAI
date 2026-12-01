
// Load environment variables before importing app or other services
const { PORT } = require("./config/env");

const app = require("./app");
const connectDB = require("./config/db");
const mongoose = require("mongoose");

const startServer = async () => {
    try {
        // Connect to MongoDB before accepting requests
        await connectDB();

        const server = app.listen(PORT, () => {
            console.log(`ShareBite AI server running on port ${PORT}`);
            console.log(`Health check: http://localhost:${PORT}/api/health`);
        });

        // Graceful shutdown
        const shutdown = async (signal) => {
            console.log(`${signal} received. Shutting down...`);

            server.close(async () => {
                await mongoose.disconnect();
                console.log("MongoDB disconnected.");
                process.exit(0);
            });
        };

        process.on("SIGINT", () => shutdown("SIGINT"));
        process.on("SIGTERM", () => shutdown("SIGTERM"));

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
