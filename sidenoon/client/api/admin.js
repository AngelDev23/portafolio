import axios from "axios";

export const getMediaIDS = async () => {
  try {
    const response = await axios.get("/admin/getMediaIDS");
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getStats = async (authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.get("/admin/getStats");
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};
