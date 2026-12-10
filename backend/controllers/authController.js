import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";

// Signup validation
const signupSchema = z.object({
    name: z.string().trim().min(2).max(100),

    email: z.string().trim().email().toLowerCase(),

    password: z.string()
        .min(8, "Password must contain at least 8 characters")
        .refine(
            (password) => Buffer.byteLength(password, "utf8") <= 72,
            "Password must not exceed 72 bytes"
        )
});

// Login validation
const loginSchema = z.object({
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(1)
});

// ===========================
// SIGNUP USER
// ===========================

export const signupUser = async (req, res) => {
    try {

        // Validate input
        const validation = signupSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: "Invalid input",
                errors: validation.error.issues.map(issue => ({
                    field: issue.path.join("."),
                    message: issue.message
                }))
            });
        }

        const { name, email, password } = validation.data;

        // Check existing user
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(409).json({
                message: "User already exists"
            });
        }

        // Hash password
        const hashPassword = await bcrypt.hash(password, 12);

        // Create new user
        await User.create({
            name,
            email,
            password: hashPassword,
            role: "user"
        });

        return res.status(201).json({
            success: true,
            message: "User registered successfully"
        });

    } catch (error) {

        // Handle duplicate email
        if (error.code === 11000) {
            return res.status(409).json({
                message: "User already exists"
            });
        }

        console.error("Signup error:", error.name);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// ===========================
// LOGIN USER
// ===========================

export const loginUser = async (req, res) => {
    try {

        // Validate input
        const validation = loginSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: "Invalid email or password format"
            });
        }

        const { email, password } = validation.data;

        // Find user and explicitly retrieve password
        const user = await User.findOne({ email })
            .select("+password");

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Compare password
        const match = await bcrypt.compare(
            password,
            user.password
        );

        if (!match) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Generate access token
        const token = jwt.sign(
            { id: user._id.toString() },
            process.env.JWT_SECRET,
            {
                algorithm: "HS256",
                expiresIn: "15m"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role || "user"
            }
        });

    } catch (error) {

        console.error("Login error:", error.name);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};