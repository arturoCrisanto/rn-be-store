import PurchaseTodo from "../models/purchase-todo.schema.js";
import Product from "../models/product.shema.js";
import asyncHandler from "express-async-handler";
import { logger } from "../lib/logger.js";
import {
  sendSuccessResponse,
  sendErrorResponse,
} from "../lib/responseHelper.js";

// @desc    Create multiple restock items at once
// @route   POST /api/restock
// @access  Private
export const createRestockItems = asyncHandler(async (req, res) => {
  try {
    const { items } = req.body;

    // Validate that items array is provided
    if (!items || !Array.isArray(items) || items.length === 0) {
      logger.warn("Restock creation failed: No items provided");
      return sendErrorResponse(
        res,
        "Please provide an array of items to restock",
        400
      );
    }
    // to hold successfully created items and errors
    const createdItems = [];
    const errors = [];

    // Process each item
    for (let i = 0; i < items.length; i++) {
      // this is to process each item in the items array
      const item = items[i];
      // this is to destructure the item object to get productId, customName, quantity, and price
      const { productId, customName, quantity, price } = item;

      try {
        // Validate quantity
        if (!quantity || quantity <= 0) {
          errors.push({
            index: i,
            item,
            error: "Quantity must be greater than 0",
          });
          continue;
        }
        // Prepare restock data
        // this is to hold the data for the restock item to be created
        let restockData = {
          quantity,
        };

        // Handle existing product
        // this is to check if the productId is provided
        // if productId is provided, it means the item is an existing product
        // we need to verify if the product exists in the database
        // and then auto-fill the price from the product
        if (productId) {
          // Check if product exists
          const product = await Product.findById(productId);

          if (!product) {
            errors.push({
              index: i,
              item,
              error: `Product with ID ${productId} does not exist`,
            });
            continue;
          }

          // Auto-fill price from existing product
          // this is to set the productId and price for the restock item
          restockData.productId = productId;
          restockData.price = product.price;

          logger.info(
            `Processing restock for existing product: ${product.name} (ID: ${productId})`
          );
        }

        // Handle custom product
        // this is to check if the item is a custom product
        // a custom product must have both customName and price provided
        else if (customName && price !== undefined) {
          // Validate custom product data
          if (!customName.trim()) {
            errors.push({
              index: i,
              item,
              error: "Custom product name cannot be empty",
            });
            continue;
          }

          if (price < 0) {
            errors.push({
              index: i,
              item,
              error: "Price cannot be negative",
            });
            continue;
          }

          restockData.customName = customName.trim();
          restockData.price = price;

          logger.info(`Processing restock for custom product: ${customName}`);
        }
        // Invalid item - neither existing nor custom product
        // for example, if neither productId nor customName and price are provided
        // we consider the item invalid
        else {
          errors.push({
            index: i,
            item,
            error:
              "Item must have either a valid productId or both customName and price",
          });
          continue;
        }

        // Create the restock item
        const restockItem = await PurchaseTodo.create(restockData);
        createdItems.push(restockItem);
      } catch (itemError) {
        logger.error(
          `Error processing restock item at index ${i}: ${itemError.message}`
        );
        errors.push({
          index: i,
          item,
          error: itemError.message,
        });
      }
    }

    // Prepare response
    if (createdItems.length === 0) {
      logger.error("Restock creation failed: No items were created");
      return sendErrorResponse(
        res,
        "Failed to create any restock items",
        400,
        errors
      );
    }

    if (errors.length > 0) {
      logger.warn(
        `Restock partially successful: ${createdItems.length} items created, ${errors.length} failed`
      );
      return res.status(207).json({
        success: true,
        message: `Partially successful: ${createdItems.length} items created, ${errors.length} failed`,
        data: createdItems,
        errors: errors,
      });
    }

    logger.info(`Successfully created ${createdItems.length} restock item(s)`);
    return sendSuccessResponse(
      res,
      createdItems,
      `Successfully created ${createdItems.length} restock item(s)`,
      201
    );
  } catch (error) {
    logger.error(`Restock creation error: ${error.message}`);
    return sendErrorResponse(
      res,
      "Failed to create restock items",
      500,
      error.message
    );
  }
});

// If no productId is provided, create a custom product
export const createCustomRestockItem = asyncHandler(async (req, res) => {
  try {
    const { customName, quantity, price } = req.body;
    // Validate input
    if (!customName || !customName.trim()) {
      logger.warn("Custom restock creation failed: Name is required");
      return sendErrorResponse(res, "Custom product name is required", 400);
    }
    if (!quantity || quantity <= 0) {
      logger.warn("Custom restock creation failed: Invalid quantity");
      return sendErrorResponse(res, "Quantity must be greater than 0", 400);
    }
    if (price === undefined || price < 0) {
      logger.warn("Custom restock creation failed: Invalid price");
      return sendErrorResponse(res, "Price cannot be negative", 400);
    }
    // Create custom restock item
    const restockItem = await PurchaseTodo.create({
      customName: customName.trim(),
      quantity,
      price,
    });
    logger.info(`Custom restock item created: ${restockItem._id}`);
    return sendSuccessResponse(
      res,
      restockItem,
      "Custom restock item created successfully",
      201
    );
  } catch (error) {
    logger.error(`Custom restock creation error: ${error.message}`);
    return sendErrorResponse(
      res,
      "Failed to create custom restock item",
      500,
      error.message
    );
  }
});

export const getRestockItems = asyncHandler(async (req, res) => {
  try {
    const restockItems = await PurchaseTodo.find({});
    logger.info(`Retrieved ${restockItems.length} restock items`);
    return sendSuccessResponse(
      res,
      restockItems,
      "Restock items retrieved successfully"
    );
  } catch (error) {
    logger.error(`Error retrieving restock items: ${error.message}`);
    return sendErrorResponse(
      res,
      "Failed to retrieve restock items",
      500,
      error.message
    );
  }
});

// this controller retrieves restock items created within a specified date range
// example: /api/restock/by-date?startDate=2024-01-01&endDate=2024-01-31
// both startDate and endDate are required query parameters in YYYY-MM-DD format
export const getByDate = asyncHandler(async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) {
      logger.warn("Get by date failed: startDate and endDate are required");
      return sendErrorResponse(
        res,
        "Please provide both startDate and endDate",
        400
      );
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999); // include the entire end date
    const restockItems = await PurchaseTodo.find({
      createdAt: { $gte: start, $lte: end },
    });
    logger.info(
      `Retrieved ${restockItems.length} restock items from ${startDate} to ${endDate}`
    );
    return sendSuccessResponse(
      res,
      restockItems,
      "Restock items retrieved successfully"
    );
  } catch (error) {
    logger.error(`Error retrieving restock items by date: ${error.message}`);
    return sendErrorResponse(
      res,
      "Failed to retrieve restock items by date",
      500,
      error.message
    );
  }
});

// this controller retrieves all restock items that have not been purchased yet
export const getUnpurchasedRestockItems = asyncHandler(async (req, res) => {
  try {
    const unpurchasedItems = await PurchaseTodo.find({ isPurchased: false });
    logger.info(
      `Retrieved ${unpurchasedItems.length} unpurchased restock items`
    );
    return sendSuccessResponse(
      res,
      unpurchasedItems,
      "Unpurchased restock items retrieved successfully"
    );
  } catch (error) {
    logger.error(
      `Error retrieving unpurchased restock items: ${error.message}`
    );
    return sendErrorResponse(
      res,
      "Failed to retrieve unpurchased restock items",
      500,
      error.message
    );
  }
});

export const markRestockItemAsPurchased = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    const restockItem = await PurchaseTodo.findById(id);
    if (!restockItem) {
      logger.warn(`Restock item not found: ${id}`);
      return sendErrorResponse(res, "Restock item not found", 404);
    }
    restockItem.isPurchased = true;
    await restockItem.save();
    logger.info(`Restock item marked as purchased: ${id}`);
    return sendSuccessResponse(
      res,
      restockItem,
      "Restock item marked as purchased successfully"
    );
  } catch (error) {
    logger.error(`Error marking restock item as purchased: ${error.message}`);
    return sendErrorResponse(
      res,
      "Failed to mark restock item as purchased",
      500,
      error.message
    );
  }
});
// Controller to delete a note by ID
// example: /api/notes/:id
export const deleteNote = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedNote = await Note.findByIdAndDelete(id);
    if (!deletedNote) {
      logger.warn(`Note not found for deletion: ${id}`);
      return sendErrorResponse(res, "Note not found", 404);
    }
    logger.info(`Note deleted: ${id}`);
    return sendSuccessResponse(res, deletedNote, "Note deleted successfully");
  } catch (error) {
    logger.error(`Error deleting note: ${error.message}`);
    return sendErrorResponse(res, "Failed to delete note", 500, error.message);
  }
};

export const deleteRestockItem = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    const deletedItem = await PurchaseTodo.findByIdAndDelete(id);
    if (!deletedItem) {
      logger.warn(`Restock item not found for deletion: ${id}`);
      return sendErrorResponse(res, "Restock item not found", 404);
    }
    logger.info(`Restock item deleted: ${id}`);
    return sendSuccessResponse(
      res,
      deletedItem,
      "Restock item deleted successfully"
    );
  } catch (error) {
    logger.error(`Error deleting restock item: ${error.message}`);
    return sendErrorResponse(
      res,
      "Failed to delete restock item",
      500,
      error.message
    );
  }
});

export const deleteAllRestockItems = asyncHandler(async (req, res) => {
  try {
    const result = await PurchaseTodo.deleteMany({});
    logger.info(`All restock items deleted, count: ${result.deletedCount}`);
    return sendSuccessResponse(
      res,
      result,
      "All restock items deleted successfully"
    );
  } catch (error) {
    logger.error(`Error deleting all restock items: ${error.message}`);
    return sendErrorResponse(
      res,
      "Failed to delete all restock items",
      500,
      error.message
    );
  }
});

export const deleteAllPurchasedRestockItems = asyncHandler(async (req, res) => {
  try {
    const result = await PurchaseTodo.deleteMany({ isPurchased: true });
    logger.info(
      `All purchased restock items deleted, count: ${result.deletedCount}`
    );
    return sendSuccessResponse(
      res,
      result,
      "All purchased restock items deleted successfully"
    );
  } catch (error) {
    logger.error(`Error deleting purchased restock items: ${error.message}`);
    return sendErrorResponse(
      res,
      "Failed to delete purchased restock items",
      500,
      error.message
    );
  }
});

export const deleteAllUnpurchasedRestockItems = asyncHandler(
  async (req, res) => {
    try {
      const result = await PurchaseTodo.deleteMany({ isPurchased: false });
      logger.info(
        `All unpurchased restock items deleted, count: ${result.deletedCount}`
      );
      return sendSuccessResponse(
        res,
        result,
        "All unpurchased restock items deleted successfully"
      );
    } catch (error) {
      logger.error(
        `Error deleting unpurchased restock items: ${error.message}`
      );
      return sendErrorResponse(
        res,
        "Failed to delete unpurchased restock items",
        500,
        error.message
      );
    }
  }
);

export const clearRestockCollection = asyncHandler(async (req, res) => {
  try {
    await PurchaseTodo.collection.drop();
    logger.info("Restock collection cleared successfully");
    return sendSuccessResponse(
      res,
      null,
      "Restock collection cleared successfully"
    );
  } catch (error) {
    logger.error(`Error clearing restock collection: ${error.message}`);
    return sendErrorResponse(
      res,
      "Failed to clear restock collection",
      500,
      error.message
    );
  }
});

export const deleteAllNotes = async (req, res) => {
  try {
    const result = await Note.deleteMany({});
    logger.info(`All notes deleted, count: ${result.deletedCount}`);
    sendSuccessResponse(res, result, "All notes deleted successfully");
  } catch (error) {
    logger.error(`Error deleting all notes: ${error.message}`);
    sendErrorResponse(res, "Failed to delete all notes", 500, error.message);
  }
};

