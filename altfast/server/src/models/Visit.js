import { Schema, model } from "mongoose";

const VisitSchema = new Schema(
  {
    uuid: {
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
    from: {
      type: String,
      required: true,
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

export default model("Visits", VisitSchema, "visits");
