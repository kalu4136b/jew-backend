import { InferSchemaType, Schema, model } from "mongoose";

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    images: {
      type: [String],
      required: true
    },
    stock: {
      type: Number,
      default: 0,
      min: 0
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true
    },
    material: {
      type: String,
      trim: true,
      default: ""
    },
    gemstone: {
      type: String,
      trim: true,
      default: ""
    },
    featured: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      enum: ["active", "draft"],
      default: "active"
    }
  },
  { timestamps: true }
);

productSchema.index({ name: "text", description: "text", material: "text", gemstone: "text" });

export type IProduct = InferSchemaType<typeof productSchema>;

export const Product = model("Product", productSchema);
