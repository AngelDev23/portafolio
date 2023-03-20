import { Schema, model } from "mongoose";

const RoomSchema = new Schema(
  {
    uuid: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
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

export default model("Rooms", RoomSchema);
