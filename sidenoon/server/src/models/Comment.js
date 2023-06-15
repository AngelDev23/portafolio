import { Schema, model } from "mongoose";

const CommentSchema = new Schema(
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
    comment: {
      type: String,
      required: true,
    },
    replies: [String],
    likes: [String],
    dislikes: [String],
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default model("Comments", CommentSchema);
