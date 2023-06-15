import Movie from "../models/Movie";
import Serie from "../models/Serie";
import Season from "../models/Season";
import Chapter from "../models/Chapter";
import { useStaff, useAdmin } from "../hooks/auth";
import io from "../socketio";
import { io as ioClient } from "socket.io-client";
import axios from "axios";
import FormData from "form-data";
import fs from "fs";
import { v4 as uuidV4 } from "uuid";
import {
  uploadObject,
  deleteFolder,
  deleteHistoryMovie,
  deleteHistoryChapter,
  logError,
  deleteObject,
} from "../utils/utils";

export const uploadMovie = async (req, res) => {
  const user = req.user;
  const isStaff = useStaff(user);
  if (!isStaff) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const poster = req?.files?.poster;
  const movie = req?.files?.movie;
  let title = req.body?.title;
  const { producer } = req.body;
  let description = req.body?.description;
  let tags = req.body?.tags;
  if (
    !poster ||
    !movie ||
    !title ||
    !producer ||
    !description ||
    !tags ||
    (tags && tags.length === 0)
  ) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  title = JSON.parse(title);
  description = JSON.parse(description);
  tags = tags.split(",").filter((tag) => tag);
  const posterType = poster.mimetype;
  if (
    posterType !== "image/jpeg" &&
    posterType !== "image/jpg" &&
    posterType !== "image/png"
  ) {
    res.json({
      error: true,
      message: "Poster file type not supported",
    });
    return;
  }
  const posterSize = poster.size / 1024 / 1024;
  if (posterSize > 50) {
    res.json({
      error: true,
      message: "Poster file size too big",
    });
    return;
  }
  const movieType = movie.mimetype;
  if (
    movieType !== "video/mp4" &&
    movieType !== "video/mov" &&
    movieType !== "video/wmv" &&
    movieType !== "video/avi" &&
    movieType !== "video/mkv" &&
    movieType !== "video/flv" &&
    movieType !== "video/webm"
  ) {
    res.json({
      error: true,
      message: "Movie file type not supported",
    });
    return;
  }
  const movieSize = movie.size / 1e12;
  if (movieSize >= 1) {
    res.json({
      error: true,
      message: "Movie file size too big",
    });
    return;
  }
  const isTitleValid =
    Object.keys(title).includes("default") &&
    Object.values(title).every((title) => title.replaceAll(" ", ""));
  const isProducerValid = producer.replaceAll(" ", "");
  const isDescriptionValid =
    Object.keys(description).includes("default") &&
    Object.values(description).every((description) =>
      description.replaceAll(" ", "")
    );
  const isTagsValid = tags.every((tag) => tag.replaceAll(" ", ""));
  if (
    !isTitleValid ||
    !isProducerValid ||
    !isDescriptionValid ||
    !isTagsValid
  ) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  const movieUUID = uuidV4();
  // const movieFileName = `${movieUUID}_original.${movieType.replace(
  //   "video/",
  //   ""
  // )}`;
  const movieFileName = `${movieUUID}_original`;
  const token = uuidV4();
  try {
    const isDefaultTitleRepeated = await Movie.findOne({
      title: { default: title.default },
    });
    if (isDefaultTitleRepeated) {
      res.json({
        error: true,
        message: "Repeated information",
      });
      return;
    }
    const posterData = await fs.promises.readFile(poster.tempFilePath);
    await uploadObject(
      posterData,
      `media/uploads/movies/${movieUUID}/${movieUUID}_poster`
    );
    const movieData = await fs.promises.readFile(movie.tempFilePath);
    await uploadObject(
      movieData,
      `media/uploads/movies/${movieUUID}/media/${movieFileName}`
    );
    const uploader = user.uuid;
    await new Movie({
      uuid: movieUUID,
      title: title,
      producer: producer,
      description: description,
      tags: tags,
      uploader: uploader,
    }).save();
    res.json({
      success: true,
      token: token,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await Movie.deleteOne({ uuid: movieUUID });
    await deleteHistoryMovie(movieUUID);
    await deleteFolder(`media/uploads/movies/${movieUUID}`);
    await logError(error);
    return;
  }
  io.once("connection", (socket) => {
    socket.once(`verification-${token}`, async () => {
      try {
        const formData = new FormData();
        formData.append("mediaUUID", movieUUID);
        formData.append("mediaFileName", movieFileName);
        formData.append("mediaType", "movie");
        const movieData = await fs.promises.readFile(movie.tempFilePath);
        formData.append("media", movieData, movieUUID);
        formData.append("mode", "normal");
        const response = await axios.post("/process/processMedia", formData);
        const data = response.data;
        const success = data.success;
        const error = data.error;
        if (success) {
          const { token: processToken } = data;
          const processSocket = ioClient(process.env.SOCKET_URL, {
            reconnection: false,
          });
          processSocket.emit(`verification-${processToken}`);
          processSocket.on("progress", (progress) => {
            socket.emit("progress", progress);
          });
          processSocket.on("end", async () => {
            processSocket.disconnect();
            await Movie.updateOne(
              { uuid: movieUUID },
              { hidden: false, createdAt: new Date() }
            );
            socket.emit("end");
          });
          processSocket.on("error", async (error) => {
            socket.emit("error", error);
            socket.disconnect();
            processSocket.disconnect();
            await Movie.deleteOne({ uuid: movieUUID });
            await deleteHistoryMovie(movieUUID);
            await deleteFolder(`media/uploads/movies/${movieUUID}`);
            await logError(error);
          });
          processSocket.on("disconnect", async (reason) => {
            if (reason !== "io client disconnect") {
              socket.emit("error", error);
              socket.disconnect();
              await Movie.deleteOne({ uuid: movieUUID });
              await deleteHistoryMovie(movieUUID);
              await deleteFolder(`media/uploads/movies/${movieUUID}`);
              await logError(`Process Socket Disconnected: ${reason}`);
            }
          });
        }
        if (error) {
          const errorMessage = data.message;
          socket.emit("error", errorMessage);
          socket.disconnect();
          await Movie.deleteOne({ uuid: movieUUID });
          await deleteHistoryMovie(movieUUID);
          await deleteFolder(`media/uploads/movies/${movieUUID}`);
          await logError(errorMessage);
        }
      } catch (error) {
        socket.emit("error", error);
        socket.disconnect();
        await Movie.deleteOne({ uuid: movieUUID });
        await deleteHistoryMovie(movieUUID);
        await deleteFolder(`media/uploads/movies/${movieUUID}`);
        await logError(error);
      }
    });
  });
};

export const createSerie = async (req, res) => {
  const user = req.user;
  const isStaff = useStaff(user);
  if (!isStaff) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const poster = req?.files?.poster;
  let title = req.body?.title;
  const { producer } = req.body;
  let description = req.body?.description;
  let tags = req.body?.tags;
  if (
    !poster ||
    !title ||
    !producer ||
    !description ||
    !tags ||
    (tags && tags.length === 0)
  ) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  title = JSON.parse(title);
  description = JSON.parse(description);
  tags = tags.split(",").filter((tag) => tag);
  const posterType = poster.mimetype;
  if (
    posterType !== "image/jpeg" &&
    posterType !== "image/jpg" &&
    posterType !== "image/png"
  ) {
    res.json({
      error: true,
      message: "Poster file type not supported",
    });
    return;
  }
  const posterSize = poster.size / 1024 / 1024;
  if (posterSize > 50) {
    res.json({
      error: true,
      message: "Poster file size too big",
    });
    return;
  }
  const isTitleValid =
    Object.keys(title).includes("default") &&
    Object.values(title).every((title) => title.replaceAll(" ", ""));
  const isProducerValid = producer.replaceAll(" ", "");
  const isDescriptionValid =
    Object.keys(description).includes("default") &&
    Object.values(description).every((description) =>
      description.replaceAll(" ", "")
    );
  const isTagsValid = tags.every((tag) => tag.replaceAll(" ", ""));
  if (
    !isTitleValid ||
    !isProducerValid ||
    !isDescriptionValid ||
    !isTagsValid
  ) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  const serieUUID = uuidV4();
  try {
    const isDefaultTitleRepeated = await Serie.findOne({
      title: { default: title.default },
    });
    if (isDefaultTitleRepeated) {
      res.json({
        error: true,
        message: "Repeated information",
      });
      return;
    }
    const posterData = await fs.promises.readFile(poster.tempFilePath);
    await uploadObject(
      posterData,
      `media/uploads/series/${serieUUID}/${serieUUID}_poster`
    );
    const uploader = user.uuid;
    await new Serie({
      uuid: serieUUID,
      title: title,
      producer: producer,
      description: description,
      tags: tags,
      uploader: uploader,
    }).save();
    res.json({
      success: true,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const createSeason = async (req, res) => {
  const user = req.user;
  const isStaff = useStaff(user);
  if (!isStaff) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { uuid, order } = req.body;
  let title = req.body?.title;
  if (!uuid || !title || !order) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  const isTitleValid =
    Object.keys(title).includes("default") &&
    Object.values(title).every((title) => title.replaceAll(" ", ""));
  const isOrderValid = !isNaN(order);
  if (!isTitleValid || !isOrderValid) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  const seasonUUID = uuidV4();
  try {
    const serie = await Serie.findOne({ uuid: uuid });
    if (!serie) {
      res.json({
        error: true,
        message: "Serie not found",
      });
      return;
    }
    const isDefaultTitleRepeated = await Season.findOne({
      uuid: { $in: serie.seasons },
      title: { default: title.default },
    });
    if (isDefaultTitleRepeated) {
      res.json({
        error: true,
        message: "Repeated information",
      });
      return;
    }
    const isOrderValid = order > 0 && order <= serie.seasons.length + 1;
    if (!isOrderValid) {
      res.json({
        error: true,
        message: "Invalid information",
      });
      return;
    }
    const uploader = user.uuid;
    await new Season({
      uuid: seasonUUID,
      parent: uuid,
      title: title,
      uploader: uploader,
    }).save();
    await Serie.updateOne(
      { uuid: uuid },
      {
        $push: {
          seasons: {
            $each: [seasonUUID],
            $position: order - 1,
          },
        },
      }
    );
    res.json({
      success: true,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const uploadChapter = async (req, res) => {
  const user = req.user;
  const isStaff = useStaff(user);
  if (!isStaff) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { seasonUUID, serieUUID, order } = req.body;
  const poster = req?.files?.poster;
  const chapter = req?.files?.chapter;
  let title = req.body?.title;
  let description = req.body?.description;
  if (
    !seasonUUID ||
    !serieUUID ||
    !poster ||
    !chapter ||
    !title ||
    !description ||
    !order
  ) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  title = JSON.parse(title);
  description = JSON.parse(description);
  const posterType = poster.mimetype;
  if (
    posterType !== "image/jpeg" &&
    posterType !== "image/jpg" &&
    posterType !== "image/png"
  ) {
    res.json({
      error: true,
      message: "Poster file type not supported",
    });
    return;
  }
  const posterSize = poster.size / 1024 / 1024;
  if (posterSize > 50) {
    res.json({
      error: true,
      message: "Poster file size too big",
    });
    return;
  }
  const chapterType = chapter.mimetype;
  if (
    chapterType !== "video/mp4" &&
    chapterType !== "video/mov" &&
    chapterType !== "video/wmv" &&
    chapterType !== "video/avi" &&
    chapterType !== "video/mkv" &&
    chapterType !== "video/flv" &&
    chapterType !== "video/webm"
  ) {
    res.json({
      error: true,
      message: "Chapter file type not supported",
    });
    return;
  }
  const chapterSize = chapter.size / 1e12;
  if (chapterSize >= 1) {
    res.json({
      error: true,
      message: "Chapter file size too big",
    });
    return;
  }
  const isTitleValid =
    Object.keys(title).includes("default") &&
    Object.values(title).every((title) => title.replaceAll(" ", ""));
  const isDescriptionValid =
    Object.keys(description).includes("default") &&
    Object.values(description).every((description) =>
      description.replaceAll(" ", "")
    );
  const isOrderValid = !isNaN(order);
  if (!isTitleValid || !isDescriptionValid || !isOrderValid) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  const chapterUUID = uuidV4();
  // const chapterFileName = `${chapterUUID}_original.${chapterType.replace(
  //   "video/",
  //   ""
  // )}`
  const chapterFileName = `${chapterUUID}_original`;
  const token = uuidV4();
  try {
    const serie = await Serie.findOne({ uuid: serieUUID });
    if (!serie) {
      res.json({
        error: true,
        message: "Serie not found",
      });
      return;
    }
    const season = await Season.findOne({
      uuid: seasonUUID,
      parent: serieUUID,
    });
    if (!season) {
      res.json({
        error: true,
        message: "Season not found",
      });
      return;
    }
    const isDefaultTitleRepeated = await Chapter.findOne({
      uuid: { $in: season.chapters },
      title: { default: title.default },
    });
    if (isDefaultTitleRepeated) {
      res.json({
        error: true,
        message: "Repeated information",
      });
      return;
    }
    const isOrderValid = order > 0 && order <= season.chapters.length + 1;
    if (!isOrderValid) {
      res.json({
        error: true,
        message: "Invalid information",
      });
      return;
    }
    const posterData = await fs.promises.readFile(poster.tempFilePath);
    await uploadObject(
      posterData,
      `media/uploads/series/${serieUUID}/seasons/${seasonUUID}/${chapterUUID}/${chapterUUID}_poster`
    );
    const chapterData = await fs.promises.readFile(chapter.tempFilePath);
    await uploadObject(
      chapterData,
      `media/uploads/series/${serieUUID}/seasons/${seasonUUID}/${chapterUUID}/media/${chapterFileName}`
    );
    await new Chapter({
      uuid: chapterUUID,
      parent: seasonUUID,
      title: title,
      description: description,
    }).save();
    await Season.updateOne(
      { uuid: seasonUUID },
      {
        $push: {
          chapters: {
            $each: [chapterUUID],
            $position: order - 1,
          },
        },
      }
    );
    res.json({
      success: true,
      token: token,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await Chapter.deleteOne({ uuid: chapterUUID });
    await deleteHistoryChapter(chapterUUID, seasonUUID, serieUUID);
    await Season.updateOne(
      { uuid: seasonUUID },
      { $pull: { chapters: chapterUUID } }
    );
    await deleteFolder(
      `media/uploads/series/${serieUUID}/seasons/${seasonUUID}/${chapterUUID}`
    );
    await logError(error);
    return;
  }
  io.once("connection", (socket) => {
    socket.once(`verification-${token}`, async () => {
      const formData = new FormData();
      formData.append("mediaUUID", chapterUUID);
      formData.append("serieUUID", serieUUID);
      formData.append("seasonUUID", seasonUUID);
      formData.append("mediaFileName", chapterFileName);
      formData.append("mediaType", "chapter");
      const chapterData = await fs.promises.readFile(chapter.tempFilePath);
      formData.append("media", chapterData, chapterUUID);
      formData.append("mode", "normal");
      const response = await axios.post("/process/processMedia", formData);
      const data = response.data;
      const success = data.success;
      const error = data.error;
      if (success) {
        const { token: processToken } = data;
        const processSocket = ioClient(process.env.SOCKET_URL, {
          reconnection: false,
        });
        processSocket.emit(`verification-${processToken}`);
        processSocket.on("progress", (progress) => {
          socket.emit("progress", progress);
        });
        processSocket.on("end", async () => {
          processSocket.disconnect();
          await Chapter.updateOne(
            { uuid: chapterUUID },
            { hidden: false, createdAt: new Date() }
          );
          socket.emit("end");
        });
        processSocket.on("error", async (error) => {
          socket.emit("error", error);
          socket.disconnect();
          processSocket.disconnect();
          await Chapter.deleteOne({ uuid: chapterUUID });
          await deleteHistoryChapter(chapterUUID, seasonUUID, serieUUID);
          await Season.updateOne(
            { uuid: seasonUUID },
            { $pull: { chapters: chapterUUID } }
          );
          await deleteFolder(
            `media/uploads/series/${serieUUID}/seasons/${seasonUUID}/${chapterUUID}`
          );
          await logError(error);
        });
        processSocket.on("disconnect", async (reason) => {
          if (reason !== "io client disconnect") {
            socket.emit("error", reason);
            socket.disconnect();
            await Chapter.deleteOne({ uuid: chapterUUID });
            await deleteHistoryChapter(chapterUUID, seasonUUID, serieUUID);
            await Season.updateOne(
              { uuid: seasonUUID },
              { $pull: { chapters: chapterUUID } }
            );
            await deleteFolder(
              `media/uploads/series/${serieUUID}/seasons/${seasonUUID}/${chapterUUID}`
            );
            await logError(`Process Socket Disconnected: ${reason}`);
          }
        });
      }
      if (error) {
        const errorMessage = data.message;
        socket.emit("error", errorMessage);
        socket.disconnect();
        await Chapter.deleteOne({ uuid: chapterUUID });
        await deleteHistoryChapter(chapterUUID, seasonUUID, serieUUID);
        await Season.updateOne(
          { uuid: seasonUUID },
          { $pull: { chapters: chapterUUID } }
        );
        await deleteFolder(
          `media/uploads/series/${serieUUID}/seasons/${seasonUUID}/${chapterUUID}`
        );
        await logError(errorMessage);
      }
    });
  });
};

export const editMovieFile = async (req, res) => {
  const user = req.user;
  const isStaff = useStaff(user);
  if (!isStaff) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { uuid } = req.body;
  const movie = req?.files?.movie;
  if (!uuid || !movie) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  const movieType = movie.mimetype;
  if (
    movieType !== "video/mp4" &&
    movieType !== "video/mov" &&
    movieType !== "video/wmv" &&
    movieType !== "video/avi" &&
    movieType !== "video/mkv" &&
    movieType !== "video/flv" &&
    movieType !== "video/webm"
  ) {
    res.json({
      error: true,
      message: "Movie file type not supported",
    });
    return;
  }
  const movieSize = movie.size / 1e12;
  if (movieSize >= 1) {
    res.json({
      error: true,
      message: "Movie file size too big",
    });
    return;
  }
  // const movieFileName = `${uuid}_original.${movieType.replace("video/", "")}`;
  const movieFileName = `${uuid}_original`;
  const token = uuidV4();
  try {
    const foundedMovie = await Movie.findOne({ uuid: uuid })
      .where("hidden")
      .ne(true);
    if (!foundedMovie) {
      res.json({
        error: true,
        message: "Movie not found",
      });
      return;
    }
    const isAdmin = useAdmin(user);
    const uploader = user.uuid;
    const canEditMovie = isAdmin || foundedMovie.uploader === uploader;
    if (!canEditMovie) {
      res.json({
        error: true,
        message: "Not permissions",
      });
      return;
    }
    res.json({
      success: true,
      token: token,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
    return;
  }
  io.once("connection", (socket) => {
    socket.once(`verification-${token}`, async () => {
      const formData = new FormData();
      formData.append("mediaUUID", uuid);
      formData.append("mediaFileName", movieFileName);
      formData.append("mediaType", "movie");
      const movieData = await fs.promises.readFile(movie.tempFilePath);
      formData.append("media", movieData, uuid);
      formData.append("mode", "edit");
      const response = await axios.post("/process/processMedia", formData);
      const data = response.data;
      const success = data.success;
      const error = data.error;
      if (success) {
        const { token: processToken } = data;
        const processSocket = ioClient(process.env.SOCKET_URL, {
          reconnection: false,
        });
        processSocket.emit(`verification-${processToken}`);
        processSocket.on("progress", (progress) => {
          socket.emit("progress", progress);
        });
        processSocket.on("end", async () => {
          processSocket.disconnect();
          await Movie.updateOne({ uuid: uuid }, { updatedAt: new Date() });
          socket.emit("end");
        });
        processSocket.on("error", async (error) => {
          socket.emit("error", error);
          socket.disconnect();
          processSocket.disconnect();
          await logError(error);
        });
        processSocket.on("disconnect", async (reason) => {
          if (reason !== "io client disconnect") {
            socket.emit("error", reason);
            socket.disconnect();
            await logError(`Process Socket Disconnected: ${reason}`);
          }
        });
      }
      if (error) {
        const errorMessage = data.message;
        socket.emit("error", errorMessage);
        socket.disconnect();
        await logError(errorMessage);
      }
    });
  });
};

export const editChapterFile = async (req, res) => {
  const user = req.user;
  const isStaff = useStaff(user);
  if (!isStaff) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { uuid, seasonUUID, serieUUID } = req.body;
  const chapter = req?.files?.chapter;
  if (!uuid || !seasonUUID || !serieUUID || !chapter) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  const chapterType = chapter.mimetype;
  if (
    chapterType !== "video/mp4" &&
    chapterType !== "video/mov" &&
    chapterType !== "video/wmv" &&
    chapterType !== "video/avi" &&
    chapterType !== "video/mkv" &&
    chapterType !== "video/flv" &&
    chapterType !== "video/webm"
  ) {
    res.json({
      error: true,
      message: "Chapter file type not supported",
    });
    return;
  }
  const chapterSize = chapter.size / 1e12;
  if (chapterSize >= 1) {
    res.json({
      error: true,
      message: "Chapter file size too big",
    });
    return;
  }
  // const chapterFileName = `${uuid}_original.${chapterType.replace(
  //   "video/",
  //   ""
  // )}`;
  const chapterFileName = `${uuid}_original`;
  const token = uuidV4();
  try {
    const serie = await Serie.findOne({ uuid: serieUUID });
    if (!serie) {
      res.json({
        error: true,
        message: "Serie not found",
      });
      return;
    }
    const season = await Season.findOne({
      uuid: seasonUUID,
      parent: serieUUID,
    });
    if (!season) {
      res.json({
        error: true,
        message: "Season not found",
      });
      return;
    }
    const chapter = season.chapters.includes(uuid);
    if (!chapter) {
      res.json({
        error: true,
        message: "Chapter not found",
      });
      return;
    }
    const isAdmin = useAdmin(user);
    const uploader = user.uuid;
    const canEditChapter = isAdmin || serie.uploader === uploader;
    if (!canEditChapter) {
      res.json({
        error: true,
        message: "Not permissions",
      });
      return;
    }
    res.json({
      success: true,
      token: token,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
    return;
  }
  io.once("connection", (socket) => {
    socket.once(`verification-${token}`, async () => {
      const formData = new FormData();
      formData.append("mediaUUID", uuid);
      formData.append("serieUUID", serieUUID);
      formData.append("seasonUUID", seasonUUID);
      formData.append("mediaFileName", chapterFileName);
      formData.append("mediaType", "chapter");
      const chapterData = await fs.promises.readFile(chapter.tempFilePath);
      formData.append("media", chapterData, uuid);
      formData.append("mode", "edit");
      const response = await axios.post("/process/processMedia", formData);
      const data = response.data;
      const success = data.success;
      const error = data.error;
      if (success) {
        const { token: processToken } = data;
        const processSocket = ioClient(process.env.SOCKET_URL, {
          reconnection: false,
        });
        processSocket.emit(`verification-${processToken}`);
        processSocket.on("progress", (progress) => {
          socket.emit("progress", progress);
        });
        processSocket.on("end", async () => {
          processSocket.disconnect();
          await Chapter.updateOne({ uuid: uuid }, { updatedAt: new Date() });
          socket.emit("end");
        });
        processSocket.on("error", async (error) => {
          socket.emit("error", error);
          socket.disconnect();
          processSocket.disconnect();
          await logError(error);
        });
        processSocket.on("disconnect", async (reason) => {
          if (reason !== "io client disconnect") {
            socket.emit("error", reason);
            socket.disconnect();
            await logError(`Process Socket Disconnected: ${reason}`);
          }
        });
      }
      if (error) {
        const errorMessage = data.message;
        socket.emit("error", errorMessage);
        socket.disconnect();
        await logError(errorMessage);
      }
    });
  });
};
