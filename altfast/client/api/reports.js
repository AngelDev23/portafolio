import axios from "axios";

export const getReports = async (page) => {
  try {
    const response = await axios.post("/reports/getPayments", {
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

export const searchReports = async (search) => {
  try {
    const response = await axios.post("/reports/searchReports", {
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

export const sendDownloadReport = async (details) => {
  try {
    const response = await axios.post("/reports/sendDownloadReport", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const confirmDownloadReport = async (uuid) => {
  try {
    const response = await axios.post("/reports/confirmDownloadReport", {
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

export const dismissDownloadReport = async (uuid) => {
  try {
    const response = await axios.post("/reports/dismissDownloadReport", {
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

export const revertDownloadReport = async (uuid) => {
  try {
    const response = await axios.post("/reports/revertDownloadReport", {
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
