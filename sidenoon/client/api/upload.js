import axios from "axios";

export const uploadMovie = async (details, onUploadProgress, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/upload/uploadMovie", details, {
      onUploadProgress: onUploadProgress,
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

export const createSerie = async (details, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/upload/createSerie", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const createSeason = async (details, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/upload/createSeason", details);
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const uploadChapter = async (details, onUploadProgress, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/upload/uploadChapter", details, {
      onUploadProgress: onUploadProgress,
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

export const editMovieFile = async (details, onUploadProgress, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/upload/editMovieFile", details, {
      onUploadProgress: onUploadProgress,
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

export const editChapterFile = async (details, onUploadProgress, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/upload/editChapterFile", details, {
      onUploadProgress: onUploadProgress,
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
