import { Schema, model } from "mongoose";

const ReplySchema = new Schema(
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
    to: {
      type: String,
      required: true,
    },
    reply: {
      type: String,
      required: true,
    },
    likes: [String],
    dislikes: [String],
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default model("Replies", ReplySchema);
