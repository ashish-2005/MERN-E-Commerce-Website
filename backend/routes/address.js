import express from "express";

import {
    saveAddress,
    getAddresses
} from "../controllers/addressController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all address routes
router.use(protect);

// Save address
router.post("/add", saveAddress);

// Get user's addresses
router.get("/:userId", getAddresses);

export default router;