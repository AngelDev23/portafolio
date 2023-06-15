import { Schema, model } from "mongoose";
import bcrypt from "bcryptjs";
import { logError } from "../utils/utils";

const UserSchema = new Schema(
  {
    uuid: {
      type: String,
      required: true,
    },
    username: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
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
    history: {},
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

UserSchema.pre("save", async function (next) {
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(this.password, salt);
    this.password = hashedPassword;
    next();
  } catch (error) {
    await logError(error);
  }
});

UserSchema.pre(
  ["updateOne", "updateMany", "findOneAndUpdate", "findByIdAndUpdate"],
  async function (next) {
    if (this._update?.password) {
      try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(this._update.password, salt);
        this._update.password = hashedPassword;
        next();
      } catch (error) {
        await logError(error);
      }
    }
  }
);

UserSchema.methods.isPasswordValid = async function (password) {
  try {
    const isPasswordValid = await bcrypt.compare(password, this.password);
    return isPasswordValid;
  } catch (error) {
    await logError(error);
  }
};

export default model("Users", UserSchema);
