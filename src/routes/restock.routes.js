import express from "express";
import {
  createRestockItems,
  createCustomRestockItem,
  getRestockItems,
  getByDate,
  getUnpurchasedRestockItems,
  markRestockItemAsPurchased,
  deleteRestockItem,
  deleteAllRestockItems,
  deleteAllPurchasedRestockItems,
  deleteAllUnpurchasedRestockItems,
  clearRestockCollection,
} from "../controllers/restock.controller.js";

const router = express.Router();

// GET /api/todo - Get all restock items
router.get("/", getRestockItems);

// GET /api/todo/unpurchased - Get unpurchased restock items
router.get("/unpurchased", getUnpurchasedRestockItems);

// GET /api/todo/by-date - Get restock items by date range
router.get("/by-date", getByDate);

// POST /api/todo - Create restock items (bulk)
router.post("/", createRestockItems);

// POST /api/todo/custom - Create custom restock item
router.post("/custom", createCustomRestockItem);

// PUT /api/todo/:id - Mark restock item as purchased
router.put("/:id", markRestockItemAsPurchased);

// DELETE /api/todo/:id - Delete single restock item
router.delete("/:id", deleteRestockItem);

// DELETE /api/todo/all/purchased - Delete all purchased items
router.delete("/all/purchased", deleteAllPurchasedRestockItems);

// DELETE /api/todo/all/unpurchased - Delete all unpurchased items
router.delete("/all/unpurchased", deleteAllUnpurchasedRestockItems);

// DELETE /api/todo/all - Delete all restock items
router.delete("/all", deleteAllRestockItems);

// DELETE /api/todo/clear - Clear collection
router.delete("/clear", clearRestockCollection);

export default router;
