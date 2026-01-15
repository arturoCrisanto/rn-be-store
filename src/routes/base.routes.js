import express from "express";
import {
  sendSuccessResponse,
  sendErrorResponse,
} from "../lib/responseHelper.js";
const router = express.Router();

// Health check endpoint
router.get("/health", (req, res) => {
  sendSuccessResponse(
    res,
    { timestamp: new Date().toISOString() },
    "API is running"
  );
});

// Root endpoint
router.get("/", (req, res) => {
  sendSuccessResponse(
    res,
    { version: "1.0.0" },
    "Welcome to Cecelia Store API"
  );
});

export default router;
