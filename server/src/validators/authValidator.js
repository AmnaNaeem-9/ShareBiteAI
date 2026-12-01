
const { z } = require("zod");

// Registration validation
const registerSchema = z.object({
    fullName: z
        .string()
        .trim()
        .min(2, "Name must contain at least 2 characters")
        .max(80, "Name cannot exceed 80 characters"),

    email: z
        .string()
        .trim()
        .email("Please enter a valid email address")
        .max(254)
        .transform((value) => value.toLowerCase()),

    password: z
        .string()
        .min(8, "Password must contain at least 8 characters")
        .max(72, "Password cannot exceed 72 characters"),

    role: z.enum(["donor", "recipient"], {
        error: "Role must be donor or recipient",
    }),

    phone: z
        .string()
        .trim()
        .max(20, "Phone number cannot exceed 20 characters")
        .optional()
        .default(""),
});

// Login validation
const loginSchema = z.object({
    email: z
        .string()
        .trim()
        .email("Please enter a valid email address")
        .max(254)
        .transform((value) => value.toLowerCase()),

    password: z
        .string()
        .min(1, "Password is required")
        .max(72, "Invalid password"),
});

module.exports = {
    registerSchema,
    loginSchema,
};
