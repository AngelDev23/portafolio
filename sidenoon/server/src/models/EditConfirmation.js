import { Schema, model } from "mongoose";
import bcrypt from "bcryptjs";
import { logError } from "../utils/utils";

const EditConfirmationSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
    },
    mode: {
      type: String,
      required: true,
    },
    newEmail: {
      type: String,
    },
    newPassword: {
      type: String,
    },
    code: {
      type: String,
      required: true,
    },
    expireAt: {
      type: Date,
      default: new Date(),
      index: { expires: "10m" },
      required: true,
    },
  },
  {
    versionKey: false,
  }
);

EditConfirmationSchema.pre("save", async function (next) {
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedCode = await bcrypt.hash(this.code, salt);
    this.code = hashedCode;
    next();
  } catch (error) {
    await logError(error);
  }
});

EditConfirmationSchema.methods.isCodeValid = async function (code) {
  try {
    const isCodeValid = await bcrypt.compare(code, this.code);
    return isCodeValid;
  } catch (error) {
    await logError(error);
  }
};

export default model("EditConfirmations", EditConfirmationSchema);
