import { Schema, model } from "mongoose";
import { generateMediaId } from "../utils/utils";

const MovieSchema = new Schema(
  {
    uuid: {
      type: String,
      required: true,
    },
    id: {
      type: String,
      default: generateMediaId,
      required: true,
    },
    storageServer: {
      type: String,
    },
    title: {
      default: {
        type: String,
        required: true,
      },
    },
    producer: {
      type: String,
      required: true,
    },
    description: {
      default: {
        type: String,
        required: true,
      },
    },
    tags: {
      type: [String],
      required: true,
    },
    views: [String],
    rates: [String],
    comments: [String],
    uploader: {
      type: String,
      required: true,
    },
    hidden: {
      type: Boolean,
      default: true,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default model("Movies", MovieSchema);
