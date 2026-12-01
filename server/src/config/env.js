
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const requiredVariables = ["MONGODB_URI", "JWT_SECRET"];

const missingVariables = requiredVariables.filter(
    (variable) => !process.env[variable]
);

if (missingVariables.length > 0) {
    throw new Error(
        `Missing environment variables: ${missingVariables.join(", ")}`
    );
}

module.exports = {
    NODE_ENV: process.env.NODE_ENV || "development",
    PORT: Number(process.env.PORT) || 5000,
    MONGODB_URI: process.env.MONGODB_URI,
    JWT_SECRET: process.env.JWT_SECRET,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "1d",
    CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",

    // FastAPI ML service URL
    ML_SERVICE_URL:
        process.env.ML_SERVICE_URL || "http://127.0.0.1:8000",
};
