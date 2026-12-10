import express from "express";

import {
    addToCart,
    removeItem,
    updateQuantity,
    getCart
} from "../controllers/cartController.js";

// Import authentication middleware
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all cart routes
router.use(protect);

// Add item
router.post("/add", addToCart);

// Remove item
router.post("/remove", removeItem);

// Update quantity
router.post("/update", updateQuantity);

// Get cart
router.get("/:userId", getCart);

export default router;