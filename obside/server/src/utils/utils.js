import { guess } from "binary-type";

export const getFileDetails = (file) => {
  const size = Buffer.byteLength(file);
  const mimetype = guess(file);
  return {
    size: size,
    mimetype: mimetype,
  };
};
