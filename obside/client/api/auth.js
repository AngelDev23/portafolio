import axios from "axios";

export const join = async (details) => {
  try {
    const response = await axios.post("/auth/join", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const register = async (details) => {
  try {
    const response = await axios.post("/auth/register", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const login = async (details) => {
  try {
    const response = await axios.post("/auth/login", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const verificate = async (details) => {
  try {
    const response = await axios.post("/auth/verificate", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const recoverPassword = async (details) => {
  try {
    const response = await axios.post("/auth/recoverPassword", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const changePassword = async (details) => {
  try {
    const response = await axios.post(
      "/auth/recoverPassword/changePassword",
      details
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

export const resendVerificationEmail = async (details) => {
  try {
    const response = await axios.post("/auth/resendVerificationEmail", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const checkAuthToken = async (authToken) => {
  authToken = authToken.replace("Bearer ", "");
  try {
    const response = await axios.post("/auth/checkAuthToken", {
      authToken: authToken,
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

export const checkAccess = async (authToken, path) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/auth/checkAccess", { path: path });
    const data = response.data;
    const canAccess = data.canAccess;
    return canAccess;
  } catch (_) {
    return false;
  }
};
