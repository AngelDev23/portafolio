import axios from "axios";

export const getErrors = async (page, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/errors", { page: page });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const searchErrors = async (search, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/errors/search", { search: search });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const deleteError = async (uuid, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/errors/delete", { uuid: uuid });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};
