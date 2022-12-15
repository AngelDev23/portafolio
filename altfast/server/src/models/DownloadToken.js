import { Schema, model } from "mongoose";
import { generateRandomId } from "../utils/utils";

const DownloadTokenSchema = new Schema(
  {
    token: {
      type: String,
      default: () => generateRandomId(8, 1),
    },
    file: {
      type: String,
      required: true,
    },
    private: {
      type: Boolean,
      required: true,
    },
    expireAt: {
      type: Date,
      default: Date.now,
      index: { expires: "1h" },
    },
  },
  {
    versionKey: false,
  }
);

export default model("DownloadTokens", DownloadTokenSchema, "downloadTokens");
