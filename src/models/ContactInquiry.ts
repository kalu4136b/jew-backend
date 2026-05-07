import { InferSchemaType, Schema, model } from "mongoose";

const contactInquirySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      trim: true,
      default: ""
    },
    message: {
      type: String,
      required: true,
      trim: true
    },
    status: {
      type: String,
      enum: ["new", "contacted", "closed"],
      default: "new"
    }
  },
  { timestamps: true }
);

export type IContactInquiry = InferSchemaType<typeof contactInquirySchema>;

export const ContactInquiry = model("ContactInquiry", contactInquirySchema);
