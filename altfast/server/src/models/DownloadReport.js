import { Schema, model } from "mongoose";
import { v4 as uuid } from "uuid";

const DownloadReportSchema = new Schema(
  {
    uuid: {
      type: String,
      default: uuid,
    },
    ip: {
      type: String,
      required: true,
    },
    file: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      required: true,
    },
    custom: {
      type: String,
    },
    status: {
      type: String,
      default: "PENDING",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default model(
  "DownloadReports",
  DownloadReportSchema,
  "downloadReports"
);
