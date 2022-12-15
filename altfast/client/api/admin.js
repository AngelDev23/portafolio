import axios from "axios";

export const getDownloadIDS = async () => {
  try {
    const response = await axios.get("/admin/getDownloadIDS");
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getUsers = async (page) => {
  try {
    const response = await axios.post("/admin/getUsers", { page: page });
    const data = response.data;
    if (data.users) {
      data.users = data.users.map((user) => {
        if (user.avatar) {
          user.avatar = URL.createObjectURL(
            new Blob([new Buffer.from(user.avatar)])
          );
        }
        return user;
      });
    }
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getUser = async (uuid) => {
  try {
    const response = await axios.post("/admin/getUser", { uuid: uuid });
    const data = response.data;
    if (data.user?.avatar) {
      data.user.avatar = URL.createObjectURL(
        new Blob([new Buffer.from(data.user.avatar)])
      );
    }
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

export const getPayments = async (page) => {
  try {
    const response = await axios.post("/admin/getPayments", {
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

export const searchUsers = async (search) => {
  try {
    const response = await axios.post("/admin/searchUsers", { search: search });
    const data = response.data;
    if (data.users) {
      data.users = data.users.map((user) => {
        if (user.avatar) {
          user.avatar = URL.createObjectURL(
            new Blob([new Buffer.from(user.avatar)])
          );
        }
        return user;
      });
    }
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
    const response = await axios.post("/admin/editUser", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const deleteUser = async (uuid) => {
  try {
    const response = await axios.post("/admin/deleteUser", { uuid: uuid });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const createAnnouncement = async (details) => {
  try {
    const response = await axios.post("/admin/createAnnouncement", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const editAnnouncement = async (details) => {
  try {
    const response = await axios.post("/admin/editAnnouncement", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const deleteAnnouncement = async (uuid) => {
  try {
    const response = await axios.post("/admin/deleteAnnouncement", {
      uuid: uuid,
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

export const completePayment = async (uuid) => {
  try {
    const response = await axios.post("/admin/completePayment", {
      uuid: uuid,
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

export const deletePayment = async (uuid) => {
  try {
    const response = await axios.post("/admin/deletePayment", {
      uuid: uuid,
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
