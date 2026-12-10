import Address from "../models/Address.js";
import { z } from "zod";

// Address validation
const addressSchema = z.object({
    fullName: z.string().trim().min(2).max(100),

    phone: z.string().trim().regex(
        /^[6-9]\d{9}$/,
        "Invalid mobile number"
    ),

    addressLine: z.string().trim().min(5).max(300),

    city: z.string().trim().min(2).max(100),

    state: z.string().trim().min(2).max(100),

    pincode: z.string().trim().regex(
        /^[1-9]\d{5}$/,
        "Invalid PIN code"
    )
});

// Save address
export const saveAddress = async (req, res) => {
    try {
        const validation = addressSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: "Invalid address details",
                errors: validation.error.issues
            });
        }

        const userId = req.user._id;

        const address = await Address.create({
            ...validation.data,
            userId
        });

        return res.status(201).json({
            success: true,
            message: "Address saved successfully",
            address
        });

    } catch (error) {
        console.error(error.name);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// Get authenticated user's addresses
export const getAddresses = async (req, res) => {
    try {
        const userId = req.user._id;

        const addresses = await Address.find({
            userId
        }).sort({ createdAt: -1 });

        return res.status(200).json(addresses);

    } catch (error) {
        console.error(error.name);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};