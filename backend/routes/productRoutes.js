import express from "express";

import {
    createProduct,
    getProducts,
    updateProduct,
    deleteProduct
} from "../controllers/productController.js";

import {
    protect,
    adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route
router.get("/", getProducts);

// Admin-only routes
router.post("/add", protect, adminOnly, createProduct);

router.put("/update/:id", protect, adminOnly, updateProduct);

router.delete("/delete/:id", protect, adminOnly, deleteProduct);

export default router;