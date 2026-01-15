import Product from "../models/product.shema.js";
import { logger } from "../lib/logger.js";
import {
  sendSuccessResponse,
  sendErrorResponse,
} from "../lib/responseHelper.js";

// Controller to create a new product
export const createProduct = async (req, res) => {
  try {
    const { name, price, category, notes } = req.body;

    const newProduct = await Product.create({
      name,
      price,
      category,
      notes,
    });
    logger.info(`Product created: ${newProduct._id}`);
    sendSuccessResponse(res, newProduct, "Product created successfully", 201);
  } catch (error) {
    logger.error(`Error creating product: ${error.message}`);
    sendErrorResponse(res, "Failed to create product", 500, error.message);
  }
};

// Controller to get all active products
// with optional pagination
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true });
    sendSuccessResponse(res, products, "Products retrieved successfully");
  } catch (error) {
    logger.error(`Error retrieving products: ${error.message}`);
    sendErrorResponse(res, "Failed to retrieve products", 500, error.message);
  }
};

// Controller to get a product by ID
// example: /api/products/:id
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product || !product.isActive) {
      logger.warn(`Product not found: ${id}`);
      return sendErrorResponse(res, "Product not found", 404);
    }
    sendSuccessResponse(res, product, "Product retrieved successfully");
  } catch (error) {
    logger.error(`Error retrieving product: ${error.message}`);
    sendErrorResponse(res, "Failed to retrieve product", 500, error.message);
  }
};

// Controller to update a product by ID
// example: /api/products/:id
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const updatedProduct = await Product.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!updatedProduct) {
      logger.warn(`Product not found for update: ${id}`);
      return sendErrorResponse(res, "Product not found", 404);
    }
    logger.info(`Product updated: ${id}`);
    sendSuccessResponse(res, updatedProduct, "Product updated successfully");
  } catch (error) {
    logger.error(`Error updating product: ${error.message}`);
    sendErrorResponse(res, "Failed to update product", 500, error.message);
  }
};

// Controller to delete (soft delete) a product by ID
// example: /api/products/:id
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedProduct = await Product.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );
    if (!deletedProduct) {
      logger.warn(`Product not found for deletion: ${id}`);
      return sendErrorResponse(res, "Product not found", 404);
    }
    logger.info(`Product deleted (soft): ${id}`);
    sendSuccessResponse(res, deletedProduct, "Product deleted successfully");
  } catch (error) {
    logger.error(`Error deleting product: ${error.message}`);
    sendErrorResponse(res, "Failed to delete product", 500, error.message);
  }
};

// Controller to search products by category and name
// example: /api/products/search?category=snacks&name=chips
// both category and name are optional
export const searchProductsByCategoryandName = async (req, res) => {
  try {
    const { category, name } = req.query;
    const query = { isActive: true };
    if (category) {
      query.category = category;
    }
    if (name) {
      query.name = { $regex: name, $options: "i" }; // case-insensitive search
    }
    const products = await Product.find(query);
    sendSuccessResponse(res, products, "Products retrieved successfully");
  } catch (error) {
    logger.error(`Error searching products: ${error.message}`);
    sendErrorResponse(res, "Failed to search products", 500, error.message);
  }
};

// Controller to get products with low stock
// example: /api/products/low-stock?threshold=5
// threshold is optional, default is 5
export const getLowStockProducts = async (req, res) => {
  try {
    const threshold = req.query.threshold ? Number(req.query.threshold) : 5;
    const lowStockProducts = await Product.find({
      isActive: true,
      stock: { $lte: threshold },
    });
    sendSuccessResponse(
      res,
      lowStockProducts,
      "Low stock products retrieved successfully"
    );
  } catch (error) {
    logger.error(`Error retrieving low stock products: ${error.message}`);
    sendErrorResponse(
      res,
      "Failed to retrieve low stock products",
      500,
      error.message
    );
  }
};
