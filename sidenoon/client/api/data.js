import axios from "axios";

export const checkMedia = async (id) => {
  try {
    const response = await axios.post("/data/checkMedia", { id: id });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const searchData = async (search, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/searchData", { search: search });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getTrending = async (authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.get("/data/getTrending");
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getHot = async (authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.get("/data/getHot");
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getHotMovies = async (authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.get("/data/getHotMovies");
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getHotSeries = async (authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.get("/data/getHotSeries");
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getRecent = async (authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.get("/data/getRecent");
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getRecentMovies = async (authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.get("/data/getRecentMovies");
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getRecentSeries = async (authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.get("/data/getRecentSeries");
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getRecommendeds = async (authToken, recommendedsSize) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/getRecommendeds", {
      recommendedsSize: recommendedsSize ? recommendedsSize.toString() : "0",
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

export const getRecommendedMovies = async (authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.get("/data/getRecommendedMovies");
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getRecommendedSeries = async (authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.get("/data/getRecommendedSeries");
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
    const response = await axios.post("/data/getMovie", { uuid: uuid });
    const data = response.data;
    return data;
  } catch (error) {
    return {
      error: true,
      message: error,
    };
  }
};

export const getSerie = async (uuid, mode, requestedMedia, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/getSerie", {
      uuid: uuid,
      mode: mode,
      requestedMedia: requestedMedia,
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

export const getMovieComments = async (uuid, page, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/getMovieComments", {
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

export const getChapterComments = async (
  uuid,
  seasonUUID,
  serieUUID,
  page,
  authToken
) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/getChapterComments", {
      uuid: uuid,
      seasonUUID: seasonUUID,
      serieUUID: serieUUID,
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

export const getMovieCommentReplies = async (
  uuid,
  comment,
  page,
  repliesCount,
  authToken
) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/getMovieCommentReplies", {
      uuid: uuid,
      comment: comment,
      page: page,
      repliesCount: repliesCount,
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

export const getChapterCommentReplies = async (
  uuid,
  serieUUID,
  comment,
  page,
  repliesCount,
  authToken
) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/getChapterCommentReplies", {
      uuid: uuid,
      serieUUID: serieUUID,
      comment: comment,
      page: page,
      repliesCount: repliesCount,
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

export const logMovieView = async (uuid, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/logMovieView", {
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

export const logChapterView = async (
  uuid,
  seasonUUID,
  serieUUID,
  authToken
) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/logChapterView", {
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

export const sendMovieRating = async (uuid, rate, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/sendMovieRating", {
      uuid: uuid,
      rate: rate,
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

export const sendSerieRating = async (uuid, rate, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/sendSerieRating", {
      uuid: uuid,
      rate: rate,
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

export const sendMovieComment = async (uuid, comment, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/sendMovieComment", {
      uuid: uuid,
      comment: comment,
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

export const sendChapterComment = async (
  uuid,
  serieUUID,
  comment,
  authToken
) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/sendChapterComment", {
      uuid: uuid,
      serieUUID: serieUUID,
      comment: comment,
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

export const sendMovieReply = async (uuid, comment, to, reply, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/sendMovieReply", {
      uuid: uuid,
      comment: comment,
      to: to,
      reply: reply,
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

export const sendChapterReply = async (
  uuid,
  serieUUID,
  comment,
  to,
  reply,
  authToken
) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/sendChapterReply", {
      uuid: uuid,
      serieUUID: serieUUID,
      comment: comment,
      to: to,
      reply: reply,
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

export const sendMovieCommentLike = async (uuid, comment, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/sendMovieCommentLike", {
      uuid: uuid,
      comment: comment,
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

export const sendMovieCommentDislike = async (uuid, comment, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/sendMovieCommentDislike", {
      uuid: uuid,
      comment: comment,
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

export const sendChapterCommentLike = async (
  uuid,
  serieUUID,
  comment,
  authToken
) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/sendChapterCommentLike", {
      uuid: uuid,
      serieUUID: serieUUID,
      comment: comment,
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

export const sendChapterCommentDislike = async (
  uuid,
  serieUUID,
  comment,
  authToken
) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/sendChapterCommentDislike", {
      uuid: uuid,
      serieUUID: serieUUID,
      comment: comment,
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

export const sendMovieReplyLike = async (uuid, comment, reply, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/sendMovieReplyLike", {
      uuid: uuid,
      comment: comment,
      reply: reply,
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

export const sendMovieReplyDislike = async (
  uuid,
  comment,
  reply,
  authToken
) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/sendMovieReplyDislike", {
      uuid: uuid,
      comment: comment,
      reply: reply,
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

export const sendChapterReplyLike = async (
  uuid,
  serieUUID,
  comment,
  reply,
  authToken
) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/sendChapterReplyLike", {
      uuid: uuid,
      serieUUID: serieUUID,
      comment: comment,
      reply: reply,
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

export const sendChapterReplyDislike = async (
  uuid,
  serieUUID,
  comment,
  reply,
  authToken
) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/sendChapterReplyDislike", {
      uuid: uuid,
      serieUUID: serieUUID,
      comment: comment,
      reply: reply,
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

export const deleteMovieComment = async (uuid, comment, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/deleteMovieComment", {
      uuid: uuid,
      comment: comment,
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

export const deleteChapterComment = async (
  uuid,
  serieUUID,
  comment,
  authToken
) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/deleteChapterComment", {
      uuid: uuid,
      serieUUID: serieUUID,
      comment: comment,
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

export const deleteMovieAdminComment = async (uuid, comment, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/deleteMovieAdminComment", {
      uuid: uuid,
      comment: comment,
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

export const deleteChapterAdminComment = async (
  uuid,
  serieUUID,
  comment,
  authToken
) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/deleteChapterAdminComment", {
      uuid: uuid,
      serieUUID: serieUUID,
      comment: comment,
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

export const deleteMovieReply = async (uuid, comment, reply, authToken) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/deleteMovieReply", {
      uuid: uuid,
      comment: comment,
      reply: reply,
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

export const deleteChapterReply = async (
  uuid,
  serieUUID,
  comment,
  reply,
  authToken
) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/deleteChapterReply", {
      uuid: uuid,
      serieUUID: serieUUID,
      comment: comment,
      reply: reply,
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

export const deleteMovieAdminReply = async (
  uuid,
  comment,
  reply,
  authToken
) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/deleteMovieAdminReply", {
      uuid: uuid,
      comment: comment,
      reply: reply,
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

export const deleteChapterAdminReply = async (
  uuid,
  serieUUID,
  comment,
  reply,
  authToken
) => {
  axios.defaults.headers.common["Authorization"] = authToken;
  try {
    const response = await axios.post("/data/deleteChapterAdminReply", {
      uuid: uuid,
      serieUUID: serieUUID,
      comment: comment,
      reply: reply,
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
