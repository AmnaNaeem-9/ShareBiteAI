
const { z } = require("zod");

const requestSchema = z.object({
    donationId: z.string().regex(
        /^[0-9a-fA-F]{24}$/,
        "Invalid donation ID."
    ),

    message: z.string()
        .trim()
        .max(500, "Message cannot exceed 500 characters.")
        .optional(),

});

module.exports = { requestSchema };
