import User from "../models/User";
import Verification from "../models/Verification";
import RecoverPassword from "../models/RecoverPassword";
import ChangePassword from "../models/ChangePassword";
import EditConfirmation from "../models/EditConfirmation";
import {
  sendRecoverPasswordEmail,
  sendVerificationEmail,
} from "../handlers/email";
import jwt from "jsonwebtoken";
import validator from "validator";
import { v4 as uuid } from "uuid";
import { logError } from "../utils/utils";

export const register = async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  const isUsernameValid =
    username.replaceAll(" ", "") &&
    validator.isLength(username, { min: 4, max: 16 });
  const isEmailValid = validator.isEmail(email);
  const isPasswordValid =
    password.replaceAll(" ", "") && validator.isLength(password, { min: 6 });
  if (!isUsernameValid || !isEmailValid || !isPasswordValid) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  try {
    const isUsernameRepeated = await User.findOne({
      username: { $regex: `^${username}$`, $options: "i" },
    });
    const isEmailRepeated =
      (await User.findOne({
        email: { $regex: `^${email}$`, $options: "i" },
      })) ||
      (await EditConfirmation.findOne({
        newEmail: { $regex: `^${email}$`, $options: "i" },
      }));
    if (isUsernameRepeated && isEmailRepeated) {
      res.json({
        error: true,
        message: "Repeated information",
      });
      return;
    }
    if (isUsernameRepeated) {
      res.json({
        error: true,
        message: "Repeated username",
      });
      return;
    }
    if (isEmailRepeated) {
      res.json({
        error: true,
        message: "Repeated email",
      });
      return;
    }
    const userDetails = {
      uuid: uuid(),
      username: username,
      email: email,
      password: password,
    };
    await new User(userDetails).save();
    const isVerificationCodeActive = await Verification.findOne({
      email: email,
    });
    if (isVerificationCodeActive) {
      await Verification.deleteOne({ email: email });
    }
    await sendVerificationEmail(username, email);
    res.json({
      success: true,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const login = async (req, res) => {
  const { usernameOrEmail, password } = req.body;
  if (!usernameOrEmail || !password) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const userByUsername = await User.findOne({ username: usernameOrEmail });
    const userByEmail = await User.findOne({ email: usernameOrEmail });
    if (!userByUsername && !userByEmail) {
      res.json({
        error: true,
        message: "User not found",
      });
      return;
    }
    const user = userByUsername ? userByUsername : userByEmail;
    const isPasswordValid = await user.isPasswordValid(password);
    if (!isPasswordValid) {
      res.json({
        error: true,
        message: "Invalid password",
      });
      return;
    }
    const isUserVerificating = !user.verificated;
    if (isUserVerificating) {
      const username = user.username;
      const email = user.email;
      const isVerificationCodeActive = await Verification.findOne({
        email: email,
      });
      if (isVerificationCodeActive) {
        await Verification.deleteOne({ email: email });
      }
      await sendVerificationEmail(username, email);
      res.json({
        error: true,
        message: "User is verificating",
        email: email,
      });
      return;
    }
    const payload = {
      uuid: user.uuid,
      password: user.password,
    };
    jwt.sign(
      payload,
      process.env.SECRET_KEY,
      {
        expiresIn: 31556926,
      },
      (_, authToken) => {
        res.json({
          success: true,
          authToken: `Bearer ${authToken}`,
        });
      }
    );
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const verificate = async (req, res) => {
  const { mode, email, code } = req.body;
  if (!mode || !email || !code) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  const isModeValid = mode === "register" || mode === "recoverPassword";
  if (!isModeValid) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  try {
    const user = await User.findOne({ email: email });
    if (!user) {
      res.json({
        error: true,
        message: "User not found",
      });
      return;
    }
    if (mode === "register") {
      const isUserVerificating = !user.verificated;
      if (!isUserVerificating) {
        res.json({
          error: true,
          message: "User already verificated",
        });
        return;
      }
      const verification = await Verification.findOne({ email: email });
      const isVerificationCodeValid =
        verification && (await verification.isCodeValid(code));
      if (!isVerificationCodeValid) {
        res.json({
          error: true,
          message: "Invalid code",
        });
        return;
      }
      await Verification.deleteOne({ email: email });
      await User.updateOne({ email: email }, { verificated: true });
      const payload = {
        uuid: user.uuid,
        password: user.password,
      };
      jwt.sign(
        payload,
        process.env.SECRET_KEY,
        {
          expiresIn: 31556926,
        },
        (_, authToken) => {
          res.json({
            success: true,
            authToken: `Bearer ${authToken}`,
          });
        }
      );
    }
    if (mode === "recoverPassword") {
      const verification = await RecoverPassword.findOne({ email: email });
      const isVerificationCodeValid =
        verification && (await verification.isCodeValid(code));
      if (!isVerificationCodeValid) {
        res.json({
          error: true,
          message: "Invalid code",
        });
        return;
      }
      await RecoverPassword.deleteOne({ email: email });
      await new ChangePassword({ email: email, code: code }).save();
      res.json({
        success: true,
      });
    }
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const recoverPassword = async (req, res) => {
  const { email } = req.body;
  if (!email) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const user = await User.findOne({ email: email });
    if (!user) {
      res.json({
        error: true,
        message: "User not found",
      });
      return;
    }
    const isUserChangingPassword = await ChangePassword.findOne({
      email: email,
    });
    if (isUserChangingPassword) {
      await ChangePassword.deleteOne({ email: email });
    }
    const isUserRecoveringPassword = await RecoverPassword.findOne({
      email: email,
    });
    if (isUserRecoveringPassword) {
      await RecoverPassword.deleteOne({ email: email });
    }
    const username = user.username;
    await sendRecoverPasswordEmail(username, email);
    res.json({
      success: true,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const changePassword = async (req, res) => {
  const { email, code, password } = req.body;
  if (!email || !code || !password) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  const isPasswordValid =
    password.replaceAll(" ", "") && validator.isLength(password, { min: 6 });
  if (!isPasswordValid) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  try {
    const user = await User.findOne({ email: email });
    if (!user) {
      res.json({
        error: true,
        message: "User not found",
      });
      return;
    }
    const isUserChangingPassword = await ChangePassword.findOne({
      email: email,
    });
    if (!isUserChangingPassword) {
      res.json({
        error: true,
        message: "User not changing password",
      });
      return;
    }
    const verification = await ChangePassword.findOne({ email: email });
    const isVerificationCodeValid =
      verification && (await verification.isCodeValid(code));
    if (!isVerificationCodeValid) {
      res.json({
        error: true,
        message: "Invalid code",
      });
      return;
    }
    await ChangePassword.deleteOne({ email: email });
    await User.updateOne({ email: email }, { password: password });
    const payload = {
      uuid: user.uuid,
      password: user.password,
    };
    jwt.sign(
      payload,
      process.env.SECRET_KEY,
      {
        expiresIn: 31556926,
      },
      (_, authToken) => {
        res.json({
          success: true,
          authToken: `Bearer ${authToken}`,
        });
      }
    );
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const resendVerificationEmail = async (req, res) => {
  const { mode, email } = req.body;
  if (!mode || !email) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  const isModeValid = mode === "register" || mode === "recoverPassword";
  if (!isModeValid) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  const user = await User.findOne({ email: email });
  if (!user) {
    res.json({
      error: true,
      message: "User not found",
    });
    return;
  }
  const username = user.username;
  if (mode === "register") {
    const isUserVerificating = !user.verificated;
    if (!isUserVerificating) {
      res.json({
        error: true,
        message: "User already verificated",
      });
      return;
    }
    const verification = await Verification.findOne({
      email: email,
    });
    if (verification) {
      const isResendEmailCooldownExpired =
        new Date() - verification.expireAt >= 5 * 60 * 1000;
      if (!isResendEmailCooldownExpired) {
        res.json({
          error: true,
          message: "Resend email cooldown not expired",
        });
        return;
      }
      await Verification.deleteOne({ email: email });
    }
    await sendVerificationEmail(username, email);
    res.json({
      success: true,
    });
  }
  if (mode === "recoverPassword") {
    const isUserChangingPassword = await ChangePassword.findOne({
      email: email,
    });
    if (isUserChangingPassword) {
      res.json({
        error: true,
        message: "User changing password",
      });
      return;
    }
    const recoverPassword = await RecoverPassword.findOne({
      email: email,
    });
    if (recoverPassword) {
      const isResendEmailCooldownExpired =
        new Date() - recoverPassword.expireAt >= 5 * 60 * 1000;
      if (!isResendEmailCooldownExpired) {
        res.json({
          error: true,
          message: "Resend email cooldown not expired",
        });
        return;
      }
      await RecoverPassword.deleteOne({ email: email });
    }
    await sendRecoverPasswordEmail(username, email);
    res.json({
      success: true,
    });
  }
};

export const checkAuthToken = async (req, res) => {
  const { authToken } = req.body;
  if (!authToken) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const { uuid, password } = jwt.verify(authToken, process.env.SECRET_KEY);
    const user = await User.findOne({ uuid: uuid });
    if (!user) {
      res.json({
        error: true,
        message: "User not found",
      });
      return;
    }
    if (password !== user.password) {
      res.json({
        error: true,
        message: "Passwords not match",
      });
      return;
    }
    res.json({
      isValid: true,
    });
  } catch (error) {
    const isAuthTokenExpired = error.name === "TokenExpiredError";
    if (isAuthTokenExpired) {
      res.json({
        error: true,
        message: "Auth Token expired",
      });
      return;
    }
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const checkAccess = async (req, res) => {
  const { path } = req.body;
  if (!path) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  const user = req.user;
  if (!user) {
    res.json({
      canAccess: false,
    });
    return;
  }
  const roles = user.roles;
  const staffRoutes = "/admin/upload";
  const userRoutes = "/profile";
  let isStaffRoute = path.toLowerCase().startsWith(staffRoutes);
  let isUserRoute = path.toLowerCase().startsWith(userRoutes);
  const canAccess =
    roles.includes("ADMIN") ||
    roles.includes(
      isStaffRoute ? "ADMIN" || "STAFF" : isUserRoute ? "USER" : false
    );
  res.json({
    canAccess: canAccess,
  });
};

export const checkStaff = async (req, res) => {
  const user = req.user;
  if (!user) {
    res.json({
      canAccess: false,
    });
    return;
  }
  const roles = user.roles;
  const isStaff = roles.includes("STAFF");
  res.json({
    isStaff: isStaff,
  });
};

export const checkAdmin = async (req, res) => {
  const user = req.user;
  if (!user) {
    res.json({
      canAccess: false,
    });
    return;
  }
  const roles = user.roles;
  const isAdmin = roles.includes("ADMIN");
  res.json({
    isAdmin: isAdmin,
  });
};
