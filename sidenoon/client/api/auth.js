import axios from "axios";

export const register = async (userDetails) => {
  try {
    const response = await axios.post("/auth/register", userDetails);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const login = async (userDetails) => {
  try {
    const response = await axios.post("/auth/login", userDetails);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const verificate = async (userDetails) => {
  try {
    const response = await axios.post("/auth/verificate", userDetails);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const recoverPassword = async (userDetails) => {
  try {
    const response = await axios.post("/auth/recoverPassword", userDetails);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const changePassword = async (userDetails) => {
  try {
    const response = await axios.post(
      "/auth/recoverPassword/changePassword",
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

export const resendVerificationEmail = async (userDetails) => {
  try {
    const response = await axios.post(
      "/auth/resendVerificationEmail",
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

export const checkAuthToken = async (authToken) => {
  authToken = authToken.replace("Bearer ", "");
  try {
    const response = await axios.post("/auth/checkAuthToken", {
      authToken: authToken,
    });
    const data = response.data;
    const isValid = data.isValid;
    const error = data.error;
    if (isValid) {
      return true;
    }
    if (error) {
      const errorMessage = data.message;
      if (
        errorMessage === "User not found" ||
        errorMessage === "Auth Token expired" ||
        errorMessage === "Passwords not match"
      ) {
        return errorMessage;
      }
    }
    return false;
  } catch (error) {
    return false;
  }
};

export const checkAccess = async (path, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/auth/checkAccess", { path: path });
    const data = response.data;
    const canAccess = data.canAccess;
    return canAccess;
  } catch (error) {
    return false;
  }
};

export const checkStaff = async (authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.get("/auth/checkStaff");
    const data = response.data;
    const isStaff = data.isStaff;
    return isStaff;
  } catch (error) {
    return false;
  }
};

export const checkAdmin = async (authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.get("/auth/checkAdmin");
    const data = response.data;
    const isAdmin = data.isAdmin;
    return isAdmin;
  } catch (error) {
    return false;
  }
};
