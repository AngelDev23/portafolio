import axios from "axios";

export const getRooms = async (socket) => {
  const roomsData = await new Promise((resolve) => {
    socket.emit("getRooms", (data) => {
      resolve(data);
    });
  });
  return roomsData;
};

export const getRoom = async (authToken, uuid) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/rooms/getRoom", { uuid: uuid });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getUsers = async (socket, uuid) => {
  const usersData = await new Promise((resolve) => {
    socket.emit("getUsers", { uuid: uuid }, (data) => {
      resolve(data);
    });
  });
  return usersData;
};

export const getMessages = async (authToken, uuid, page) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/rooms/getMessages", {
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

export const getRoomAvatar = async (uuid) => {
  try {
    const response = await axios.post(
      "/rooms/getRoomAvatar",
      { uuid: uuid },
      { responseType: "blob" }
    );
    const avatar = URL.createObjectURL(response.data);
    return avatar;
  } catch (_) {
    return "/";
  }
};

export const createRoom = async (authToken, details) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/rooms/createRoom", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const editRoom = async (authToken, details) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/rooms/editRoom", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};
