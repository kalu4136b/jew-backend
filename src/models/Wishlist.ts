import { InferSchemaType, Schema, model } from "mongoose";

const wishlistItemSchema = new Schema(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    image: {
      type: String,
      required: true,
      trim: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    }
  },
  { _id: false }
);

const wishlistSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },
    items: {
      type: [wishlistItemSchema],
      default: []
    },
    itemCount: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

export type IWishlist = InferSchemaType<typeof wishlistSchema>;

export const Wishlist = model("Wishlist", wishlistSchema);
