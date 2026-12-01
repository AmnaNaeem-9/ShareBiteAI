
const multer = require("multer");

// Store uploaded images temporarily in memory
const storage = multer.memoryStorage();

// Allow image files only
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new Error("Only image files are allowed."), false);
    }
};

// Configure Multer
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // Maximum 5 MB
    },
});

module.exports = upload;
