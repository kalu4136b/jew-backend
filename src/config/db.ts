import mongoose from "mongoose";
import { env } from "./env";

export const connectToDatabase = async () => {
  mongoose.set("strictQuery", true);
  await mongoose.connect(env.mongoUri, {
    dbName: env.mongoDbName
  });
  console.log(`MongoDB connected to "${env.mongoDbName}"`);
};
