import { Schema, model } from "mongoose";
import { generateMediaId } from "../utils/utils";

const ChapterSchema = new Schema(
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
    parent: {
      type: String,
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
    description: {
      default: {
        type: String,
        required: true,
      },
    },
    views: [String],
    comments: [String],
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

export default model("Chapters", ChapterSchema);
