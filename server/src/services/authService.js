
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const { JWT_SECRET, JWT_EXPIRES_IN } = require("../config/env");
const sendEmail = require("../utils/sendEmail");

// Generate JWT token
const generateToken = (userId) => {
    return jwt.sign(
        { id: userId },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
    );
};

// Remove sensitive fields from user response
const formatUser = (user) => ({
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    phone: user.phone,
});

// Register a new user
const registerUser = async (userData) => {
    const { fullName, email, password, role, phone } = userData;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        const error = new Error("An account with this email already exists");
        error.statusCode = 409;
        throw error;
    }

    const user = await User.create({
        fullName,
        email,
        password,
        role,
        phone,
    });

    const token = generateToken(user._id);

    return {
        user: formatUser(user),
        token,
    };
};

// Login an existing user
const loginUser = async (email, password) => {
    const user = await User.findOne({ email }).select("+password");

    if (!user || !user.isActive) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    const token = generateToken(user._id);

    return {
        user: formatUser(user),
        token,
    };
};

// Request a password reset
const forgotPasswordUser = async (email) => {
    const user = await User.findOne({
        email: email.toLowerCase().trim(),
        isActive: true,
    });

    // Generic response for unknown or inactive accounts
    if (!user) {
        return;
    }

    // Generate a secure random token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash the token before storing it
    const hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    // Store token hash and expiry (15 minutes)
    user.passwordResetToken = hashedToken;
    user.passwordResetExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    const frontendUrl = process.env.FRONTEND_URL;

    if (!frontendUrl) {
        throw new Error("FRONTEND_URL is not configured");
    }

    const resetLink = `${frontendUrl}/reset-password/${resetToken}`;

    try {
        await sendEmail({
            to: user.email,
            subject: "ShareBite AI - Password Reset",
            text: `Hello ${user.fullName},

We received a request to reset your ShareBite AI password.

Open this link to create a new password:
${resetLink}

This link expires in 15 minutes. If you did not request this, you can ignore this email.`,
            html: `
                <h2>Password Reset - ShareBite AI</h2>
                <p>Hello ${user.fullName},</p>
                <p>We received a request to reset your password.</p>
                <p>
                    <a href="${resetLink}"
                       style="background:#21865B;color:white;padding:12px 20px;text-decoration:none;border-radius:6px;">
                       Reset Password
                    </a>
                </p>
                <p>This link expires in 15 minutes.</p>
                <p>If you did not request this, you can ignore this email.</p>
            `,
        });
    } catch (error) {
        // Invalidate token if email delivery fails
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        await user.save();

        throw error;
    }
};

// Reset password using the token
const resetPasswordUser = async (token, newPassword) => {
    if (!token) {
        const error = new Error("Reset token is required");
        error.statusCode = 400;
        throw error;
    }

    // Hash the received token to compare with database
    const hashedToken = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    const user = await User.findOne({
        passwordResetToken: hashedToken,
        passwordResetExpires: { $gt: Date.now() },
        isActive: true,
    }).select("+passwordResetToken +passwordResetExpires");

    if (!user) {
        const error = new Error("Invalid or expired password reset link");
        error.statusCode = 400;
        throw error;
    }

    if (typeof newPassword !== "string" || newPassword.length < 8) {
        const error = new Error("Password must be at least 8 characters long");
        error.statusCode = 400;
        throw error;
    }

    // Update password (existing pre-save hook hashes it)
    user.password = newPassword;

    // Invalidate reset token after successful use
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;

    await user.save();
};

module.exports = {
    registerUser,
    loginUser,
    forgotPasswordUser,
    resetPasswordUser,
};
