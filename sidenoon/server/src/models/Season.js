import { Schema, model } from "mongoose";
import { generateMediaId } from "../utils/utils";

const SeasonSchema = new Schema(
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
    title: {
      default: {
        type: String,
        required: true,
      },
    },
    chapters: [String],
    uploader: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default model("Seasons", SeasonSchema);
