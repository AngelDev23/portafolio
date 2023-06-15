import { Schema, model } from "mongoose";

const ViewSchema = new Schema(
  {
    uuid: {
      type: String,
      required: true,
    },
    parent: {
      type: String,
      required: true,
    },
    ip: {
      type: String,
      required: true,
    },
    user: {
      type: String,
    },
    userAgent: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default model("Views", ViewSchema);
