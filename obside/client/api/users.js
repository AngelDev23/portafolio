import axios from "axios";

export const getUser = async (authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/users/getUser");
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getUserAvatar = async (uuid) => {
  try {
    const response = await axios.post(
      "/users/getUserAvatar",
      { uuid: uuid },
      { responseType: "blob" }
    );
    const avatar = URL.createObjectURL(response.data);
    return avatar;
  } catch (_) {
    return "/";
  }
};

export const getChats = async (authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.get("/users/getChats");
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getChat = async (authToken, uuid) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/users/getChat", { uuid: uuid });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getMessages = async (authToken, uuid, page) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/users/getMessages", {
      uuid: uuid,
      page: page,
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

export const editUser = async (authToken, details) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/users/editUser", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};
