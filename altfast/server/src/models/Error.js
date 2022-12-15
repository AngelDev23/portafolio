import { Schema, model } from "mongoose";

const ErrorSchema = new Schema(
  {
    uuid: {
      type: String,
      required: true,
    },
    detail: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default model("Errors", ErrorSchema, "errors");
