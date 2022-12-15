import axios from "axios";

export const getAnnouncements = async (page) => {
  try {
    const response = await axios.post("/user/getAnnouncements", {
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

export const getAnnouncement = async (uuid) => {
  try {
    const response = await axios.post("/user/getAnnouncement", { uuid: uuid });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getPayments = async (page) => {
  try {
    const response = await axios.post("/user/getPayments", {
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

export const getStats = async () => {
  try {
    const response = await axios.get("/user/getStats");
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const searchAnnouncements = async (search) => {
  try {
    const response = await axios.post("/user/searchAnnouncements", {
      search: search,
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

export const editUser = async (details) => {
  try {
    const response = await axios.post("/user/editUser", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const confirmEditEmail = async (code) => {
  try {
    const response = await axios.post("/user/confirmEditEmail", {
      code: code,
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

export const confirmEditPassword = async (code) => {
  try {
    const response = await axios.post("/user/confirmEditPassword", {
      code: code,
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

export const resendConfirmEditEmailEmail = async () => {
  try {
    const response = await axios.post("/user/resendConfirmEditEmailEmail");
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const resendConfirmEditPasswordEmail = async () => {
  try {
    const response = await axios.post("/user/resendConfirmEditPasswordEmail");
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const requestPayment = async (details) => {
  try {
    const response = await axios.post("/user/requestPayment", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const updatePaymentMethods = async (details) => {
  try {
    const response = await axios.post("/user/updatePaymentMethods", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};
