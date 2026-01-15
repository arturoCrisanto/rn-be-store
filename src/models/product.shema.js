import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: String,
      enum: [
        "snacks",
        "drinks",
        "canned goods",
        "condiments",
        "sachets",
        "personal care",
        "cleaning supplies",
        "instant meals",
        "cigarettes",
        "others",
      ],
      required: true,
      default: "others",
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    stock: {
      type: Number,
      default: 0,
      min: 0,
      required: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);
export default Product;
