import Error from "../models/Error";
import randomize from "randomatic";
import { v4 as uuid } from "uuid";

export const isAdmin = (user) => {
  const roles = user.roles;
  const isAdmin = roles.includes("ADMIN");
  return isAdmin;
};

export const generateRandomId = (size, mode) => {
  const id = randomize(`${mode === 1 ? "Aa0" : "*"}`, size);
  return id;
};

export const getPlanSpace = (user) => {
  const plan = user.plan;
  if (plan === "BASIC") {
    return 5000 * 1024 * 1024;
  }
  if (plan === "PRO") {
    return 500000 * 1024 * 1024;
  }
  if (plan === "ENTERPRISE") {
    return 1000000 * 1024 * 1024;
  }
};

export const logError = async (detail) => {
  await new Error({ uuid: uuid(), detail: JSON.stringify(detail) }).save();
};
