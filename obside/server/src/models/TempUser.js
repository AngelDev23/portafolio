import { Schema, model } from "mongoose";
import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";

const TempUserSchema = new Schema(
  {
    uuid: {
      type: String,
      default: () => uuid(),
      required: true,
    },
    username: {
      type: String,
      required: true,
    },
    gender: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    roles: {
      type: [String],
      default: ["USER"],
      required: true,
    },
    verificated: {
      type: Boolean,
      default: false,
      required: true,
    },
    temp: {
      type: Boolean,
      default: true,
      required: true,
    },
    chats: {
      type: Array,
      default: [],
    },
    expireAt: {
      type: Date,
      default: Date.now,
      index: { expires: "1d" },
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

TempUserSchema.pre("save", async function (next) {
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(this.password, salt);
    this.password = hashedPassword;
    next();
  } catch (error) {
    console.log(error);
  }
});

TempUserSchema.pre(
  ["updateOne", "updateMany", "findOneAndUpdate", "findByIdAndUpdate"],
  async function (next) {
    if (this._update?.password) {
      try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(this._update.password, salt);
        this._update.password = hashedPassword;
        next();
      } catch (error) {
        console.log(error);
      }
    }
  }
);

TempUserSchema.methods.isPasswordValid = async function (password) {
  try {
    const isPasswordValid = await bcrypt.compare(password, this.password);
    return isPasswordValid;
  } catch (error) {
    console.log(error);
  }
};

export default model("TempUsers", TempUserSchema, "users");
