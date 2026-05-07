import { InferSchemaType, Schema, model } from "mongoose";
import { USER_ROLES } from "../constants/roles";

const addressSchema = new Schema(
  {
    fullName: { type: String, trim: true },
    line1: { type: String, trim: true },
    line2: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    postalCode: { type: String, trim: true },
    country: { type: String, trim: true },
    phone: { type: String, trim: true }
  },
  { _id: false }
);

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    passwordHash: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: Object.values(USER_ROLES),
      default: USER_ROLES.USER
    },
    phone: {
      type: String,
      trim: true
    },
    addresses: {
      type: [addressSchema],
      default: []
    }
  },
  { timestamps: true }
);

export type IUser = InferSchemaType<typeof userSchema>;

export const User = model("User", userSchema);
