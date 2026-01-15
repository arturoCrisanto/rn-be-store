import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { logger } from "./lib/logger.js";
import connectDB from "./config/db.js";
import job from "./config/cron.js";

// Import routes
import baseRoutes from "./routes/base.routes.js";
import productRoutes from "./routes/product.routes.js";
import restockRoutes from "./routes/restock.routes.js";
import estimateRoutes from "./routes/estimate.routes.js";
import notesRoutes from "./routes/notes.routes.js";

// Import middleware
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

dotenv.config();
connectDB();

const app = express();
const PORT = process.env.PORT || 3000;

// Only start cron job in production environment
if (process.env.NODE_ENV === "production") {
  job.start();
}

app.use(cors());
app.use(express.json());

// Base routes (health check, root)
app.use("/", baseRoutes);

// API Routes
app.use("/api/products", productRoutes);
app.use("/api/todo", restockRoutes);
app.use("/api/estimate", estimateRoutes);
app.use("/api/notes", notesRoutes);

// Error handling middleware
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  const baseUrl =
    process.env.NODE_ENV === "production"
      ? process.env.API_URL
      : `http://localhost:${PORT}`;

  logger.info(`Server is running at ${baseUrl}`);
});
