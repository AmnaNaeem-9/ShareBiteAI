
const {
    registerUser,
    loginUser,
    forgotPasswordUser,
    resetPasswordUser,
} = require("../services/authService");

const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: 24 * 60 * 60 * 1000,
};

const register = async (req, res) => {
    const { user, token } = await registerUser(req.body);

    res.cookie("token", token, cookieOptions);

    res.status(201).json({
        success: true,
        message: "Account registered successfully",
        user,
    });
};

const login = async (req, res) => {
    const { email, password } = req.body;

    const { user, token } = await loginUser(email, password);

    res.cookie("token", token, cookieOptions);

    res.status(200).json({
        success: true,
        message: "Login successful",
        user,
    });
};

// Get currently logged-in user
const getMe = (req, res) => {
    res.status(200).json({
        success: true,
        user: req.user,
    });
};

// Logout
const logout = (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: isProduction,
        sameSite: "lax",
        path: "/",
    });

    res.status(200).json({
        success: true,
        message: "Logout successful",
    });
};

// Request password reset email
const forgotPassword = async (req, res) => {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
        return res.status(400).json({
            success: false,
            message: "Please provide a valid email address",
        });
    }

    await forgotPasswordUser(email);

    res.status(200).json({
        success: true,
        message: "If an account exists with this email, a password reset link has been sent.",
    });
};

// Reset password
const resetPassword = async (req, res) => {
    const { token, password } = req.body;

    if (!token || !password) {
        return res.status(400).json({
            success: false,
            message: "Reset token and new password are required",
        });
    }

    await resetPasswordUser(token, password);

    res.status(200).json({
        success: true,
        message: "Password has been reset successfully. You can now log in.",
    });
};

module.exports = {
    register,
    login,
    getMe,
    logout,
    forgotPassword,
    resetPassword,
};
