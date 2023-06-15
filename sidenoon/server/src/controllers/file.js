import {
  getObject as getObjectS3,
  uploadObject as uploadObjectS3,
  deleteObject as deleteObjectS3,
  deleteFolder as deleteFolderS3,
} from "../utils/utils";
import fs from "fs";

export const getObject = async (req, res) => {
  const { location } = req.body;
  if (!location) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const object = await getObjectS3(location);
    res.status(200).send(object).end();
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
  }
};

export const uploadObject = async (req, res) => {
  const file = req?.files?.file;
  const { location } = req.body;
  if (!file || !location) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const fileData = await fs.promises.readFile(file.tempFilePath);
    await uploadObjectS3(fileData, location);
    res.json({
      success: true,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
  }
};

export const deleteObject = async (req, res) => {
  const { location } = req.body;
  if (!location) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    await deleteObjectS3(location);
    res.json({
      success: true,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
  }
};

export const deleteFolder = async (req, res) => {
  const { location } = req.body;
  if (!location) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    await deleteFolderS3(location);
    res.json({
      success: true,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
  }
};
