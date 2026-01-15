import PurchaseTodo from "../models/purchase-todo.schema.js";
import Product from "../models/product.shema.js";
import asyncHandler from "express-async-handler";
import { logger } from "../lib/logger.js";
import {
  sendSuccessResponse,
  sendErrorResponse,
} from "../lib/responseHelper.js";

// @desc    Calculate total estimate for all unpurchased items
// @route   GET /api/estimate
// @access  Private
export const getTotalEstimate = asyncHandler(async (req, res) => {
  try {
    // Get all unpurchased items
    const unpurchasedItems = await PurchaseTodo.find({ isPurchased: false })
      .populate("productId", "name")
      .lean();

    if (unpurchasedItems.length === 0) {
      logger.info("No items in purchase list");
      return sendSuccessResponse(
        res,
        {
          items: [],
          totalAmount: 0,
          totalItems: 0,
          currency: "₱",
        },
        "No items in purchase list"
      );
    }

    // Calculate subtotals and prepare response items
    const itemsWithSubtotals = unpurchasedItems.map((item) => {
      const subtotal = item.price * item.quantity;
      return {
        id: item._id,
        name: item.productId ? item.productId.name : item.customName,
        price: item.price,
        quantity: item.quantity,
        subtotal: subtotal,
        isCustom: !item.productId,
      };
    });

    // Calculate total amount needed
    const totalAmount = itemsWithSubtotals.reduce(
      (sum, item) => sum + item.subtotal,
      0
    );

    const response = {
      items: itemsWithSubtotals,
      totalAmount: totalAmount,
      totalItems: unpurchasedItems.length,
      currency: "₱",
    };

    logger.info(
      `Estimate calculated: ₱${totalAmount} for ${unpurchasedItems.length} items`
    );
    return sendSuccessResponse(
      res,
      response,
      "Purchase estimate calculated successfully"
    );
  } catch (error) {
    logger.error(`Error calculating estimate: ${error.message}`);
    return sendErrorResponse(
      res,
      "Failed to calculate purchase estimate",
      500,
      error.message
    );
  }
});

// @desc    Calculate estimate for specific items
// @route   POST /api/estimate/calculate
// @access  Private
export const calculateCustomEstimate = asyncHandler(async (req, res) => {
  try {
    const { items } = req.body;

    // Validate that items array is provided
    if (!items || !Array.isArray(items) || items.length === 0) {
      logger.warn("Estimate calculation failed: No items provided");
      return sendErrorResponse(
        res,
        "Please provide an array of items to estimate",
        400
      );
    }

    const itemsWithSubtotals = [];
    const errors = [];

    // Process each item
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const { productId, customName, price, quantity } = item;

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

        let itemData = {
          quantity,
        };

        // Handle existing product
        if (productId) {
          const product = await Product.findById(productId);

          if (!product) {
            errors.push({
              index: i,
              item,
              error: `Product with ID ${productId} does not exist`,
            });
            continue;
          }

          itemData.name = product.name;
          itemData.price = product.price;
          itemData.isCustom = false;
        }
        // Handle custom product
        else if (customName && price !== undefined) {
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

          itemData.name = customName.trim();
          itemData.price = price;
          itemData.isCustom = true;
        }
        // Invalid item
        else {
          errors.push({
            index: i,
            item,
            error:
              "Item must have either a valid productId or both customName and price",
          });
          continue;
        }

        // Calculate subtotal
        itemData.subtotal = itemData.price * itemData.quantity;
        itemsWithSubtotals.push(itemData);
      } catch (itemError) {
        logger.error(
          `Error processing estimate item at index ${i}: ${itemError.message}`
        );
        errors.push({
          index: i,
          item,
          error: itemError.message,
        });
      }
    }

    // Calculate total
    const totalAmount = itemsWithSubtotals.reduce(
      (sum, item) => sum + item.subtotal,
      0
    );

    const response = {
      items: itemsWithSubtotals,
      totalAmount: totalAmount,
      totalItems: itemsWithSubtotals.length,
      currency: "₱",
    };

    if (errors.length > 0) {
      response.errors = errors;
      logger.warn(
        `Estimate partially calculated: ${itemsWithSubtotals.length} items processed, ${errors.length} failed`
      );
    } else {
      logger.info(
        `Custom estimate calculated: ₱${totalAmount} for ${itemsWithSubtotals.length} items`
      );
    }

    return sendSuccessResponse(
      res,
      response,
      errors.length > 0
        ? `Partially successful: ${itemsWithSubtotals.length} items calculated, ${errors.length} failed`
        : "Estimate calculated successfully"
    );
  } catch (error) {
    logger.error(`Error calculating custom estimate: ${error.message}`);
    return sendErrorResponse(
      res,
      "Failed to calculate custom estimate",
      500,
      error.message
    );
  }
});

// @desc    Get estimate summary with breakdown by category
// @route   GET /api/estimate/summary
// @access  Private
export const getEstimateSummary = asyncHandler(async (req, res) => {
  try {
    // Get all unpurchased items with product details
    const unpurchasedItems = await PurchaseTodo.find({ isPurchased: false })
      .populate("productId", "name category price")
      .lean();

    if (unpurchasedItems.length === 0) {
      logger.info("No items in purchase list for summary");
      return sendSuccessResponse(
        res,
        {
          summary: {
            totalAmount: 0,
            totalItems: 0,
            customItems: 0,
            inventoryItems: 0,
          },
          byCategory: [],
          currency: "₱",
        },
        "No items in purchase list"
      );
    }

    // Calculate totals
    let totalAmount = 0;
    let customItems = 0;
    let inventoryItems = 0;
    const categoryMap = {};

    unpurchasedItems.forEach((item) => {
      const subtotal = item.price * item.quantity;
      totalAmount += subtotal;

      if (item.productId) {
        inventoryItems++;
        const category = item.productId.category || "Uncategorized";

        if (!categoryMap[category]) {
          categoryMap[category] = {
            category,
            totalAmount: 0,
            itemCount: 0,
          };
        }

        categoryMap[category].totalAmount += subtotal;
        categoryMap[category].itemCount++;
      } else {
        customItems++;
        if (!categoryMap["Custom Items"]) {
          categoryMap["Custom Items"] = {
            category: "Custom Items",
            totalAmount: 0,
            itemCount: 0,
          };
        }
        categoryMap["Custom Items"].totalAmount += subtotal;
        categoryMap["Custom Items"].itemCount++;
      }
    });

    const byCategory = Object.values(categoryMap);

    const response = {
      summary: {
        totalAmount: totalAmount,
        totalItems: unpurchasedItems.length,
        customItems: customItems,
        inventoryItems: inventoryItems,
      },
      byCategory: byCategory,
      currency: "₱",
    };

    logger.info(
      `Estimate summary generated: ₱${totalAmount} for ${unpurchasedItems.length} items`
    );
    return sendSuccessResponse(
      res,
      response,
      "Estimate summary generated successfully"
    );
  } catch (error) {
    logger.error(`Error generating estimate summary: ${error.message}`);
    return sendErrorResponse(
      res,
      "Failed to generate estimate summary",
      500,
      error.message
    );
  }
});

// @desc    Get estimate for purchased items (historical)
// @route   GET /api/estimate/purchased
// @access  Private
export const getPurchasedEstimate = asyncHandler(async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let query = { isPurchased: true };

    // Add date range if provided
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);

      query.createdAt = { $gte: start, $lte: end };
    }

    const purchasedItems = await PurchaseTodo.find(query)
      .populate("productId", "name category")
      .lean();

    if (purchasedItems.length === 0) {
      logger.info("No purchased items found");
      return sendSuccessResponse(
        res,
        {
          items: [],
          totalAmount: 0,
          totalItems: 0,
          currency: "₱",
        },
        "No purchased items found"
      );
    }

    // Calculate subtotals
    const itemsWithSubtotals = purchasedItems.map((item) => {
      const subtotal = item.price * item.quantity;
      return {
        id: item._id,
        name: item.productId ? item.productId.name : item.customName,
        price: item.price,
        quantity: item.quantity,
        subtotal: subtotal,
        isCustom: !item.productId,
        purchasedAt: item.updatedAt,
      };
    });

    const totalAmount = itemsWithSubtotals.reduce(
      (sum, item) => sum + item.subtotal,
      0
    );

    const response = {
      items: itemsWithSubtotals,
      totalAmount: totalAmount,
      totalItems: purchasedItems.length,
      currency: "₱",
      dateRange: startDate && endDate ? { startDate, endDate } : { all: true },
    };

    logger.info(
      `Purchased estimate retrieved: ₱${totalAmount} for ${purchasedItems.length} items`
    );
    return sendSuccessResponse(
      res,
      response,
      "Purchased items estimate retrieved successfully"
    );
  } catch (error) {
    logger.error(`Error getting purchased estimate: ${error.message}`);
    return sendErrorResponse(
      res,
      "Failed to get purchased estimate",
      500,
      error.message
    );
  }
});
