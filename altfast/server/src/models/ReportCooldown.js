import { Schema, model } from "mongoose";

const ReportCooldownSchema = new Schema(
  {
    ip: {
      type: String,
      required: true,
    },
    expireAt: {
      type: Date,
      default: Date.now,
      index: { expires: "5h" },
    },
  },
  {
    versionKey: false,
  }
);

export default model(
  "ReportCooldowns",
  ReportCooldownSchema,
  "reportCooldowns"
);
