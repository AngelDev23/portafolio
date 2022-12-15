import Visit from "../models/Visit";
import User from "../models/User";
import Error from "../models/Error";
import jwt from "jsonwebtoken";
import { v4 as uuid } from "uuid";
import { logError as logErrorUtil } from "../utils/utils";

export const logVisit = async (req, res) => {
  try {
    const ip = req.headers["x-forwarded-for"];
    let user = null;
    if (
      req.headers.authorization &&
      req.headers.authorization !== "undefined" &&
      req.headers.authorization !== "null"
    ) {
      const jwtUUID = jwt.verify(
        req.headers.authorization.replace("Bearer ", ""),
        process.env.SECRET_KEY
      ).uuid;
      const userExits = await User.findOne({ uuid: jwtUUID });
      if (userExits) {
        user = jwtUUID;
      } else {
        res.json({
          error: true,
          message: "User not found",
        });
        return;
      }
    }
    const { from } = req.body;
    const userAgent = req.headers["user-agent"];
    if (!ip || !from || !userAgent) {
      res.json({
        error: true,
        message: "Insufficient information",
      });
      return;
    }
    await new Visit({
      uuid: uuid(),
      ip: ip,
      ...(user && { user: user }),
      from: from,
      userAgent: userAgent,
    }).save();
    res.json({
      success: true,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logErrorUtil(error);
  }
};

export const logError = async (req, res) => {
  const { detail } = req.body;
  if (!detail) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    await new Error({ uuid: uuid(), detail: detail }).save();
    res.json({
      success: true,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logErrorUtil(error);
  }
};
