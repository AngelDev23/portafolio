import mongoose from "mongoose";
import { logError } from "../utils/utils";

(async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URI);
    console.log("MongoDB Database has been conected succesfully!");
  } catch (error) {
    await logError(error);
  }
})();
