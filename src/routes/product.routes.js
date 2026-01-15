import express from "express";
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  searchProductsByCategoryandName,
  getLowStockProducts,
} from "../controllers/product.controller.js";

const router = express.Router();

// GET /api/products - Get all products
router.get("/", getProducts);

// GET /api/products/search - Search products by category and name
router.get("/search", searchProductsByCategoryandName);

// GET /api/products/low-stock - Get products with low stock
router.get("/low-stock", getLowStockProducts);

// GET /api/products/:id - Get product by ID
router.get("/:id", getProductById);

// POST /api/products - Create new product
router.post("/", createProduct);

// PUT /api/products/:id - Update product
router.put("/:id", updateProduct);

// DELETE /api/products/:id - Delete product
router.delete("/:id", deleteProduct);

export default router;
