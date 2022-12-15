import { Schema, model } from "mongoose";
import { generateRandomId } from "../utils/utils";

const FileSchema = new Schema(
  {
    uuid: {
      type: String,
      default: () => generateRandomId(15, 1),
    },
    folder: {
      type: String,
    },
    user: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    mimetype: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
    downloads: {
      type: Number,
      default: 0,
    },
    link: {
      type: Boolean,
      default: false,
    },
    trash: {
      type: Boolean,
      default: false,
    },
    banned: {
      type: Boolean,
      default: false,
    },
    lastModified: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default model("Files", FileSchema, "files");
