import { Schema, model } from "mongoose";

const SearchSchema = new Schema(
  {
    uuid: {
      type: String,
      required: true,
    },
    detail: {
      type: String,
      required: true,
    },
    count: {
      type: Number,
      default: 1,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default model("Searchs", SearchSchema);
