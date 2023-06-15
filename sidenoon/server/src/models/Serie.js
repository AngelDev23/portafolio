import { Schema, model } from "mongoose";
import { generateMediaId } from "../utils/utils";

const SerieSchema = new Schema(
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
    seasons: [String],
    rates: [String],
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

export default model("Series", SerieSchema);
