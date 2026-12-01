
const cloudinary = require("cloudinary").v2;

// Read Cloudinary credentials from environment variables
const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

// Stop startup if any Cloudinary credential is missing
if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
        "Cloudinary configuration error: Check CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in server/.env"
    );
}

// Configure Cloudinary
cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
});

// Safe diagnostic: never print the API secret
console.log("Cloudinary configuration loaded:", {
    cloudName,
    apiKeyLoaded: Boolean(apiKey),
    apiSecretLoaded: Boolean(apiSecret),
});

module.exports = cloudinary;
