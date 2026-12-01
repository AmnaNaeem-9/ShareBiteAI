
require("./src/config/env");

const cloudinary = require("./src/config/cloudinary");

async function testCloudinary() {
    try {
        // A tiny 1x1 PNG image encoded in Base64
        const testImage =
            "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=";

        console.log("Testing direct image upload...");

        const result = await cloudinary.uploader.upload(testImage, {
            folder: "sharebite-ai/donations",
            resource_type: "image",
        });

        console.log("CLOUDINARY TEST SUCCESS!");
        console.log("Image URL:", result.secure_url);
        console.log("Public ID:", result.public_id);

        } catch (error) {
        console.error("CLOUDINARY TEST FAILED");
        console.error("Message:", error.message);
        console.error("HTTP Status:", error.http_code);
        console.error("Response:", error.error);
        console.error("Response headers:", error.response?.headers);
        console.error("Response body:", error.response?.body);
        console.error("Request ID:", error.request_id);
    }
}

testCloudinary();
