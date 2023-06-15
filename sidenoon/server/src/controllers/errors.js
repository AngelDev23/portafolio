import Error from "../models/Error";
import { useAdmin } from "../hooks/auth";
import { logError } from "../utils/utils";

export const getErrors = async (req, res) => {
  const user = req.user;
  const isAdmin = useAdmin(user);
  if (!isAdmin) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { page } = req.body;
  if (isNaN(page)) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const skipResults = page * 20 - 20;
    const errors = await Error.find()
      .skip(skipResults)
      .sort({ createdAt: -1 })
      .limit(20);
    const formattedErrors = errors.map((error) => ({
      uuid: error.uuid,
      detail: error.detail,
      createdAt: error.createdAt,
    }));
    const errorsCount = await Error.count();
    res.json({
      success: true,
      errors: formattedErrors,
      errorsCount: errorsCount,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const searchErrors = async (req, res) => {
  const user = req.user;
  const isAdmin = useAdmin(user);
  if (!isAdmin) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { search } = req.body;
  if (!search) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const errors = await Error.find({
      $or: [
        { uuid: { $regex: search, $options: "i" } },
        { detail: { $regex: search, $options: "i" } },
      ],
    }).sort({
      createdAt: -1,
    });
    const formattedErrors = errors.map((error) => ({
      uuid: error.uuid,
      detail: error.detail,
      createdAt: error.createdAt,
    }));
    const errorsCount = errors.length;
    res.json({
      success: true,
      errors: formattedErrors,
      errorsCount: errorsCount,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const deleteError = async (req, res) => {
  const user = req.user;
  const isAdmin = useAdmin(user);
  if (!isAdmin) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { uuid } = req.body;
  if (!uuid) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const errorExists = await Error.findOne({ uuid: uuid });
    if (!errorExists) {
      res.json({
        error: true,
        message: "Error not found",
      });
      return;
    }
    await Error.deleteOne({ uuid: uuid });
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
