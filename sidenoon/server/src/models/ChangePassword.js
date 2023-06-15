import { Schema, model } from "mongoose";
import bcrypt from "bcryptjs";
import { logError } from "../utils/utils";

const ChangePasswordSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
    },
    code: {
      type: String,
      required: true,
    },
    expireAt: {
      type: Date,
      default: new Date(),
      index: { expires: "1d" },
      required: true,
    },
  },
  {
    versionKey: false,
  }
);

ChangePasswordSchema.pre("save", async function (next) {
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedCode = await bcrypt.hash(this.code, salt);
    this.code = hashedCode;
    next();
  } catch (error) {
    await logError(error);
  }
});

ChangePasswordSchema.methods.isCodeValid = async function (code) {
  try {
    const isCodeValid = await bcrypt.compare(code, this.code);
    return isCodeValid;
  } catch (error) {
    await logError(error);
  }
};

export default model("ChangePasswords", ChangePasswordSchema);
