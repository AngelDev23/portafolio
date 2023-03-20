import { Schema, model } from "mongoose";

const MessageSchema = new Schema(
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
    type: {
      type: String,
      required: true,
    },
    message: {
      type: String,
    },
    readed: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default model("Messages", MessageSchema);
