import axios from "axios";

export const getUsers = async (page, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/users", { page: page });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const checkUser = async (uuid, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/users/checkUser", { uuid: uuid });
    const data = response.data;
    const userExists = data.userExists;
    return userExists;
  } catch (error) {
    return false;
  }
};

export const searchUsers = async (search, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/users/search", { search: search });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getUser = async (uuid, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/users/getUser", { uuid: uuid });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getProfile = async (authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.get("/users/getProfile");
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getContinueWatching = async (authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.get("/users/getContinueWatching");
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const logMovieHistory = async (
  uuid,
  time,
  duration,
  date,
  authToken
) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/users/logMovieHistory", {
      uuid: uuid,
      time: time,
      duration: duration,
      date: date,
    });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const logChapterHistory = async (
  uuid,
  seasonUUID,
  serieUUID,
  time,
  duration,
  date,
  authToken
) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/users/logChapterHistory", {
      uuid: uuid,
      seasonUUID: seasonUUID,
      serieUUID: serieUUID,
      time: time,
      duration: duration,
      date: date,
    });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const editUser = async (userDetails, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/users/edit", userDetails);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const confirmEdit = async (userDetails, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/users/confirmEdit", userDetails);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const resendEditConfirmationEmail = async (userDetails, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post(
      "/users/resendEditConfirmationEmail",
      userDetails
    );
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const deleteUser = async (uuid, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/users/delete", { uuid: uuid });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};
