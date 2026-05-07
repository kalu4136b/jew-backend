import { InferSchemaType, Schema, model } from "mongoose";

const newsletterSubscriberSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    subscribedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

export type INewsletterSubscriber = InferSchemaType<typeof newsletterSubscriberSchema>;

export const NewsletterSubscriber = model("NewsletterSubscriber", newsletterSubscriberSchema);
