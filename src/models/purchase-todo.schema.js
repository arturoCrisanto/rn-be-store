import mongoose from "mongoose";
import Note from "./notes.schema.js";
const purchaseTodoSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: false, // allows custom items
    },

    customName: {
      type: String,
      trim: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    isPurchased: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const PurchaseTodo = mongoose.model("PurchaseTodo", purchaseTodoSchema);
export default PurchaseTodo;
