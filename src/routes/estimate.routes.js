import express from "express";
import {
  getTotalEstimate,
  calculateCustomEstimate,
  getEstimateSummary,
  getPurchasedEstimate,
} from "../controllers/estimate.controller.js";

const router = express.Router();

// GET /api/estimate - Get total estimate for unpurchased items
router.get("/", getTotalEstimate);

// GET /api/estimate/summary - Get estimate summary with category breakdown
router.get("/summary", getEstimateSummary);

// GET /api/estimate/purchased - Get purchased items estimate (historical)
router.get("/purchased", getPurchasedEstimate);

// POST /api/estimate/calculate - Calculate custom estimate without saving
router.post("/calculate", calculateCustomEstimate);

export default router;
