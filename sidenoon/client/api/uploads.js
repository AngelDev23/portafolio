import axios from "axios";

export const getUploads = async (page, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads", { page: page });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const checkMovie = async (uuid, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads/checkMovie", { uuid: uuid });
    const data = response.data;
    const movieExists = data.movieExists;
    return movieExists;
  } catch (error) {
    return false;
  }
};

export const checkSerie = async (uuid, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads/checkSerie", { uuid: uuid });
    const data = response.data;
    const serieExists = data.serieExists;
    return serieExists;
  } catch (error) {
    return false;
  }
};

export const checkSeason = async (uuid, serieUUID, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads/checkSeason", {
      uuid: uuid,
      serieUUID: serieUUID,
    });
    const data = response.data;
    const seasonExists = data.seasonExists;
    return seasonExists;
  } catch (error) {
    return false;
  }
};

export const checkChapter = async (uuid, seasonUUID, serieUUID, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads/checkChapter", {
      uuid: uuid,
      seasonUUID: seasonUUID,
      serieUUID: serieUUID,
    });
    const data = response.data;
    const chapterExists = data.chapterExists;
    return chapterExists;
  } catch (error) {
    return false;
  }
};

export const searchUploads = async (search, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads/search", { search: search });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getMovie = async (uuid, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads/getMovie", { uuid: uuid });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getSerie = async (uuid, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads/getSerie", { uuid: uuid });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getSeason = async (uuid, serieUUID, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads/getSeason", {
      uuid: uuid,
      serieUUID: serieUUID,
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

export const getChapter = async (uuid, seasonUUID, serieUUID, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads/getChapter", {
      uuid: uuid,
      seasonUUID: seasonUUID,
      serieUUID: serieUUID,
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

export const getSeasonsCount = async (uuid, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads/getSeasonsCount", {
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

export const getChaptersCount = async (uuid, serieUUID, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads/getChaptersCount", {
      uuid: uuid,
      serieUUID: serieUUID,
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

export const editMovie = async (details, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads/editMovie", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const editSerie = async (details, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads/editSerie", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const editSeason = async (details, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads/editSeason", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const editChapter = async (details, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads/editChapter", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const deleteMovie = async (uuid, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads/deleteMovie", { uuid: uuid });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const deleteSerie = async (uuid, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads/deleteSerie", { uuid: uuid });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const deleteSeason = async (uuid, serieUUID, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads/deleteSeason", {
      uuid: uuid,
      serieUUID: serieUUID,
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

export const deleteChapter = async (uuid, seasonUUID, serieUUID, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/uploads/deleteChapter", {
      uuid: uuid,
      seasonUUID: seasonUUID,
      serieUUID: serieUUID,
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
