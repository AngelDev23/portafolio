import Search from "../models/Search";
import { useAdmin } from "../hooks/auth";
import { logError } from "../utils/utils";

export const getSearchs = async (req, res) => {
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
    const searchs = await Search.find()
      .skip(skipResults)
      .sort({ updatedAt: -1 })
      .limit(20);
    const formattedSearchs = searchs.map((search) => ({
      uuid: search.uuid,
      detail: search.detail,
      count: search.count,
      updatedAt: search.updatedAt,
    }));
    const searchsCount = await Search.count();
    res.json({
      success: true,
      searchs: formattedSearchs,
      searchsCount: searchsCount,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const searchSearchs = async (req, res) => {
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
    const searchs = await Search.find({
      $or: [
        { uuid: { $regex: search, $options: "i" } },
        { search: { $regex: search, $options: "i" } },
      ],
    }).sort({
      updatedAt: -1,
    });
    const formattedSearchs = searchs.map((search) => ({
      uuid: search.uuid,
      detail: search.detail,
      count: search.count,
      updatedAt: search.updatedAt,
    }));
    const searchsCount = searchs.length;
    res.json({
      success: true,
      searchs: formattedSearchs,
      searchsCount: searchsCount,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const deleteSearch = async (req, res) => {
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
    const searchExists = await Search.findOne({ uuid: uuid });
    if (!searchExists) {
      res.json({
        error: true,
        message: "Search not found",
      });
      return;
    }
    await Search.deleteOne({ uuid: uuid });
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
