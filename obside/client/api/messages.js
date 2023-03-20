import axios from "axios";

export const getMessageImage = async (authToken, uuid) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post(
      "/messages/getMessageImage",
      { uuid: uuid },
      { responseType: "blob" }
    );
    const avatar = URL.createObjectURL(response.data);
    return avatar;
  } catch (_) {
    return "/";
  }
};
