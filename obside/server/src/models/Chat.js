import { Schema, model } from "mongoose";

const ChatSchema = new Schema(
  {
    uuid: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      required: true,
    },
    parents: {
      type: [String],
      required: true,
    },
    messages: {
      type: [String],
      default: [],
      required: true,
    },
    lastMessage: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default model("Chats", ChatSchema);
