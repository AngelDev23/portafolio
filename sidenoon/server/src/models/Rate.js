import { Schema, model } from "mongoose";

const RateSchema = new Schema(
  {
    uuid: {
      type: String,
      required: true,
    },
    parent: {
      type: String,
      required: true,
    },
    user: {
      type: String,
      required: true,
    },
    rate: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default model("Rates", RateSchema);
