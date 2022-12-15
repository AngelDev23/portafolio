import axios from "axios";

export const logVisit = async (from) => {
  try {
    const response = await axios.post("/logs/logVisit", { from: from });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const logError = async (detail) => {
  try {
    const response = await axios.post("/logs/logError", { detail: detail });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};
