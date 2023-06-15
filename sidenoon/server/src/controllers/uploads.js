import Movie from "../models/Movie";
import Serie from "../models/Serie";
import Season from "../models/Season";
import Chapter from "../models/Chapter";
import { useStaff, useAdmin } from "../hooks/auth";
import fs from "fs";
import {
  uploadObject,
  deleteFolder,
  deleteHistoryMovie,
  deleteHistorySerie,
  deleteHistorySeason,
  deleteHistoryChapter,
  logError,
} from "../utils/utils";

export const getUploads = async (req, res) => {
  const user = req.user;
  const isStaff = useStaff(user);
  if (!isStaff) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { page } = req.body;
  if (isNaN(page)) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const isAdmin = useAdmin(user);
    const uploader = user.uuid;
    const skipResults = page * 20 - 20;
    const uploadsMovies = await Movie.find(
      !isAdmin ? { uploader: uploader } : null
    )
      .where("hidden")
      .ne(true)
      .skip(skipResults)
      .sort({ createdAt: -1 })
      .limit(20);
    for (const movie of uploadsMovies) {
      movie.type = "movie";
    }
    const uploadsSeries = await Serie.find(
      !isAdmin ? { uploader: uploader } : null
    )
      .skip(skipResults)
      .sort({ createdAt: -1 })
      .limit(20);
    for (const serie of uploadsSeries) {
      serie.type = "serie";
    }
    const uploadsChapters = await Chapter.find(
      !isAdmin ? { uploader: uploader } : null
    )
      .where("hidden")
      .ne(true)
      .skip(skipResults)
      .sort({ createdAt: -1 })
      .limit(20);
    for (const chapter of uploadsChapters) {
      const season = await Season.findOne({ uuid: chapter.parent });
      const serie = await Serie.findOne({ uuid: season.parent });
      chapter.seasonUUID = chapter.parent;
      chapter.serieUUID = season.parent;
      chapter.seasonTitle = season.title;
      chapter.serieTitle = serie.title;
      chapter.type = "chapter";
    }
    const uploads = uploadsMovies
      .concat(uploadsSeries)
      .concat(uploadsChapters)
      .sort(
        (firstEl, secondEl) =>
          Date.parse(secondEl.createdAt) - Date.parse(firstEl.createdAt)
      );
    const formattedUploads = uploads.map((upload) => ({
      uuid: upload.uuid,
      ...(upload.type === "chapter" && {
        seasonUUID: upload.seasonUUID,
        serieUUID: upload.serieUUID,
      }),
      title: upload.title,
      ...(upload.type === "chapter" && {
        seasonTitle: upload.seasonTitle,
        serieTitle: upload.serieTitle,
      }),
      ...(upload.type !== "chapter" && { producer: upload.producer }),
      description: upload.description,
      type: upload.type,
      createdAt: upload.createdAt,
    }));
    const uploadsMoviesCount = await Movie.count(
      !isAdmin ? { uploader: uploader } : null
    )
      .where("hidden")
      .ne(true);
    const uploadsSeriesCount = await Serie.count(
      !isAdmin ? { uploader: uploader } : null
    );
    const uploadsChaptersCount = await Chapter.count(
      !isAdmin ? { uploader: uploader } : null
    )
      .where("hidden")
      .ne(true);
    const uploadsCount =
      uploadsMoviesCount + uploadsSeriesCount + uploadsChaptersCount;
    res.json({
      success: true,
      uploads: formattedUploads,
      uploadsCount: uploadsCount,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const checkMovie = async (req, res) => {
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
  if (!uuid) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const movie = await Movie.findOne({ uuid: uuid }).where("hidden").ne(true);
    const isAdmin = useAdmin(user);
    const uploader = user.uuid;
    const canCheckMovie = isAdmin || movie.uploader === uploader;
    const movieExists = movie && canCheckMovie;
    res.json({
      success: true,
      movieExists: movieExists,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const checkSerie = async (req, res) => {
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
  if (!uuid) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const serie = await Serie.findOne({ uuid: uuid });
    const isAdmin = useAdmin(user);
    const uploader = user.uuid;
    const canCheckSerie = isAdmin || serie.uploader === uploader;
    const serieExists = serie && canCheckSerie;
    res.json({
      success: true,
      serieExists: serieExists,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const checkSeason = async (req, res) => {
  const user = req.user;
  const isStaff = useStaff(user);
  if (!isStaff) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { uuid, serieUUID } = req.body;
  if (!uuid || !serieUUID) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const serie = await Serie.findOne({ uuid: serieUUID })
      .where("seasons")
      .ne([]);
    const season = await Season.findOne({ uuid: uuid, parent: serieUUID });
    const isAdmin = useAdmin(user);
    const uploader = user.uuid;
    const canCheckSeason = isAdmin || serie.uploader === uploader;
    const seasonExists = season && canCheckSeason;
    res.json({
      success: true,
      seasonExists: seasonExists,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const checkChapter = async (req, res) => {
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
  if (!uuid || !seasonUUID || !serieUUID) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const serie = await Serie.findOne({ uuid: serieUUID })
      .where("seasons")
      .ne([]);
    const season = serie.seasons.includes(seasonUUID);
    const chapter =
      serie &&
      season &&
      (await Chapter.findOne({ uuid: uuid }).where("hidden").ne(true));
    const isAdmin = useAdmin(user);
    const uploader = user.uuid;
    const canCheckChapter = isAdmin || serie.uploader === uploader;
    const chapterExists = chapter && canCheckChapter;
    res.json({
      success: true,
      chapterExists: chapterExists,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const searchUploads = async (req, res) => {
  const user = req.user;
  const isStaff = useStaff(user);
  if (!isStaff) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { search } = req.body;
  if (!search) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const isAdmin = useAdmin(user);
    const uploader = user.uuid;
    const searchRegex = new RegExp(search, "i");
    let uploadsMovies = await Movie.find(!isAdmin ? { uploader: uploader } : {})
      .where("hidden")
      .ne(true)
      .sort({
        createdAt: -1,
      });
    uploadsMovies = uploadsMovies.filter(
      (movie) =>
        Object.values(movie.title).some((title) => title.match(searchRegex)) ||
        movie.producer.match(searchRegex) ||
        Object.values(movie.description).some((description) =>
          description.match(searchRegex)
        ) ||
        movie.tags.some((tag) => tag.match(searchRegex))
    );
    for (const movie of uploadsMovies) {
      movie.type = "movie";
    }
    let uploadsSeries = await Serie.find(
      !isAdmin ? { uploader: uploader } : {}
    ).sort({
      createdAt: -1,
    });
    uploadsSeries = uploadsSeries.filter(
      (serie) =>
        Object.values(serie.title).some((title) => title.match(searchRegex)) ||
        serie.producer.match(searchRegex) ||
        Object.values(serie.description).some((description) =>
          description.match(searchRegex)
        ) ||
        serie.tags.some((tag) => tag.match(searchRegex))
    );
    for (const serie of uploadsSeries) {
      serie.type = "serie";
    }
    let uploadsChapters = await Chapter.find(
      !isAdmin ? { uploader: uploader } : {}
    )
      .where("hidden")
      .ne(true)
      .sort({
        createdAt: -1,
      });
    uploadsChapters = uploadsChapters.filter(
      (chapter) =>
        Object.values(chapter.title).some((title) =>
          title.match(searchRegex)
        ) ||
        Object.values(chapter.description).some((description) =>
          description.match(searchRegex)
        )
    );
    for (const chapter of uploadsChapters) {
      chapter.type = "chapter";
    }
    const uploads = uploadsMovies
      .concat(uploadsSeries)
      .concat(uploadsChapters)
      .sort(
        (firstEl, secondEl) =>
          Date.parse(secondEl.createdAt) - Date.parse(firstEl.createdAt)
      );
    const formattedUploads = uploads.map((upload) => ({
      uuid: upload.uuid,
      ...(upload.serieUUID && { serieUUID: upload.serieUUID }),
      title: upload.title,
      ...(upload.producer && { producer: upload.producer }),
      description: upload.description,
      type: upload.type,
      createdAt: upload.createdAt,
    }));
    const uploadsMoviesCount = await Movie.count(
      !isAdmin ? { uploader: uploader } : null
    )
      .where("hidden")
      .ne(true);
    const uploadsSeriesCount = await Serie.count(
      !isAdmin ? { uploader: uploader } : null
    );
    const uploadsChaptersCount = await Chapter.count(
      !isAdmin ? { uploader: uploader } : null
    )
      .where("hidden")
      .ne(true);
    const uploadsCount =
      uploadsMoviesCount + uploadsSeriesCount + uploadsChaptersCount;
    res.json({
      success: true,
      uploads: formattedUploads,
      uploadsCount: uploadsCount,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getMovie = async (req, res) => {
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
  if (!uuid) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const movie = await Movie.findOne({ uuid: uuid }).where("hidden").ne(true);
    if (!movie) {
      res.json({
        error: true,
        message: "Movie not found",
      });
      return;
    }
    const isAdmin = useAdmin(user);
    const uploader = user.uuid;
    const canGetMovie = isAdmin || movie.uploader === uploader;
    if (!canGetMovie) {
      res.json({
        error: true,
        message: "Not permissions",
      });
      return;
    }
    const formattedMovie = {
      title: movie.title,
      producer: movie.producer,
      description: movie.description,
      tags: movie.tags,
    };
    res.json({
      success: true,
      movie: formattedMovie,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getSerie = async (req, res) => {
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
  if (!uuid) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const serie = await Serie.findOne({ uuid: uuid });
    if (!serie) {
      res.json({
        error: true,
        message: "Serie not found",
      });
      return;
    }
    const isAdmin = useAdmin(user);
    const uploader = user.uuid;
    const canGetSerie = isAdmin || serie.uploader === uploader;
    if (!canGetSerie) {
      res.json({
        error: true,
        message: "Not permissions",
      });
      return;
    }
    const seasonsUUIDS = serie.seasons;
    const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } });
    const formattedSeasons = seasons.map((season) => ({
      uuid: season.uuid,
      title: season.title,
    }));
    const formattedSerie = {
      title: serie.title,
      producer: serie.producer,
      description: serie.description,
      tags: serie.tags,
      seasons: formattedSeasons,
    };
    res.json({
      success: true,
      serie: formattedSerie,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getSeason = async (req, res) => {
  const user = req.user;
  const isStaff = useStaff(user);
  if (!isStaff) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { uuid, serieUUID } = req.body;
  if (!uuid || !serieUUID) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const serie = await Serie.findOne({ uuid: serieUUID });
    if (!serie) {
      res.json({
        error: true,
        message: "Serie not found",
      });
      return;
    }
    const season = await Season.findOne({ uuid: uuid, parent: serieUUID });
    if (!season) {
      res.json({
        error: true,
        message: "Season not found",
      });
      return;
    }
    const seasonOrder =
      serie.seasons.findIndex((seasonUUID) => seasonUUID === uuid) + 1;
    const seasonsCount = serie.seasons.length;
    const chaptersUUIDS = season.chapters;
    const chapters = await Chapter.find({
      uuid: { $in: chaptersUUIDS },
      parent: uuid,
    });
    const formattedChapters = chapters.map((chapter) => ({
      uuid: chapter.uuid,
      title: chapter.title,
      description: chapter.description,
    }));
    const formattedSeason = {
      title: season.title,
      order: seasonOrder,
      seasonsCount: seasonsCount,
      chapters: formattedChapters,
    };
    res.json({
      success: true,
      season: formattedSeason,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getChapter = async (req, res) => {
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
  if (!uuid || !seasonUUID || !serieUUID) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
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
    let chapter = season.chapters.includes(uuid);
    if (chapter) {
      chapter = await Chapter.findOne({ uuid: uuid, parent: seasonUUID })
        .where("hidden")
        .ne(true);
    }
    if (!chapter) {
      res.json({
        error: true,
        message: "Chapter not found",
      });
      return;
    }
    const isAdmin = useAdmin(user);
    const uploader = user.uuid;
    const canGetChapter = isAdmin || serie.uploader === uploader;
    if (!canGetChapter) {
      res.json({
        error: true,
        message: "Not permissions",
      });
      return;
    }
    const chapterOrder =
      season.chapters.findIndex((chapterUUID) => chapterUUID === uuid) + 1;
    const chaptersCount = season.chapters.length;
    const formattedChapter = {
      title: chapter.title,
      description: chapter.description,
      order: chapterOrder,
      chaptersCount: chaptersCount,
    };
    res.json({
      success: true,
      chapter: formattedChapter,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getSeasonsCount = async (req, res) => {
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
  if (!uuid) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const serie = await Serie.findOne({ uuid: uuid });
    if (!serie) {
      res.json({
        error: true,
        message: "Serie not found",
      });
      return;
    }
    const isAdmin = useAdmin(user);
    const uploader = user.uuid;
    const canGetSerie = isAdmin || serie.uploader === uploader;
    if (!canGetSerie) {
      res.json({
        error: true,
        message: "Not permissions",
      });
      return;
    }
    const seasonsCount = serie.seasons.length;
    res.json({
      success: true,
      seasonsCount: seasonsCount,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getChaptersCount = async (req, res) => {
  const user = req.user;
  const isStaff = useStaff(user);
  if (!isStaff) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { uuid, serieUUID } = req.body;
  if (!uuid || !serieUUID) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const serie = await Serie.findOne({ uuid: serieUUID });
    if (!serie) {
      res.json({
        error: true,
        message: "Serie not found",
      });
      return;
    }
    const season = await Season.findOne({ uuid: uuid, parent: serieUUID });
    if (!season) {
      res.json({
        error: true,
        message: "Season not found",
      });
      return;
    }
    const isAdmin = useAdmin(user);
    const uploader = user.uuid;
    const canGetSerie = isAdmin || serie.uploader === uploader;
    if (!canGetSerie) {
      res.json({
        error: true,
        message: "Not permissions",
      });
      return;
    }
    const chaptersCount = season.chapters.length;
    res.json({
      success: true,
      chaptersCount: chaptersCount,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const editMovie = async (req, res) => {
  const user = req.user;
  const isStaff = useStaff(user);
  if (!isStaff) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { uuid, title, producer, description, tags } = req.body;
  const poster = req?.files?.poster;
  if (
    !uuid ||
    (!poster && !title && !producer && !description && !tags) ||
    (tags && tags.length === 0)
  ) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  if (poster) {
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
  }
  if (title) {
    const isTitleValid =
      Object.keys(title).includes("default") &&
      Object.values(title).every((title) => title.replaceAll(" ", ""));
    if (!isTitleValid) {
      res.json({
        error: true,
        message: "Invalid information",
      });
      return;
    }
  }
  if (producer) {
    const isProducerValid = producer.replaceAll(" ", "");
    if (!isProducerValid) {
      res.json({
        error: true,
        message: "Invalid information",
      });
      return;
    }
  }
  if (description) {
    const isDescriptionValid =
      Object.keys(description).includes("default") &&
      Object.values(description).every((description) =>
        description.replaceAll(" ", "")
      );
    if (!isDescriptionValid) {
      res.json({
        error: true,
        message: "Invalid information",
      });
      return;
    }
  }
  if (tags) {
    const isTagsValid = tags.every((tag) => tag.replaceAll(" ", ""));
    if (!isTagsValid) {
      res.json({
        error: true,
        message: "Invalid information",
      });
      return;
    }
  }
  try {
    const movie = await Movie.findOne({ uuid: uuid }).where("hidden").ne(true);
    if (!movie) {
      res.json({
        error: true,
        message: "Movie not found",
      });
      return;
    }
    const isAdmin = useAdmin(user);
    const uploader = user.uuid;
    const canEditMovie = isAdmin || movie.uploader === uploader;
    if (!canEditMovie) {
      res.json({
        error: true,
        message: "Not permissions",
      });
      return;
    }
    if (poster) {
      const posterData = await fs.promises.readFile(poster.tempFilePath);
      await uploadObject(
        posterData,
        `media/uploads/movies/${uuid}/${uuid}_poster`
      );
    }
    if (title) {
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
    }
    const updatedMovie = {
      ...(title && { title: title }),
      ...(producer && { producer: producer }),
      ...(description && { description: description }),
      ...(tags && { tags: tags }),
    };
    if (Object.keys(updatedMovie).length !== 0) {
      await Movie.updateOne({ uuid: uuid }, updatedMovie);
    }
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

export const editSerie = async (req, res) => {
  const user = req.user;
  const isStaff = useStaff(user);
  if (!isStaff) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { uuid, title, producer, description, tags } = req.body;
  const poster = req?.files?.poster;
  if (
    !uuid ||
    (!poster && !title && !producer && !description && !tags) ||
    (tags && tags.length === 0)
  ) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  if (poster) {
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
  }
  if (title) {
    const isTitleValid =
      Object.keys(title).includes("default") &&
      Object.values(title).every((title) => title.replaceAll(" ", ""));
    if (!isTitleValid) {
      res.json({
        error: true,
        message: "Invalid information",
      });
      return;
    }
  }
  if (producer) {
    const isProducerValid = producer.replaceAll(" ", "");
    if (!isProducerValid) {
      res.json({
        error: true,
        message: "Invalid information",
      });
      return;
    }
  }
  if (description) {
    const isDescriptionValid =
      Object.keys(description).includes("default") &&
      Object.values(description).every((description) =>
        description.replaceAll(" ", "")
      );
    if (!isDescriptionValid) {
      res.json({
        error: true,
        message: "Invalid information",
      });
      return;
    }
  }
  if (tags) {
    const isTagsValid = tags.every((tag) => tag.replaceAll(" ", ""));
    if (!isTagsValid) {
      res.json({
        error: true,
        message: "Invalid information",
      });
      return;
    }
  }
  try {
    const serie = await Serie.findOne({ uuid: uuid });
    if (!serie) {
      res.json({
        error: true,
        message: "Serie not found",
      });
      return;
    }
    const isAdmin = useAdmin(user);
    const uploader = user.uuid;
    const canEditSerie = isAdmin || serie.uploader === uploader;
    if (!canEditSerie) {
      res.json({
        error: true,
        message: "Not permissions",
      });
      return;
    }
    if (poster) {
      const posterData = await fs.promises.readFile(poster.tempFilePath);
      await uploadObject(
        posterData,
        `media/uploads/series/${uuid}/${uuid}_poster`
      );
    }
    if (title) {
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
    }
    const updatedSerie = {
      ...(title && { title: title }),
      ...(producer && { producer: producer }),
      ...(description && { description: description }),
      ...(tags && { tags: tags }),
    };
    if (Object.keys(updatedSerie).length !== 0) {
      await Serie.updateOne({ uuid: uuid }, updatedSerie);
    }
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

export const editSeason = async (req, res) => {
  const user = req.user;
  const isStaff = useStaff(user);
  if (!isStaff) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { uuid, serieUUID, title, order } = req.body;
  if (!uuid || !serieUUID || (!title && !order)) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  if (title) {
    const isTitleValid =
      Object.keys(title).includes("default") &&
      Object.values(title).every((title) => title.replaceAll(" ", ""));
    if (!isTitleValid) {
      res.json({
        error: true,
        message: "Invalid information",
      });
      return;
    }
  }
  if (order) {
    const isOrderValid = !isNaN(order);
    if (!isOrderValid) {
      res.json({
        error: true,
        message: "Invalid information",
      });
      return;
    }
  }
  try {
    const serie = await Serie.findOne({ uuid: serieUUID });
    if (!serie) {
      res.json({
        error: true,
        message: "Serie not found",
      });
      return;
    }
    const season = await Season.findOne({ uuid: uuid, parent: serieUUID })
      .where("hidden")
      .ne(true);
    if (!season) {
      res.json({
        error: true,
        message: "Season not found",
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
    if (order) {
      const isOrderValid = order > 0 && order <= serie.seasons.length;
      if (!isOrderValid) {
        res.json({
          error: true,
          message: "Invalid information",
        });
        return;
      }
    }
    if (title) {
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
    }
    if (order) {
      await Serie.updateOne({ uuid: serieUUID }, { $pull: { seasons: uuid } });
      await Serie.updateOne(
        { uuid: serieUUID },
        {
          $push: {
            seasons: {
              $each: [uuid],
              $position: order - 1,
            },
          },
        }
      );
    }
    let updatedSeason = {
      ...(title && { title: title }),
    };
    if (Object.keys(updatedSeason).length !== 0) {
      await Season.updateOne({ uuid: uuid }, updatedSeason);
    }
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

export const editChapter = async (req, res) => {
  const user = req.user;
  const isStaff = useStaff(user);
  if (!isStaff) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { uuid, seasonUUID, serieUUID, title, description, order } = req.body;
  const poster = req?.files?.poster;
  if (
    !uuid ||
    !seasonUUID ||
    !serieUUID ||
    (!poster && !title && !description && !order)
  ) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  if (poster) {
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
  }
  if (title) {
    const isTitleValid =
      Object.keys(title).includes("default") &&
      Object.values(title).every((title) => title.replaceAll(" ", ""));
    if (!isTitleValid) {
      res.json({
        error: true,
        message: "Invalid information",
      });
      return;
    }
  }
  if (description) {
    const isDescriptionValid =
      Object.keys(description).includes("default") &&
      Object.values(description).every((description) =>
        description.replaceAll(" ", "")
      );
    if (!isDescriptionValid) {
      res.json({
        error: true,
        message: "Invalid information",
      });
      return;
    }
  }
  if (order) {
    const isOrderValid = !isNaN(order);
    if (!isOrderValid) {
      res.json({
        error: true,
        message: "Invalid information",
      });
      return;
    }
  }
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
    if (order) {
      const isOrderValid = order > 0 && order <= season.chapters.length;
      if (!isOrderValid) {
        res.json({
          error: true,
          message: "Invalid information",
        });
        return;
      }
    }
    if (poster) {
      const posterData = await fs.promises.readFile(poster.tempFilePath);
      await uploadObject(
        posterData,
        `media/uploads/series/${serieUUID}/seasons/${seasonUUID}/${uuid}/${uuid}_poster`
      );
    }
    if (title) {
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
    }
    if (order) {
      await Season.updateOne(
        { uuid: seasonUUID },
        { $pull: { chapters: uuid } }
      );
      await Season.updateOne(
        { uuid: seasonUUID },
        {
          $push: {
            chapters: {
              $each: [uuid],
              $position: order - 1,
            },
          },
        }
      );
    }
    let updatedChapter = {
      ...(title && { title: title }),
      ...(description && { description: description }),
    };
    if (Object.keys(updatedChapter).length !== 0) {
      await Chapter.updateOne({ uuid: uuid }, updatedChapter);
    }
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

export const deleteMovie = async (req, res) => {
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
  if (!uuid) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const movie = await Movie.findOne({ uuid: uuid }).where("hidden").ne(true);
    if (!movie) {
      res.json({
        error: true,
        message: "Movie not found",
      });
      return;
    }
    const isAdmin = useAdmin(user);
    const uploader = user.uuid;
    const canDeleteMovie = isAdmin || movie.uploader === uploader;
    if (!canDeleteMovie) {
      res.json({
        error: true,
        message: "Not permissions",
      });
      return;
    }
    await deleteFolder(`media/uploads/movies/${uuid}`);
    await Movie.deleteOne({ uuid: uuid });
    await deleteHistoryMovie(uuid);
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

export const deleteSerie = async (req, res) => {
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
  if (!uuid) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const serie = await Serie.findOne({ uuid: uuid });
    if (!serie) {
      res.json({
        error: true,
        message: "Serie not found",
      });
      return;
    }
    const isAdmin = useAdmin(user);
    const uploader = user.uuid;
    const canDeleteSerie = isAdmin || serie.uploader === uploader;
    if (!canDeleteSerie) {
      res.json({
        error: true,
        message: "Not permissions",
      });
      return;
    }
    await deleteFolder(`media/uploads/series/${uuid}`);
    await Serie.deleteOne({ uuid: uuid });
    await deleteHistorySerie(uuid);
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

export const deleteSeason = async (req, res) => {
  const user = req.user;
  const isStaff = useStaff(user);
  if (!isStaff) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { uuid, serieUUID } = req.body;
  if (!uuid || !serieUUID) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const serie = await Serie.findOne({ uuid: serieUUID });
    if (!serie) {
      res.json({
        error: true,
        message: "Serie not found",
      });
      return;
    }
    const season = serie.seasons.find((season) => season.uuid === uuid);
    if (!season) {
      res.json({
        error: true,
        message: "Season not found",
      });
      return;
    }
    const isAdmin = useAdmin(user);
    const uploader = user.uuid;
    const canDeleteSeason =
      isAdmin || serie.uploader === uploader || season.uploader === uploader;
    if (!canDeleteSeason) {
      res.json({
        error: true,
        message: "Not permissions",
      });
      return;
    }
    await deleteFolder(`media/uploads/series/${serieUUID}/seasons/${uuid}`);
    await Season.deleteOne({ uuid: uuid });
    await deleteHistorySeason(uuid);
    await Serie.updateOne({ uuid: serieUUID }, { $pull: { seasons: uuid } });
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

export const deleteChapter = async (req, res) => {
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
  if (!uuid || !seasonUUID || !serieUUID) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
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
    const canDeleteChapter = isAdmin || serie.uploader === uploader;
    if (!canDeleteChapter) {
      res.json({
        error: true,
        message: "Not permissions",
      });
      return;
    }
    await deleteFolder(
      `media/uploads/series/${serieUUID}/seasons/${seasonUUID}/${uuid}`
    );
    await Chapter.deleteOne({ uuid: uuid });
    await deleteHistoryChapter(uuid, seasonUUID, serieUUID);
    await Season.updateOne({ uuid: seasonUUID }, { $pull: { chapters: uuid } });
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
