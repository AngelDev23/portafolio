import Movie from "../models/Movie";
import Serie from "../models/Serie";
import Season from "../models/Season";
import Chapter from "../models/Chapter";
import User from "../models/User";
import View from "../models/View";
import Rate from "../models/Rate";
import Comment from "../models/Comment";
import Reply from "../models/Reply";
import { useAdmin } from "../hooks/auth";
import jwt from "jsonwebtoken";
import { v4 as uuidV4 } from "uuid";
import { logSearch, logError } from "../utils/utils";

export const checkMedia = async (req, res) => {
  const { id } = req.body;
  if (!id) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const movie = await Movie.findOne({ id: id });
    const serie = await Serie.findOne({ id: id });
    const season = await Season.findOne({ id: id });
    const chapter = await Chapter.findOne({ id: id });
    const media = movie || serie || season || chapter;
    if (!media) {
      res.json({
        error: true,
        message: "Media not found",
      });
      return;
    }
    const mediaUUID = movie
      ? movie.uuid
      : serie
      ? serie.uuid
      : season
      ? season.parent
      : chapter
      ? (await Season.findOne({ uuid: chapter.parent })).parent
      : null;
    const nativeMediaUUID = movie
      ? movie.uuid
      : serie
      ? serie.uuid
      : season
      ? season.uuid
      : chapter
      ? chapter.uuid
      : null;
    const mediaType = movie
      ? "movie"
      : serie || season || chapter
      ? "serie"
      : null;
    const nativeMediaType = movie
      ? "movie"
      : serie
      ? "serie"
      : season
      ? "season"
      : chapter
      ? "chapter"
      : null;
    res.json({
      success: true,
      mediaUUID: mediaUUID,
      nativeMediaUUID: nativeMediaUUID,
      mediaType: mediaType,
      nativeMediaType: nativeMediaType,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const searchData = async (req, res) => {
  const { search } = req.body;
  if (!search) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    let history = null;
    if (
      req.headers.authorization &&
      req.headers.authorization !== "undefined" &&
      req.headers.authorization !== "null"
    ) {
      const user = jwt.verify(
        req.headers.authorization.replace("Bearer ", ""),
        process.env.SECRET_KEY
      ).uuid;
      history = (await User.findOne({ uuid: user })).history;
    }
    const searchRegex = new RegExp(search, "i");
    let foundedMovies = await Movie.find().where("hidden").ne(true);
    foundedMovies = foundedMovies.filter(
      (movie) =>
        Object.values(movie.title).some((title) => title.match(searchRegex)) ||
        movie.producer.match(searchRegex) ||
        Object.values(movie.description).some((description) =>
          description.match(searchRegex)
        ) ||
        movie.tags.some((tag) => tag.match(searchRegex))
    );
    foundedMovies = foundedMovies.map((movie) => movie.toObject());
    for (const movie of foundedMovies) {
      const ratesUUIDS = movie.rates;
      const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
      const sumRates = rates.reduce(
        (previous, current) => previous + current.rate,
        0
      );
      const rating = rates.length > 0 ? sumRates / rates.length : 5;
      movie.views = movie.views.length;
      movie.viewed =
        history && history[movie.uuid]
          ? history[movie.uuid].time === "full"
            ? true
            : "seeing"
          : false;
      movie.rating = rating;
      movie.type = "movie";
    }
    let foundedSeries = (
      await Promise.all(
        (
          await Serie.find().where("seasons").ne([])
        ).map(async (serie) => {
          const seasonsUUIDS = serie.seasons;
          const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
            .where("chapters")
            .ne([]);
          const chaptersUUIDS = seasons.reduce(
            (previous, current) => [...previous, ...current.chapters],
            []
          );
          const chaptersCount = await Chapter.count({
            uuid: { $in: chaptersUUIDS },
          })
            .where("hidden")
            .ne(true);
          return chaptersCount > 0 ? serie : null;
        })
      )
    ).filter((serie) => serie);
    foundedSeries = (
      await Promise.all(
        foundedSeries.map(async (serie) => {
          const seasonsUUIDS = serie.seasons;
          const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
            .where("chapters")
            .ne([]);
          const chaptersUUIDS = seasons.reduce(
            (previous, current) => [...previous, ...current.chapters],
            []
          );
          const chapters = await Chapter.find({ uuid: { $in: chaptersUUIDS } })
            .where("hidden")
            .ne(true);
          const chapterMatch = chapters.some(
            (chapter) =>
              Object.values(chapter.title).some((title) =>
                title.match(searchRegex)
              ) ||
              Object.values(chapter.description).some((description) =>
                description.match(searchRegex)
              )
          );
          const match =
            Object.values(serie.title).some((title) =>
              title.match(searchRegex)
            ) ||
            serie.producer.match(searchRegex) ||
            Object.values(serie.description).some((description) =>
              description.match(searchRegex)
            ) ||
            serie.tags.some((tag) => tag.match(searchRegex)) ||
            chapterMatch;
          return match ? serie : null;
        })
      )
    ).filter((serie) => serie);
    foundedSeries = foundedSeries.map((serie) => serie.toObject());
    for (const serie of foundedSeries) {
      const seasonsUUIDS = serie.seasons;
      const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
        .where("chapters")
        .ne([]);
      const chaptersUUIDS = seasons.reduce(
        (previous, current) => [...previous, ...current.chapters],
        []
      );
      const chapters = await Chapter.find({ uuid: { $in: chaptersUUIDS } })
        .where("hidden")
        .ne(true);
      const viewed =
        history &&
        history[serie.uuid] &&
        seasonsUUIDS.every((seasonUUID) =>
          Object.keys(history[serie.uuid]).includes(seasonUUID)
        ) &&
        chaptersUUIDS.every((chapterUUID) =>
          Object.keys(history[serie.uuid])
            .reduce(
              (previous, current) => [
                ...previous,
                ...Object.keys(history[serie.uuid][current]),
              ],
              []
            )
            .includes(chapterUUID)
        )
          ? Object.keys(history[serie.uuid])
              .reduce(
                (previous, current) => [
                  ...previous,
                  ...Object.keys(history[serie.uuid][current]).reduce(
                    (previous, current2) => [
                      ...previous,
                      history[serie.uuid][current][current2].time,
                    ],
                    []
                  ),
                ],
                []
              )
              .every((time) => time === "full")
            ? true
            : "seeing"
          : false;
      const views = chapters.reduce(
        (previous, current) => previous + current.views.length,
        0
      );
      const ratesUUIDS = serie.rates;
      const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
      const sumRates = rates.reduce(
        (previous, current) => previous + current.rate,
        0
      );
      const rating = rates.length > 0 ? sumRates / rates.length : 5;
      serie.views = views;
      serie.viewed = viewed;
      serie.rating = rating;
      serie.type = "serie";
    }
    const results = foundedMovies
      .concat(foundedSeries)
      .sort((firstEl, secondEl) => secondEl.views - firstEl.views);
    const formattedResults = results.map((result) => ({
      uuid: result.uuid,
      id: result.id,
      title: result.title,
      producer: result.producer,
      views: result.views,
      viewed: result.viewed,
      rating: result.rating,
      type: result.type,
    }));
    await logSearch(search);
    res.json({
      success: true,
      results: formattedResults,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getTrending = async (req, res) => {
  try {
    let history = null;
    if (
      req.headers.authorization &&
      req.headers.authorization !== "undefined" &&
      req.headers.authorization !== "null"
    ) {
      const user = jwt.verify(
        req.headers.authorization.replace("Bearer ", ""),
        process.env.SECRET_KEY
      ).uuid;
      history = (await User.findOne({ uuid: user })).history;
    }
    const now = Date.now();
    let foundedMovies = await Movie.find().where("hidden").ne(true);
    foundedMovies = foundedMovies.map((movie) => movie.toObject());
    for (const movie of foundedMovies) {
      const movieTrendingViews = movie.views.reduce(
        (previous, current) =>
          previous +
          (Date.parse(current.date) >= now - 1 * 24 * 60 * 60 * 1000
            ? current.views
            : 0),
        0
      );
      const ratesUUIDS = movie.rates;
      const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
      const sumRates = rates.reduce(
        (previous, current) => previous + current.rate,
        0
      );
      const rating = rates.length > 0 ? sumRates / rates.length : 5;
      movie.views = movie.views.length;
      movie.viewed =
        history && history[movie.uuid]
          ? history[movie.uuid].time === "full"
            ? true
            : "seeing"
          : false;
      movie.rating = rating;
      movie.trendingViews = movieTrendingViews;
      movie.type = "movie";
    }
    const trendingMovies = foundedMovies
      .sort(
        (firstEl, secondEl) => secondEl.trendingViews - firstEl.trendingViews
      )
      .slice(0, 50);
    let foundedSeries = (
      await Promise.all(
        (
          await Serie.find().where("seasons").ne([])
        ).map(async (serie) => {
          const seasonsUUIDS = serie.seasons;
          const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
            .where("chapters")
            .ne([]);
          const chaptersUUIDS = seasons.reduce(
            (previous, current) => [...previous, ...current.chapters],
            []
          );
          const chaptersCount = await Chapter.count({
            uuid: { $in: chaptersUUIDS },
          })
            .where("hidden")
            .ne(true);
          return chaptersCount > 0 ? serie : null;
        })
      )
    ).filter((serie) => serie);
    foundedSeries = (
      await Promise.all(
        foundedSeries.map(async (serie) => {
          const seasonsUUIDS = serie.seasons;
          const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
            .where("chapters")
            .ne([]);
          const chaptersUUIDS = seasons.reduce(
            (previous, current) => [...previous, ...current.chapters],
            []
          );
          const chaptersCount = await Chapter.count({
            uuid: { $in: chaptersUUIDS },
          })
            .where("hidden")
            .ne(true);
          return chaptersCount > 0 ? serie : null;
        })
      )
    ).filter((serie) => serie);
    foundedSeries = foundedSeries.map((serie) => serie.toObject());
    for (const serie of foundedSeries) {
      const seasonsUUIDS = serie.seasons;
      const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
        .where("chapters")
        .ne([]);
      const chaptersUUIDS = seasons.reduce(
        (previous, current) => [...previous, ...current.chapters],
        []
      );
      const chapters = await Chapter.find({ uuid: { $in: chaptersUUIDS } })
        .where("hidden")
        .ne(true);
      const viewed =
        history &&
        history[serie.uuid] &&
        seasonsUUIDS.every((seasonUUID) =>
          Object.keys(history[serie.uuid]).includes(seasonUUID)
        ) &&
        chaptersUUIDS.every((chapterUUID) =>
          Object.keys(history[serie.uuid])
            .reduce(
              (previous, current) => [
                ...previous,
                ...Object.keys(history[serie.uuid][current]),
              ],
              []
            )
            .includes(chapterUUID)
        )
          ? Object.keys(history[serie.uuid])
              .reduce(
                (previous, current) => [
                  ...previous,
                  ...Object.keys(history[serie.uuid][current]).reduce(
                    (previous, current2) => [
                      ...previous,
                      history[serie.uuid][current][current2].time,
                    ],
                    []
                  ),
                ],
                []
              )
              .every((time) => time === "full")
            ? true
            : "seeing"
          : false;
      const serieTrendingViews = chapters.reduce(
        (previous, current) =>
          previous +
          current.views.reduce(
            (previous, current) =>
              previous +
              (Date.parse(current.date) >= now - 1 * 24 * 60 * 60 * 1000
                ? current.views
                : 0),
            0
          ),
        0
      );
      const ratesUUIDS = serie.rates;
      const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
      const sumRates = rates.reduce(
        (previous, current) => previous + current.rate,
        0
      );
      const rating = rates.length > 0 ? sumRates / rates.length : 5;
      serie.views = chapters.reduce(
        (previous, current) => previous + current.views.length,
        0
      );
      serie.viewed = viewed;
      serie.rating = rating;
      serie.trendingViews = serieTrendingViews;
      serie.type = "serie";
    }
    const trendingSeries = foundedSeries
      .sort(
        (firstEl, secondEl) => secondEl.trendingViews - firstEl.trendingViews
      )
      .slice(0, 50);
    const trending = trendingMovies
      .concat(trendingSeries)
      .sort(
        (firstEl, secondEl) => secondEl.trendingViews - firstEl.trendingViews
      )
      .slice(0, 50);
    const formattedTrending = trending.map((trending, index) => ({
      uuid: trending.uuid,
      id: trending.id,
      title: trending.title,
      producer: trending.producer,
      views: trending.views,
      viewed: trending.viewed,
      rating: trending.rating,
      type: trending.type,
      position: index + 1,
    }));
    res.json({
      success: true,
      trending: formattedTrending,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getHot = async (req, res) => {
  try {
    let history = null;
    if (
      req.headers.authorization &&
      req.headers.authorization !== "undefined" &&
      req.headers.authorization !== "null"
    ) {
      const user = jwt.verify(
        req.headers.authorization.replace("Bearer ", ""),
        process.env.SECRET_KEY
      ).uuid;
      history = (await User.findOne({ uuid: user })).history;
    }
    const now = Date.now();
    let foundedMovies = await Movie.find().where("hidden").ne(true);
    foundedMovies = foundedMovies.map((movie) => movie.toObject());
    for (const movie of foundedMovies) {
      const movieHotViews = movie.views.reduce(
        (previous, current) =>
          previous +
          (Date.parse(current.date) >= now - 11 * 24 * 60 * 60 * 1000 &&
          Date.parse(current.date) <= now - 1 * 24 * 60 * 60 * 1000
            ? current.views
            : 0),
        0
      );
      const ratesUUIDS = movie.rates;
      const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
      const sumRates = rates.reduce(
        (previous, current) => previous + current.rate,
        0
      );
      const rating = rates.length > 0 ? sumRates / rates.length : 5;
      movie.views = movie.views.length;
      movie.viewed =
        history && history[movie.uuid]
          ? history[movie.uuid].time === "full"
            ? true
            : "seeing"
          : false;
      movie.rating = rating;
      movie.hotViews = movieHotViews;
      movie.type = "movie";
    }
    const hotMovies = foundedMovies
      .sort((firstEl, secondEl) => secondEl.hotViews - firstEl.hotViews)
      .slice(0, 50);
    let foundedSeries = (
      await Promise.all(
        (
          await Serie.find().where("seasons").ne([])
        ).map(async (serie) => {
          const seasonsUUIDS = serie.seasons;
          const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
            .where("chapters")
            .ne([]);
          const chaptersUUIDS = seasons.reduce(
            (previous, current) => [...previous, ...current.chapters],
            []
          );
          const chaptersCount = await Chapter.count({
            uuid: { $in: chaptersUUIDS },
          })
            .where("hidden")
            .ne(true);
          return chaptersCount > 0 ? serie : null;
        })
      )
    ).filter((serie) => serie);
    foundedSeries = (
      await Promise.all(
        foundedSeries.map(async (serie) => {
          const seasonsUUIDS = serie.seasons;
          const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
            .where("chapters")
            .ne([]);
          const chaptersUUIDS = seasons.reduce(
            (previous, current) => [...previous, ...current.chapters],
            []
          );
          const chaptersCount = await Chapter.count({
            uuid: { $in: chaptersUUIDS },
          })
            .where("hidden")
            .ne(true);
          return chaptersCount > 0 ? serie : null;
        })
      )
    ).filter((serie) => serie);
    foundedSeries = foundedSeries.map((serie) => serie.toObject());
    for (const serie of foundedSeries) {
      const seasonsUUIDS = serie.seasons;
      const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
        .where("chapters")
        .ne([]);
      const chaptersUUIDS = seasons.reduce(
        (previous, current) => [...previous, ...current.chapters],
        []
      );
      const chapters = await Chapter.find({ uuid: { $in: chaptersUUIDS } })
        .where("hidden")
        .ne(true);
      const viewed =
        history &&
        history[serie.uuid] &&
        seasonsUUIDS.every((seasonUUID) =>
          Object.keys(history[serie.uuid]).includes(seasonUUID)
        ) &&
        chaptersUUIDS.every((chapterUUID) =>
          Object.keys(history[serie.uuid])
            .reduce(
              (previous, current) => [
                ...previous,
                ...Object.keys(history[serie.uuid][current]),
              ],
              []
            )
            .includes(chapterUUID)
        )
          ? Object.keys(history[serie.uuid])
              .reduce(
                (previous, current) => [
                  ...previous,
                  ...Object.keys(history[serie.uuid][current]).reduce(
                    (previous, current2) => [
                      ...previous,
                      history[serie.uuid][current][current2].time,
                    ],
                    []
                  ),
                ],
                []
              )
              .every((time) => time === "full")
            ? true
            : "seeing"
          : false;
      const serieHotViews = chapters.reduce(
        (previous, current) =>
          previous +
          current.views.reduce(
            (previous, current) =>
              previous +
              (Date.parse(current.date) >= now - 11 * 24 * 60 * 60 * 1000 &&
              Date.parse(current.date) <= now - 1 * 24 * 60 * 60 * 1000
                ? current.views
                : 0),
            0
          ),
        0
      );
      const ratesUUIDS = serie.rates;
      const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
      const sumRates = rates.reduce(
        (previous, current) => previous + current.rate,
        0
      );
      const rating = rates.length > 0 ? sumRates / rates.length : 5;
      serie.views = chapters.reduce(
        (previous, current) => previous + current.views.length,
        0
      );
      serie.viewed = viewed;
      serie.rating = rating;
      serie.hotViews = serieHotViews;
      serie.type = "serie";
    }
    const hotSeries = foundedSeries
      .sort((firstEl, secondEl) => secondEl.hotViews - firstEl.hotViews)
      .slice(0, 50);
    const hot = hotMovies
      .concat(hotSeries)
      .sort((firstEl, secondEl) => secondEl.hotViews - firstEl.hotViews)
      .slice(0, 50);
    const formattedHot = hot.map((hot) => ({
      uuid: hot.uuid,
      id: hot.id,
      title: hot.title,
      producer: hot.producer,
      views: hot.views,
      viewed: hot.viewed,
      rating: hot.rating,
      type: hot.type,
    }));
    res.json({
      success: true,
      hot: formattedHot,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getHotMovies = async (req, res) => {
  try {
    let history = null;
    if (
      req.headers.authorization &&
      req.headers.authorization !== "undefined" &&
      req.headers.authorization !== "null"
    ) {
      const user = jwt.verify(
        req.headers.authorization.replace("Bearer ", ""),
        process.env.SECRET_KEY
      ).uuid;
      history = (await User.findOne({ uuid: user })).history;
    }
    const now = Date.now();
    let foundedMovies = await Movie.find().where("hidden").ne(true);
    foundedMovies = foundedMovies.map((movie) => movie.toObject());
    for (const movie of foundedMovies) {
      const movieHotViews = movie.views.reduce(
        (previous, current) =>
          previous +
          (Date.parse(current.date) >= now - 11 * 24 * 60 * 60 * 1000 &&
          Date.parse(current.date) <= now - 1 * 24 * 60 * 60 * 1000
            ? current.views
            : 0),
        0
      );
      const ratesUUIDS = movie.rates;
      const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
      const sumRates = rates.reduce(
        (previous, current) => previous + current.rate,
        0
      );
      const rating = rates.length > 0 ? sumRates / rates.length : 5;
      movie.views = movie.views.length;
      movie.viewed =
        history && history[movie.uuid]
          ? history[movie.uuid].time === "full"
            ? true
            : "seeing"
          : false;
      movie.rating = rating;
      movie.hotViews = movieHotViews;
    }
    const hotMovies = foundedMovies
      .sort((firstEl, secondEl) => secondEl.hotViews - firstEl.hotViews)
      .slice(0, 50);
    const formattedHotMovies = hotMovies.map((hot) => ({
      uuid: hot.uuid,
      id: hot.id,
      title: hot.title,
      producer: hot.producer,
      views: hot.views,
      viewed: hot.viewed,
      rating: hot.rating,
    }));
    res.json({
      success: true,
      hotMovies: formattedHotMovies,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getHotSeries = async (req, res) => {
  try {
    let history = null;
    if (
      req.headers.authorization &&
      req.headers.authorization !== "undefined" &&
      req.headers.authorization !== "null"
    ) {
      const user = jwt.verify(
        req.headers.authorization.replace("Bearer ", ""),
        process.env.SECRET_KEY
      ).uuid;
      history = (await User.findOne({ uuid: user })).history;
    }
    const now = Date.now();
    let foundedSeries = (
      await Promise.all(
        (
          await Serie.find().where("seasons").ne([])
        ).map(async (serie) => {
          const seasonsUUIDS = serie.seasons;
          const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
            .where("chapters")
            .ne([]);
          const chaptersUUIDS = seasons.reduce(
            (previous, current) => [...previous, ...current.chapters],
            []
          );
          const chaptersCount = await Chapter.count({
            uuid: { $in: chaptersUUIDS },
          })
            .where("hidden")
            .ne(true);
          return chaptersCount > 0 ? serie : null;
        })
      )
    ).filter((serie) => serie);
    foundedSeries = (
      await Promise.all(
        foundedSeries.map(async (serie) => {
          const seasonsUUIDS = serie.seasons;
          const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
            .where("chapters")
            .ne([]);
          const chaptersUUIDS = seasons.reduce(
            (previous, current) => [...previous, ...current.chapters],
            []
          );
          const chaptersCount = await Chapter.count({
            uuid: { $in: chaptersUUIDS },
          })
            .where("hidden")
            .ne(true);
          return chaptersCount > 0 ? serie : null;
        })
      )
    ).filter((serie) => serie);
    foundedSeries = foundedSeries.map((serie) => serie.toObject());
    for (const serie of foundedSeries) {
      const seasonsUUIDS = serie.seasons;
      const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
        .where("chapters")
        .ne([]);
      const chaptersUUIDS = seasons.reduce(
        (previous, current) => [...previous, ...current.chapters],
        []
      );
      const chapters = await Chapter.find({ uuid: { $in: chaptersUUIDS } })
        .where("hidden")
        .ne(true);
      const viewed =
        history &&
        history[serie.uuid] &&
        seasonsUUIDS.every((seasonUUID) =>
          Object.keys(history[serie.uuid]).includes(seasonUUID)
        ) &&
        chaptersUUIDS.every((chapterUUID) =>
          Object.keys(history[serie.uuid])
            .reduce(
              (previous, current) => [
                ...previous,
                ...Object.keys(history[serie.uuid][current]),
              ],
              []
            )
            .includes(chapterUUID)
        )
          ? Object.keys(history[serie.uuid])
              .reduce(
                (previous, current) => [
                  ...previous,
                  ...Object.keys(history[serie.uuid][current]).reduce(
                    (previous, current2) => [
                      ...previous,
                      history[serie.uuid][current][current2].time,
                    ],
                    []
                  ),
                ],
                []
              )
              .every((time) => time === "full")
            ? true
            : "seeing"
          : false;
      const serieHotViews = chapters.reduce(
        (previous, current) =>
          previous +
          current.views.reduce(
            (previous, current) =>
              previous +
              (Date.parse(current.date) >= now - 11 * 24 * 60 * 60 * 1000 &&
              Date.parse(current.date) <= now - 1 * 24 * 60 * 60 * 1000
                ? current.views
                : 0),
            0
          ),
        0
      );
      const ratesUUIDS = serie.rates;
      const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
      const sumRates = rates.reduce(
        (previous, current) => previous + current.rate,
        0
      );
      const rating = rates.length > 0 ? sumRates / rates.length : 5;
      serie.views = chapters.reduce(
        (previous, current) => previous + current.views.length,
        0
      );
      serie.rating = rating;
      serie.hotViews = serieHotViews;
    }
    const hotSeries = foundedSeries
      .sort((firstEl, secondEl) => secondEl.hotViews - firstEl.hotViews)
      .slice(0, 50);
    const formattedHotSeries = hotSeries.map((hot) => ({
      uuid: hot.uuid,
      id: hot.id,
      title: hot.title,
      producer: hot.producer,
      views: hot.views,
      viewed: hot.viewed,
      rating: hot.rating,
    }));
    res.json({
      success: true,
      hotSeries: formattedHotSeries,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getRecent = async (req, res) => {
  try {
    let history = null;
    if (
      req.headers.authorization &&
      req.headers.authorization !== "undefined" &&
      req.headers.authorization !== "null"
    ) {
      const user = jwt.verify(
        req.headers.authorization.replace("Bearer ", ""),
        process.env.SECRET_KEY
      ).uuid;
      history = (await User.findOne({ uuid: user })).history;
    }
    let recentMovies = await Movie.find()
      .where("hidden")
      .ne(true)
      .sort({ createdAt: -1 })
      .limit(50);
    recentMovies = recentMovies.map((movie) => movie.toObject());
    for (const movie of recentMovies) {
      const ratesUUIDS = movie.rates;
      const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
      const sumRates = rates.reduce(
        (previous, current) => previous + current.rate,
        0
      );
      const rating = rates.length > 0 ? sumRates / rates.length : 5;
      movie.views = movie.views.length;
      movie.viewed =
        history && history[movie.uuid]
          ? history[movie.uuid].time === "full"
            ? true
            : "seeing"
          : false;
      movie.rating = rating;
      movie.type = "movie";
    }
    let recentSeries = await Serie.find()
      .where("seasons")
      .ne([])
      .sort({ createdAt: -1 });
    recentSeries = (
      await Promise.all(
        recentSeries.map(async (serie) => {
          const seasonsUUIDS = serie.seasons;
          const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
            .where("chapters")
            .ne([]);
          const chaptersUUIDS = seasons.reduce(
            (previous, current) => [...previous, ...current.chapters],
            []
          );
          const chaptersCount = await Chapter.count({
            uuid: { $in: chaptersUUIDS },
          })
            .where("hidden")
            .ne(true);
          return chaptersCount > 0 ? serie : null;
        })
      )
    )
      .filter((serie) => serie)
      .slice(0, 50);
    recentSeries = recentSeries.map((serie) => serie.toObject());
    for (const serie of recentSeries) {
      const seasonsUUIDS = serie.seasons;
      const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
        .where("chapters")
        .ne([]);
      const chaptersUUIDS = seasons.reduce(
        (previous, current) => [...previous, ...current.chapters],
        []
      );
      const chapters = await Chapter.find({ uuid: { $in: chaptersUUIDS } })
        .where("hidden")
        .ne(true);
      const viewed =
        history &&
        history[serie.uuid] &&
        seasonsUUIDS.every((seasonUUID) =>
          Object.keys(history[serie.uuid]).includes(seasonUUID)
        ) &&
        chaptersUUIDS.every((chapterUUID) =>
          Object.keys(history[serie.uuid])
            .reduce(
              (previous, current) => [
                ...previous,
                ...Object.keys(history[serie.uuid][current]),
              ],
              []
            )
            .includes(chapterUUID)
        )
          ? Object.keys(history[serie.uuid])
              .reduce(
                (previous, current) => [
                  ...previous,
                  ...Object.keys(history[serie.uuid][current]).reduce(
                    (previous, current2) => [
                      ...previous,
                      history[serie.uuid][current][current2].time,
                    ],
                    []
                  ),
                ],
                []
              )
              .every((time) => time === "full")
            ? true
            : "seeing"
          : false;
      const ratesUUIDS = serie.rates;
      const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
      const sumRates = rates.reduce(
        (previous, current) => previous + current.rate,
        0
      );
      const rating = rates.length > 0 ? sumRates / rates.length : 5;
      serie.views = chapters.reduce(
        (previous, current) => previous + current.views.length,
        0
      );
      (serie.viewed = viewed), (serie.rating = rating);
      serie.type = "serie";
    }
    const recent = recentMovies
      .concat(recentSeries)
      .sort(
        (firstEl, secondEl) =>
          Date.parse(secondEl.createdAt) - Date.parse(firstEl.createdAt)
      )
      .slice(0, 50);
    const formattedRecent = recent.map((recent) => ({
      uuid: recent.uuid,
      id: recent.id,
      title: recent.title,
      producer: recent.producer,
      views: recent.views,
      viewed: recent.viewed,
      rating: recent.rating,
      type: recent.type,
    }));
    res.json({
      success: true,
      recent: formattedRecent,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getRecentMovies = async (req, res) => {
  try {
    let history = null;
    if (
      req.headers.authorization &&
      req.headers.authorization !== "undefined" &&
      req.headers.authorization !== "null"
    ) {
      const user = jwt.verify(
        req.headers.authorization.replace("Bearer ", ""),
        process.env.SECRET_KEY
      ).uuid;
      history = (await User.findOne({ uuid: user })).history;
    }
    let recentMovies = await Movie.find()
      .where("hidden")
      .ne(true)
      .sort({ createdAt: -1 })
      .limit(50);
    recentMovies = recentMovies.map((movie) => movie.toObject());
    for (const movie of recentMovies) {
      const ratesUUIDS = movie.rates;
      const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
      const sumRates = rates.reduce(
        (previous, current) => previous + current.rate,
        0
      );
      const rating = rates.length > 0 ? sumRates / rates.length : 5;
      movie.views = movie.views.length;
      movie.viewed =
        history && history[movie.uuid]
          ? history[movie.uuid].time === "full"
            ? true
            : "seeing"
          : false;
      movie.rating = rating;
    }
    const formattedRecentMovies = recentMovies.map((recent) => ({
      uuid: recent.uuid,
      id: recent.id,
      title: recent.title,
      producer: recent.producer,
      views: recent.views,
      viewed: recent.viewed,
      rating: recent.rating,
    }));
    res.json({
      success: true,
      recentMovies: formattedRecentMovies,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getRecentSeries = async (req, res) => {
  try {
    let history = null;
    if (
      req.headers.authorization &&
      req.headers.authorization !== "undefined" &&
      req.headers.authorization !== "null"
    ) {
      const user = jwt.verify(
        req.headers.authorization.replace("Bearer ", ""),
        process.env.SECRET_KEY
      ).uuid;
      history = (await User.findOne({ uuid: user })).history;
    }
    let recentSeries = await Serie.find()
      .where("seasons")
      .ne([])
      .sort({ createdAt: -1 });
    recentSeries = (
      await Promise.all(
        recentSeries.map(async (serie) => {
          const seasonsUUIDS = serie.seasons;
          const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
            .where("chapters")
            .ne([]);
          const chaptersUUIDS = seasons.reduce(
            (previous, current) => [...previous, ...current.chapters],
            []
          );
          const chaptersCount = await Chapter.count({
            uuid: { $in: chaptersUUIDS },
          })
            .where("hidden")
            .ne(true);
          return chaptersCount > 0 ? serie : null;
        })
      )
    )
      .filter((serie) => serie)
      .slice(0, 50);
    recentSeries = recentSeries.map((serie) => serie.toObject());
    for (const serie of recentSeries) {
      const seasonsUUIDS = serie.seasons;
      const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
        .where("chapters")
        .ne([]);
      const chaptersUUIDS = seasons.reduce(
        (previous, current) => [...previous, ...current.chapters],
        []
      );
      const chapters = await Chapter.find({ uuid: { $in: chaptersUUIDS } })
        .where("hidden")
        .ne(true);
      const viewed =
        history &&
        history[serie.uuid] &&
        seasonsUUIDS.every((seasonUUID) =>
          Object.keys(history[serie.uuid]).includes(seasonUUID)
        ) &&
        chaptersUUIDS.every((chapterUUID) =>
          Object.keys(history[serie.uuid])
            .reduce(
              (previous, current) => [
                ...previous,
                ...Object.keys(history[serie.uuid][current]),
              ],
              []
            )
            .includes(chapterUUID)
        )
          ? Object.keys(history[serie.uuid])
              .reduce(
                (previous, current) => [
                  ...previous,
                  ...Object.keys(history[serie.uuid][current]).reduce(
                    (previous, current2) => [
                      ...previous,
                      history[serie.uuid][current][current2].time,
                    ],
                    []
                  ),
                ],
                []
              )
              .every((time) => time === "full")
            ? true
            : "seeing"
          : false;
      const ratesUUIDS = serie.rates;
      const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
      const sumRates = rates.reduce(
        (previous, current) => previous + current.rate,
        0
      );
      const rating = rates.length > 0 ? sumRates / rates.length : 5;
      serie.views = chapters.reduce(
        (previous, current) => previous + current.views.length,
        0
      );
      serie.viewed = viewed;
      serie.rating = rating;
    }
    const formattedRecentSeries = recentSeries.map((recent) => ({
      uuid: recent.uuid,
      id: recent.id,
      title: recent.title,
      producer: recent.producer,
      views: recent.views,
      viewed: recent.viewed,
      rating: recent.rating,
    }));
    res.json({
      success: true,
      recentSeries: formattedRecentSeries,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getRecommendeds = async (req, res) => {
  let { recommendedsSize } = req.body;
  if (!recommendedsSize) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  recommendedsSize = parseInt(recommendedsSize);
  const isRecommendedsSizeValid = !isNaN(recommendedsSize);
  if (!isRecommendedsSizeValid) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  try {
    let history = null;
    if (
      req.headers.authorization &&
      req.headers.authorization !== "undefined" &&
      req.headers.authorization !== "null"
    ) {
      const user = jwt.verify(
        req.headers.authorization.replace("Bearer ", ""),
        process.env.SECRET_KEY
      ).uuid;
      history = (await User.findOne({ uuid: user })).history;
    }
    let recommendedMovies = [];
    let recommendedSeries = [];
    if (!history) {
      recommendedMovies = await Promise.all(
        (
          await Movie.aggregate([
            {
              $match: { hidden: { $ne: true } },
            },
            {
              $sample: { size: 20 },
            },
          ])
        ).map(async (movie) => {
          const ratesUUIDS = movie.rates;
          const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
          const sumRates = rates.reduce(
            (previous, current) => previous + current.rate,
            0
          );
          const rating = rates.length > 0 ? sumRates / rates.length : 5;
          movie.views = movie.views.length;
          movie.viewed = false;
          movie.rating = rating;
          return movie;
        })
      );
      recommendedSeries = await Promise.all(
        (
          await Promise.all(
            (
              await Serie.find().where("seasons").ne([])
            ).map(async (serie) => {
              const seasonsUUIDS = serie.seasons;
              const seasons = await Season.find({
                uuid: { $in: seasonsUUIDS },
              })
                .where("chapters")
                .ne([]);
              const chaptersUUIDS = seasons.reduce(
                (previous, current) => [...previous, ...current.chapters],
                []
              );
              const chaptersCount = await Chapter.count({
                uuid: { $in: chaptersUUIDS },
              })
                .where("hidden")
                .ne(true);
              return chaptersCount > 0 ? serie : null;
            })
          )
        )
          .filter((serie) => serie)
          .sort(() => Math.random() - 0.5)
          .slice(0, 20)
          .map(async (serie) => {
            serie = serie.toObject();
            const seasonsUUIDS = serie.seasons;
            const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
              .where("seasons")
              .ne([]);
            const chaptersUUIDS = seasons.reduce(
              (previous, current) => [...previous, ...current.chapters],
              []
            );
            const chapters = await Chapter.find({
              uuid: { $in: chaptersUUIDS },
            })
              .where("hidden")
              .ne(true);
            const views = chapters.reduce(
              (previous, current) => previous + current.views.length,
              0
            );
            const ratesUUIDS = serie.rates;
            const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
            const sumRates = rates.reduce(
              (previous, current) => previous + current.rate,
              0
            );
            const rating = rates.length > 0 ? sumRates / rates.length : 5;
            serie.views = views;
            serie.viewed = false;
            serie.rating = rating;
            return serie;
          })
      );
    } else {
      const producers = [];
      let tags = [];
      for (const uuid of Object.keys(history)) {
        const movie = await Movie.findOne({ uuid: uuid });
        const serie = await Serie.findOne({ uuid: uuid });
        const media = movie || serie;
        if (media) {
          producers.push(media.producer);
          tags = [...tags, ...media.tags];
        }
      }
      recommendedMovies = await Promise.all(
        (
          await Movie.find({
            producer: { $in: producers },
            tags: { $in: tags },
          })
            .where("hidden")
            .ne(true)
        )
          .filter((movie) => !Object.keys(history).includes(movie.uuid))
          .sort(() => Math.random() - 0.5)
          .slice(0, 20)
          .map(async (movie) => {
            const ratesUUIDS = movie.rates;
            const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
            const sumRates = rates.reduce(
              (previous, current) => previous + current.rate,
              0
            );
            const rating = rates.length > 0 ? sumRates / rates.length : 5;
            movie.views = movie.views.length;
            movie.viewed =
              history && history[movie.uuid]
                ? history[movie.uuid].time === "full"
                  ? true
                  : "seeing"
                : false;
            movie.rating = rating;
            return movie;
          })
      );
      if (recommendedMovies.length < 20) {
        const moreRecommendedMovies = await Promise.all(
          (
            await Movie.find().where("hidden").ne(true)
          )
            .filter(
              (movie) =>
                !recommendedMovies.some(
                  (recommended) => recommended.uuid === movie.uuid
                )
            )
            .sort(() => Math.random() - 0.5)
            .slice(0, 20 - recommendedMovies.length)
            .map(async (movie) => {
              const ratesUUIDS = movie.rates;
              const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
              const sumRates = rates.reduce(
                (previous, current) => previous + current.rate,
                0
              );
              const rating = rates.length > 0 ? sumRates / rates.length : 5;
              movie.views = movie.views.length;
              movie.viewed =
                history && history[movie.uuid]
                  ? history[movie.uuid].time === "full"
                    ? true
                    : "seeing"
                  : false;
              movie.rating = rating;
              return movie;
            })
        );
        recommendedMovies = recommendedMovies.concat(moreRecommendedMovies);
      }
      recommendedSeries = await Promise.all(
        (
          await Promise.all(
            (
              await Serie.find({
                producer: { $in: producers },
                tags: { $in: tags },
              })
                .where("seasons")
                .ne([])
            ).map(async (serie) => {
              const seasonsUUIDS = serie.seasons;
              const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
                .where("chapters")
                .ne([]);
              const chaptersUUIDS = seasons.reduce(
                (previous, current) => [...previous, ...current.chapters],
                []
              );
              const chaptersCount = await Chapter.count({
                uuid: { $in: chaptersUUIDS },
              })
                .where("hidden")
                .ne(true);
              return chaptersCount > 0 ? serie : null;
            })
          )
        )
          .filter(
            (serie) => serie && !Object.keys(history).includes(serie.uuid)
          )
          .sort(() => Math.random() - 0.5)
          .slice(0, 20)
          .map(async (serie) => {
            serie.toObject();
            const seasonsUUIDS = serie.seasons;
            const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
              .where("seasons")
              .ne([]);
            const chaptersUUIDS = seasons.reduce(
              (previous, current) => [...previous, ...current.chapters],
              []
            );
            const chapters = await Chapter.find({
              uuid: { $in: chaptersUUIDS },
            })
              .where("hidden")
              .ne(true);
            const viewed =
              history &&
              history[serie.uuid] &&
              seasonsUUIDS.every((seasonUUID) =>
                Object.keys(history[serie.uuid]).includes(seasonUUID)
              ) &&
              chaptersUUIDS.every((chapterUUID) =>
                Object.keys(history[serie.uuid])
                  .reduce(
                    (previous, current) => [
                      ...previous,
                      ...Object.keys(history[serie.uuid][current]),
                    ],
                    []
                  )
                  .includes(chapterUUID)
              )
                ? Object.keys(history[serie.uuid])
                    .reduce(
                      (previous, current) => [
                        ...previous,
                        ...Object.keys(history[serie.uuid][current]).reduce(
                          (previous, current2) => [
                            ...previous,
                            history[serie.uuid][current][current2].time,
                          ],
                          []
                        ),
                      ],
                      []
                    )
                    .every((time) => time === "full")
                  ? true
                  : "seeing"
                : false;
            const ratesUUIDS = serie.rates;
            const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
            const sumRates = rates.reduce(
              (previous, current) => previous + current.rate,
              0
            );
            const rating = rates.length > 0 ? sumRates / rates.length : 5;
            const views = chapters.reduce(
              (previous, current) => previous + current.views.length,
              0
            );
            serie.views = views;
            serie.viewed = viewed;
            serie.rating = rating;
            return serie;
          })
      );
      if (recommendedSeries.length < 20) {
        const moreRecommendedSeries = await Promise.all(
          (
            await Promise.all(
              (
                await Serie.find().where("seasons").ne([])
              ).map(async (serie) => {
                const seasonsUUIDS = serie.seasons;
                const seasons = await Season.find({
                  uuid: { $in: seasonsUUIDS },
                })
                  .where("chapters")
                  .ne([]);
                const chaptersUUIDS = seasons.reduce(
                  (previous, current) => [...previous, ...current.chapters],
                  []
                );
                const chaptersCount = await Chapter.count({
                  uuid: { $in: chaptersUUIDS },
                })
                  .where("hidden")
                  .ne(true);
                return chaptersCount > 0 ? serie : null;
              })
            )
          )
            .filter(
              (serie) =>
                serie &&
                !recommendedMovies.some(
                  (recommended) => recommended.uuid === serie.uuid
                )
            )
            .sort(() => Math.random() - 0.5)
            .slice(0, 20 - recommendedSeries.length)
            .map(async (serie) => {
              serie.toObject();
              const seasonsUUIDS = serie.seasons;
              const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
                .where("seasons")
                .ne([]);
              const chaptersUUIDS = seasons.reduce(
                (previous, current) => [...previous, ...current.chapters],
                []
              );
              const chapters = await Chapter.find({
                uuid: { $in: chaptersUUIDS },
              })
                .where("hidden")
                .ne(true);
              const viewed =
                history &&
                history[serie.uuid] &&
                seasonsUUIDS.every((seasonUUID) =>
                  Object.keys(history[serie.uuid]).includes(seasonUUID)
                ) &&
                chaptersUUIDS.every((chapterUUID) =>
                  Object.keys(history[serie.uuid])
                    .reduce(
                      (previous, current) => [
                        ...previous,
                        ...Object.keys(history[serie.uuid][current]),
                      ],
                      []
                    )
                    .includes(chapterUUID)
                )
                  ? Object.keys(history[serie.uuid])
                      .reduce(
                        (previous, current) => [
                          ...previous,
                          ...Object.keys(history[serie.uuid][current]).reduce(
                            (previous, current2) => [
                              ...previous,
                              history[serie.uuid][current][current2].time,
                            ],
                            []
                          ),
                        ],
                        []
                      )
                      .every((time) => time === "full")
                    ? true
                    : "seeing"
                  : false;
              const ratesUUIDS = serie.rates;
              const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
              const sumRates = rates.reduce(
                (previous, current) => previous + current.rate,
                0
              );
              const rating = rates.length > 0 ? sumRates / rates.length : 5;
              const views = chapters.reduce(
                (previous, current) => previous + current.views.length,
                0
              );
              serie.views = views;
              serie.viewed = viewed;
              serie.rating = rating;
              return serie;
            })
        );
        recommendedSeries = recommendedSeries.concat(moreRecommendedSeries);
      }
    }
    recommendedMovies.forEach((movie) => (movie.type = "movie"));
    recommendedSeries.forEach((serie) => (serie.type = "serie"));
    const recommendeds = [...recommendedMovies, ...recommendedSeries]
      .sort(() => Math.random() - 0.5)
      .slice(0, 20);
    const formattedRecommendeds = recommendeds.map((recommended) => ({
      uuid: recommended.uuid,
      id: recommended.id,
      title: recommended.title,
      producer: recommended.producer,
      views: recommended.views,
      viewed: recommended.viewed,
      rating: recommended.rating,
      type: recommended.type,
    }));
    const availabeMovies = await Movie.count().where("hidden").ne(true);
    let availabeSeries = await Serie.find().where("seasons").ne([]);
    availabeSeries = await availabeSeries.reduce(async (previous, current) => {
      previous = await previous;
      const seasonsUUIDS = current.seasons;
      const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
        .where("chapters")
        .ne([]);
      const chaptersUUIDS = seasons.reduce(
        (previous, current) => [...previous, ...current.chapters],
        []
      );
      const chaptersCount = await Chapter.count({
        uuid: { $in: chaptersUUIDS },
      })
        .where("hidden")
        .ne(true);
      return previous + (chaptersCount > 0 ? 1 : 0);
    }, 0);
    const noMoreRecommendeds =
      recommendedsSize + formattedRecommendeds.length >=
      availabeMovies + availabeSeries - 1;
    res.json({
      success: true,
      recommendeds: formattedRecommendeds,
      noMoreRecommendeds: noMoreRecommendeds,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getRecommendedMovies = async (req, res) => {
  try {
    let history = null;
    if (
      req.headers.authorization &&
      req.headers.authorization !== "undefined" &&
      req.headers.authorization !== "null"
    ) {
      const user = jwt.verify(
        req.headers.authorization.replace("Bearer ", ""),
        process.env.SECRET_KEY
      ).uuid;
      history = (await User.findOne({ uuid: user })).history;
    }
    let recommendedMovies = [];
    if (!history) {
      recommendedMovies = await Promise.all(
        (
          await Movie.aggregate([
            {
              $match: { hidden: { $ne: true } },
            },
            {
              $sample: { size: 20 },
            },
          ])
        ).map(async (movie) => {
          const ratesUUIDS = movie.rates;
          const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
          const sumRates = rates.reduce(
            (previous, current) => previous + current.rate,
            0
          );
          const rating = rates.length > 0 ? sumRates / rates.length : 5;
          movie.views = movie.views.length;
          movie.viewed = false;
          movie.rating = rating;
          return movie;
        })
      );
    } else {
      const producers = [];
      let tags = [];
      for (const uuid of Object.keys(history)) {
        const movie = await Movie.findOne({ uuid: uuid });
        if (movie) {
          producers.push(movie.producer);
          tags = [...tags, ...movie.tags];
        }
      }
      recommendedMovies = await Promise.all(
        (
          await Movie.find({
            producer: { $in: producers },
            tags: { $in: tags },
          })
            .where("hidden")
            .ne(true)
        )
          .filter((movie) => !Object.keys(history).includes(movie.uuid))
          .sort(() => Math.random() - 0.5)
          .slice(0, 20)
          .map(async (movie) => {
            const ratesUUIDS = movie.rates;
            const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
            const sumRates = rates.reduce(
              (previous, current) => previous + current.rate,
              0
            );
            const rating = rates.length > 0 ? sumRates / rates.length : 5;
            movie.views = movie.views.length;
            movie.viewed =
              history && history[movie.uuid]
                ? history[movie.uuid].time === "full"
                  ? true
                  : "seeing"
                : false;
            movie.rating = rating;
            return movie;
          })
      );
      if (recommendedMovies.length < 20) {
        const moreRecommendedMovies = await Promise.all(
          (
            await Movie.find().where("hidden").ne(true)
          )
            .filter(
              (movie) =>
                !recommendedMovies.some(
                  (recommended) => recommended.uuid === movie.uuid
                )
            )
            .sort(() => Math.random() - 0.5)
            .slice(0, 20 - recommendedMovies.length)
            .map(async (movie) => {
              const ratesUUIDS = movie.rates;
              const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
              const sumRates = rates.reduce(
                (previous, current) => previous + current.rate,
                0
              );
              const rating = rates.length > 0 ? sumRates / rates.length : 5;
              movie.views = movie.views.length;
              movie.viewed =
                history && history[movie.uuid]
                  ? history[movie.uuid].time === "full"
                    ? true
                    : "seeing"
                  : false;
              movie.rating = rating;
              return movie;
            })
        );
        recommendedMovies = recommendedMovies.concat(moreRecommendedMovies);
      }
    }
    const formattedRecommendedMovies = recommendedMovies.map((recommended) => ({
      uuid: recommended.uuid,
      id: recommended.id,
      title: recommended.title,
      producer: recommended.producer,
      views: recommended.views,
      viewed: recommended.viewed,
      rating: recommended.rating,
    }));
    res.json({
      success: true,
      recommendedMovies: formattedRecommendedMovies,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getRecommendedSeries = async (req, res) => {
  try {
    let history = null;
    if (
      req.headers.authorization &&
      req.headers.authorization !== "undefined" &&
      req.headers.authorization !== "null"
    ) {
      const user = jwt.verify(
        req.headers.authorization.replace("Bearer ", ""),
        process.env.SECRET_KEY
      ).uuid;
      history = (await User.findOne({ uuid: user })).history;
    }
    let recommendedSeries = [];
    if (!history) {
      recommendedSeries = await Promise.all(
        (
          await Promise.all(
            (
              await Serie.find().where("seasons").ne([])
            ).map(async (serie) => {
              const seasonsUUIDS = serie.seasons;
              const seasons = await Season.find({
                uuid: { $in: seasonsUUIDS },
              })
                .where("chapters")
                .ne([]);
              const chaptersUUIDS = seasons.reduce(
                (previous, current) => [...previous, ...current.chapters],
                []
              );
              const chaptersCount = await Chapter.count({
                uuid: { $in: chaptersUUIDS },
              })
                .where("hidden")
                .ne(true);
              return chaptersCount > 0 ? serie : null;
            })
          )
        )
          .filter((serie) => serie)
          .sort(() => Math.random() - 0.5)
          .slice(0, 20)
          .map(async (serie) => {
            serie = serie.toObject();
            const seasonsUUIDS = serie.seasons;
            const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
              .where("seasons")
              .ne([]);
            const chaptersUUIDS = seasons.reduce(
              (previous, current) => [...previous, ...current.chapters],
              []
            );
            const chapters = await Chapter.find({
              uuid: { $in: chaptersUUIDS },
            })
              .where("hidden")
              .ne(true);
            const views = chapters.reduce(
              (previous, current) => previous + current.views.length,
              0
            );
            const ratesUUIDS = serie.rates;
            const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
            const sumRates = rates.reduce(
              (previous, current) => previous + current.rate,
              0
            );
            const rating = rates.length > 0 ? sumRates / rates.length : 5;
            serie.views = views;
            serie.viewed = false;
            serie.rating = rating;
            return serie;
          })
      );
    } else {
      const producers = [];
      let tags = [];
      for (const uuid of Object.keys(history)) {
        const serie = await Serie.findOne({ uuid: uuid });
        if (serie) {
          producers.push(serie.producer);
          tags = [...tags, ...serie.tags];
        }
      }
      recommendedSeries = await Promise.all(
        (
          await Promise.all(
            (
              await Serie.find({
                producer: { $in: producers },
                tags: { $in: tags },
              })
                .where("seasons")
                .ne([])
            ).map(async (serie) => {
              const seasonsUUIDS = serie.seasons;
              const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
                .where("chapters")
                .ne([]);
              const chaptersUUIDS = seasons.reduce(
                (previous, current) => [...previous, ...current.chapters],
                []
              );
              const chaptersCount = await Chapter.count({
                uuid: { $in: chaptersUUIDS },
              })
                .where("hidden")
                .ne(true);
              return chaptersCount > 0 ? serie : null;
            })
          )
        )
          .filter(
            (serie) => serie && !Object.keys(history).includes(serie.uuid)
          )
          .sort(() => Math.random() - 0.5)
          .slice(0, 20)
          .map(async (serie) => {
            serie.toObject();
            const seasonsUUIDS = serie.seasons;
            const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
              .where("seasons")
              .ne([]);
            const chaptersUUIDS = seasons.reduce(
              (previous, current) => [...previous, ...current.chapters],
              []
            );
            const chapters = await Chapter.find({
              uuid: { $in: chaptersUUIDS },
            })
              .where("hidden")
              .ne(true);
            const viewed =
              history &&
              history[serie.uuid] &&
              seasonsUUIDS.every((seasonUUID) =>
                Object.keys(history[serie.uuid]).includes(seasonUUID)
              ) &&
              chaptersUUIDS.every((chapterUUID) =>
                Object.keys(history[serie.uuid])
                  .reduce(
                    (previous, current) => [
                      ...previous,
                      ...Object.keys(history[serie.uuid][current]),
                    ],
                    []
                  )
                  .includes(chapterUUID)
              )
                ? Object.keys(history[serie.uuid])
                    .reduce(
                      (previous, current) => [
                        ...previous,
                        ...Object.keys(history[serie.uuid][current]).reduce(
                          (previous, current2) => [
                            ...previous,
                            history[serie.uuid][current][current2].time,
                          ],
                          []
                        ),
                      ],
                      []
                    )
                    .every((time) => time === "full")
                  ? true
                  : "seeing"
                : false;
            const ratesUUIDS = serie.rates;
            const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
            const sumRates = rates.reduce(
              (previous, current) => previous + current.rate,
              0
            );
            const rating = rates.length > 0 ? sumRates / rates.length : 5;
            const views = chapters.reduce(
              (previous, current) => previous + current.views.length,
              0
            );
            serie.views = views;
            serie.viewed = viewed;
            serie.rating = rating;
            return serie;
          })
      );
      if (recommendedSeries.length < 20) {
        const moreRecommendedSeries = await Promise.all(
          (
            await Promise.all(
              (
                await Serie.find().where("seasons").ne([])
              ).map(async (serie) => {
                const seasonsUUIDS = serie.seasons;
                const seasons = await Season.find({
                  uuid: { $in: seasonsUUIDS },
                })
                  .where("chapters")
                  .ne([]);
                const chaptersUUIDS = seasons.reduce(
                  (previous, current) => [...previous, ...current.chapters],
                  []
                );
                const chaptersCount = await Chapter.count({
                  uuid: { $in: chaptersUUIDS },
                })
                  .where("hidden")
                  .ne(true);
                return chaptersCount > 0 ? serie : null;
              })
            )
          )
            .filter(
              (serie) =>
                serie &&
                !recommendedSeries.some(
                  (recommended) => recommended.uuid === serie.uuid
                )
            )
            .sort(() => Math.random() - 0.5)
            .slice(0, 20 - recommendedSeries.length)
            .map(async (serie) => {
              serie.toObject();
              const seasonsUUIDS = serie.seasons;
              const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
                .where("seasons")
                .ne([]);
              const chaptersUUIDS = seasons.reduce(
                (previous, current) => [...previous, ...current.chapters],
                []
              );
              const chapters = await Chapter.find({
                uuid: { $in: chaptersUUIDS },
              })
                .where("hidden")
                .ne(true);
              const viewed =
                history &&
                history[serie.uuid] &&
                seasonsUUIDS.every((seasonUUID) =>
                  Object.keys(history[serie.uuid]).includes(seasonUUID)
                ) &&
                chaptersUUIDS.every((chapterUUID) =>
                  Object.keys(history[serie.uuid])
                    .reduce(
                      (previous, current) => [
                        ...previous,
                        ...Object.keys(history[serie.uuid][current]),
                      ],
                      []
                    )
                    .includes(chapterUUID)
                )
                  ? Object.keys(history[serie.uuid])
                      .reduce(
                        (previous, current) => [
                          ...previous,
                          ...Object.keys(history[serie.uuid][current]).reduce(
                            (previous, current2) => [
                              ...previous,
                              history[serie.uuid][current][current2].time,
                            ],
                            []
                          ),
                        ],
                        []
                      )
                      .every((time) => time === "full")
                    ? true
                    : "seeing"
                  : false;
              const ratesUUIDS = serie.rates;
              const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
              const sumRates = rates.reduce(
                (previous, current) => previous + current.rate,
                0
              );
              const rating = rates.length > 0 ? sumRates / rates.length : 5;
              const views = chapters.reduce(
                (previous, current) => previous + current.views.length,
                0
              );
              serie.views = views;
              serie.viewed = viewed;
              serie.rating = rating;
              return serie;
            })
        );
        recommendedSeries = recommendedSeries.concat(moreRecommendedSeries);
      }
    }
    const formattedRecommendedSeries = recommendedSeries.map((recommended) => ({
      uuid: recommended.uuid,
      id: recommended.id,
      title: recommended.title,
      producer: recommended.producer,
      views: recommended.views,
      viewed: recommended.viewed,
      rating: recommended.rating,
    }));
    res.json({
      success: true,
      recommendedSeries: formattedRecommendedSeries,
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
    const ratesUUIDS = movie.rates;
    const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
    const sumRates = rates.reduce(
      (previous, current) => previous + current.rate,
      0
    );
    const rating = rates.length > 0 ? sumRates / rates.length : 5;
    let history = null;
    if (
      req.headers.authorization &&
      req.headers.authorization !== "undefined" &&
      req.headers.authorization !== "null"
    ) {
      const user = jwt.verify(
        req.headers.authorization.replace("Bearer ", ""),
        process.env.SECRET_KEY
      ).uuid;
      history = (await User.findOne({ uuid: user })).history;
    }
    const historyTime =
      history && history[uuid] && history[uuid].time !== "full"
        ? history[uuid].time
        : 0;
    const formattedMovie = {
      title: movie.title,
      producer: movie.producer,
      description: movie.description,
      views: movie.views.length,
      rating: rating,
      historyTime: historyTime,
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
  const { uuid, mode, requestedMedia } = req.body;
  if (!uuid || !mode) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  const isModeValid = mode === 1 || mode === 2 || mode === 3;
  if (!isModeValid) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  if (mode === 2 || mode === 3) {
    if (!requestedMedia) {
      res.json({
        error: true,
        message: "Insufficient information",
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
    const seasonsUUIDS = serie.seasons;
    const seasons = (
      await Promise.all(
        (
          await Season.find({ uuid: { $in: seasonsUUIDS } })
            .where("chapters")
            .ne([])
        ).map(async (season) => {
          const chaptersUUIDS = season.chapters;
          const chaptersCount = await Chapter.count({
            uuid: { $in: chaptersUUIDS },
          })
            .where("hidden")
            .ne(true);
          return chaptersCount > 0 ? season : null;
        })
      )
    ).filter((season) => season);
    if (mode === 2 && !seasonsUUIDS.includes(requestedMedia)) {
      res.json({
        error: true,
        message: "Season not found",
      });
      return;
    }
    if (
      mode === 3 &&
      !seasons.some((season) => season.chapters.includes(requestedMedia))
    ) {
      res.json({
        error: true,
        message: "Chapter not found",
      });
      return;
    }
    let history = null;
    if (
      req.headers.authorization &&
      req.headers.authorization !== "undefined" &&
      req.headers.authorization !== "null"
    ) {
      const user = jwt.verify(
        req.headers.authorization.replace("Bearer ", ""),
        process.env.SECRET_KEY
      ).uuid;
      history = (await User.findOne({ uuid: user })).history;
    }
    const formattedSeasons = await Promise.all(
      seasons.map(async (season) => {
        const chaptersUUIDS = season.chapters;
        const chapters = await Chapter.find({ uuid: { $in: chaptersUUIDS } })
          .where("hidden")
          .ne(true);
        const formattedChapters = chapters.map((chapter) => ({
          uuid: chapter.uuid,
          id: chapter.id,
          title: chapter.title,
          description: chapter.description,
          views: chapter.views.length,
          historyTime:
            history &&
            history[uuid] &&
            history[uuid][chapter.parent] &&
            history[uuid][chapter.parent][chapter.uuid] &&
            history[uuid][chapter.parent][chapter.uuid].time !== "full"
              ? history[uuid][chapter.parent][chapter.uuid].time
              : 0,
          duration:
            history &&
            history[uuid] &&
            history[uuid][chapter.parent] &&
            history[uuid][chapter.parent][chapter.uuid]
              ? history[uuid][chapter.parent][chapter.uuid].duration
              : 0,
        }));
        return {
          uuid: season.uuid,
          title: season.title,
          chapters: formattedChapters,
        };
      })
    );
    const ratesUUIDS = serie.rates;
    const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
    const sumRates = rates.reduce(
      (previous, current) => previous + current.rate,
      0
    );
    const rating = rates.length > 0 ? sumRates / rates.length : 5;
    let nextSeason = seasons[0].uuid;
    let nextChapter = seasons[0].chapters[0];
    if (mode === 3) {
      nextSeason = seasons.find((season) =>
        season.chapters.includes(requestedMedia)
      ).uuid;
      nextChapter = requestedMedia;
    } else {
      if (mode === 2) {
        const foundedRequestedSeason = seasons.find(
          (season) => season.uuid === requestedMedia
        );
        nextSeason = requestedMedia;
        nextChapter = foundedRequestedSeason.chapters[0];
      }
      if (history && history[uuid]) {
        if (mode === 1) {
          const possibleNextSeasons = Object.keys(history[uuid])
            .filter(
              (historySeason) =>
                Object.keys(history[uuid][historySeason]).some(
                  (historyChapter) =>
                    history[uuid][historySeason][historyChapter].time !== "full"
                ) ||
                seasons
                  .find((season) => season.uuid === historySeason)
                  .chapters.some(
                    (chapter) =>
                      !Object.keys(history[uuid][historySeason]).includes(
                        chapter
                      )
                  )
            )
            .sort(
              (firstEl, secondEl) =>
                seasons.findIndex((season) => season.uuid === firstEl) -
                seasons.findIndex((season) => season.uuid === secondEl)
            );
          if (possibleNextSeasons.length > 0) {
            nextSeason = possibleNextSeasons[0];
            const foundedNextSeason = seasons.find(
              (season) => season.uuid === nextSeason
            );
            const historyChapters = Object.keys(history[uuid][nextSeason]);
            const allHistoryChaptersViewed = historyChapters.every(
              (historyChapter) =>
                history[uuid][nextSeason][historyChapter].time === "full"
            );
            const chapters = foundedNextSeason.chapters;
            if (!allHistoryChaptersViewed) {
              const filteredHistoryChapters = historyChapters.filter(
                (historyChapter) =>
                  history[uuid][nextSeason][historyChapter].time !== "full"
              );
              nextChapter = filteredHistoryChapters.sort(
                (firstEl, secondEl) =>
                  chapters.indexOf(firstEl) - chapters.indexOf(secondEl)
              )[0];
            } else {
              nextChapter =
                chapters[
                  chapters.indexOf(
                    historyChapters.sort(
                      (firstEl, secondEl) =>
                        chapters.indexOf(secondEl) - chapters.indexOf(firstEl)
                    )[0]
                  ) + 1
                ];
            }
          } else {
            const nextSeasonIndex =
              Object.keys(history[uuid]).sort(
                (firstEl, secondEl) =>
                  seasons.findIndex((season) => season.uuid === firstEl) -
                  seasons.findIndex((season) => season.uuid === secondEl)
              )[0] + 1;
            if (nextSeasonIndex < seasons.length) {
              nextSeason = seasons[nextSeasonIndex].uuid;
              nextChapter = seasons[nextSeasonIndex].chapters[0];
            }
          }
        }
        if (mode === 2) {
          if (history[uuid][requestedMedia]) {
            const foundedRequestedSeason = seasons.find(
              (season) => season.uuid === requestedMedia
            );
            const chapters = foundedRequestedSeason.chapters;
            const historyChapters = Object.keys(history[uuid][requestedMedia]);
            const allHistoryChaptersViewed = historyChapters.every(
              (historyChapter) =>
                history[uuid][requestedMedia][historyChapter].time === "full"
            );
            if (
              !allHistoryChaptersViewed ||
              chapters.some((chapter) => !historyChapters.includes(chapter))
            ) {
              if (!allHistoryChaptersViewed) {
                const filteredHistoryChapters = historyChapters.filter(
                  (historyChapter) =>
                    history[uuid][requestedMedia][historyChapter].time !==
                    "full"
                );
                nextChapter = filteredHistoryChapters.sort(
                  (firstEl, secondEl) =>
                    chapters.indexOf(firstEl) - chapters.indexOf(secondEl)
                )[0];
              } else {
                nextChapter =
                  chapters[
                    chapters.indexOf(
                      historyChapters.sort(
                        (firstEl, secondEl) =>
                          chapters.indexOf(secondEl) - chapters.indexOf(firstEl)
                      )[0]
                    ) + 1
                  ];
              }
            }
          }
        }
      }
    }
    const formattedSerie = {
      title: serie.title,
      producer: serie.producer,
      description: serie.description,
      rating: rating,
      seasons: formattedSeasons,
    };
    res.json({
      success: true,
      serie: formattedSerie,
      nextChapter: {
        season: nextSeason,
        chapter: nextChapter,
      },
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getMovieComments = async (req, res) => {
  const { uuid, page } = req.body;
  if (!uuid || isNaN(page)) {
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
    const commentsUUIDS = movie.comments;
    const skipResults = page * 20 - 20;
    const comments = await Comment.find({ uuid: { $in: commentsUUIDS } })
      .skip(skipResults)
      .sort({ createdAt: -1 })
      .limit(20);
    let user;
    if (
      req.headers.authorization &&
      req.headers.authorization !== "undefined" &&
      req.headers.authorization !== "null"
    ) {
      user = jwt.verify(
        req.headers.authorization.replace("Bearer ", ""),
        process.env.SECRET_KEY
      ).uuid;
    }
    const formattedComments = await Promise.all(
      comments.map(async (comment) => {
        const commentUser = await User.findOne({ uuid: comment.user });
        const liked = comment.likes.includes(user);
        const disliked = comment.dislikes.includes(user);
        return {
          uuid: comment.uuid,
          user: {
            uuid: commentUser.uuid,
            username: commentUser.username,
            roles: commentUser.roles,
          },
          comment: comment.comment,
          likes: comment.likes.length,
          dislikes: comment.dislikes.length,
          liked: liked,
          disliked: disliked,
          self: commentUser.uuid === user,
          createdAt: comment.createdAt,
        };
      })
    );
    res.json({
      success: true,
      comments: formattedComments,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getChapterComments = async (req, res) => {
  const { uuid, seasonUUID, serieUUID, page } = req.body;
  if (!uuid || !seasonUUID || !serieUUID || isNaN(page)) {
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
      res.josn({
        error: true,
        message: "Season not found",
      });
      return;
    }
    const chapter = await Chapter.findOne({ uuid: uuid, parent: seasonUUID })
      .where("hidden")
      .ne(true);
    if (!chapter) {
      res.json({
        error: true,
        message: "Chapter not found",
      });
      return;
    }
    const commentsUUIDS = chapter.comments;
    const skipResults = page * 20 - 20;
    const comments = await Comment.find({ uuid: { $in: commentsUUIDS } })
      .skip(skipResults)
      .sort({ createdAt: -1 })
      .limit(20);
    let user;
    if (
      req.headers.authorization &&
      req.headers.authorization !== "undefined" &&
      req.headers.authorization !== "null"
    ) {
      user = jwt.verify(
        req.headers.authorization.replace("Bearer ", ""),
        process.env.SECRET_KEY
      ).uuid;
    }
    const formattedComments = await Promise.all(
      comments.map(async (comment) => {
        const commentUser = await User.findOne({ uuid: comment.user });
        const liked = comment.likes.includes(user);
        const disliked = comment.dislikes.includes(user);
        return {
          uuid: comment.uuid,
          user: {
            uuid: commentUser.uuid,
            username: commentUser.username,
            roles: commentUser.roles,
          },
          comment: comment.comment,
          likes: comment.likes.length,
          dislikes: comment.dislikes.length,
          liked: liked,
          disliked: disliked,
          self: commentUser.uuid === user,
          createdAt: comment.createdAt,
        };
      })
    );
    res.json({
      success: true,
      comments: formattedComments,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getMovieCommentReplies = async (req, res) => {
  const { uuid, comment: commentUUID, page, repliesCount } = req.body;
  if (!uuid || !commentUUID || isNaN(page) || isNaN(repliesCount)) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const movieExists = await Movie.findOne({
      uuid: uuid,
      comments: commentUUID,
    })
      .where("hidden")
      .ne(true);
    if (!movieExists) {
      res.json({
        error: true,
        message: "Movie not found",
      });
      return;
    }
    const comment = await Comment.findOne({ uuid: commentUUID });
    if (!comment) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    const repliesUUIDS = comment.replies;
    const skipResults = page * 10 - 10;
    const replies = await Reply.find({ uuid: { $in: repliesUUIDS } })
      .skip(skipResults)
      .sort({ createdAt: -1 })
      .limit(10);
    let user;
    if (
      req.headers.authorization &&
      req.headers.authorization !== "undefined" &&
      req.headers.authorization !== "null"
    ) {
      user = jwt.verify(
        req.headers.authorization.replace("Bearer ", ""),
        process.env.SECRET_KEY
      ).uuid;
    }
    const formattedReplies = await Promise.all(
      replies.map(async (reply) => {
        const replyUser = await User.findOne({ uuid: reply.user });
        const toUser = await User.findOne({ uuid: reply.to });
        const liked = reply.likes.includes(user);
        const disliked = reply.dislikes.includes(user);
        return {
          uuid: reply.uuid,
          user: {
            uuid: replyUser.uuid,
            username: replyUser.username,
            roles: replyUser.roles,
          },
          to: {
            uuid: toUser ? toUser.uuid : uuidV4(),
            username: toUser ? toUser.username : "Usuario eliminado",
          },
          reply: reply.reply,
          likes: reply.likes.length,
          dislikes: reply.dislikes.length,
          liked: liked,
          disliked: disliked,
          self: replyUser.uuid === user,
          createdAt: reply.createdAt,
        };
      })
    );
    const isMoreReplies = repliesCount + replies.length < repliesUUIDS.length;
    res.json({
      success: true,
      replies: formattedReplies,
      isMoreReplies: isMoreReplies,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getChapterCommentReplies = async (req, res) => {
  const {
    uuid,
    serieUUID,
    comment: commentUUID,
    page,
    repliesCount,
  } = req.body;
  if (
    !uuid ||
    !serieUUID ||
    !commentUUID ||
    isNaN(page) ||
    isNaN(repliesCount)
  ) {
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
    const seasonsUUIDS = serie ? serie.seasons : [];
    const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
      .where("chapters")
      .ne([]);
    const chaptersUUIDS = seasons.reduce(
      (previous, current) => [...previous, ...current.chapters],
      []
    );
    const chapters = await Chapter.find({ uuid: { $in: chaptersUUIDS } })
      .where("hidden")
      .ne(true);
    if (!serie || chapters.length !== 0) {
      res.json({
        error: true,
        message: "Serie not found",
      });
      return;
    }
    const chapterExists = await Chapter.findOne({
      uuid: uuid,
      comments: commentUUID,
    })
      .where("hidden")
      .ne(true);
    if (!chapterExists) {
      res.json({
        error: true,
        message: "Chapter not found",
      });
      return;
    }
    const comment = await Comment.findOne({ uuid: commentUUID });
    if (!comment) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    const repliesUUIDS = comment.replies;
    const skipResults = page * 10 - 10;
    const replies = await Reply.find({ uuid: { $in: repliesUUIDS } })
      .skip(skipResults)
      .sort({ createdAt: -1 })
      .limit(10);
    let user;
    if (
      req.headers.authorization &&
      req.headers.authorization !== "undefined" &&
      req.headers.authorization !== "null"
    ) {
      user = jwt.verify(
        req.headers.authorization.replace("Bearer ", ""),
        process.env.SECRET_KEY
      ).uuid;
    }
    const formattedReplies = await Promise.all(
      replies.map(async (reply) => {
        const replyUser = await User.findOne({ uuid: reply.user });
        const toUser = await User.findOne({ uuid: reply.to });
        const liked = reply.likes.includes(user);
        const disliked = reply.dislikes.includes(user);
        return {
          uuid: reply.uuid,
          user: {
            uuid: replyUser.uuid,
            username: replyUser.username,
            roles: replyUser.roles,
          },
          to: {
            uuid: toUser ? toUser.uuid : uuidV4(),
            username: toUser ? toUser.username : "Usuario eliminado",
          },
          reply: reply.reply,
          likes: reply.likes.length,
          dislikes: reply.dislikes.length,
          liked: liked,
          disliked: disliked,
          self: replyUser.uuid === user,
          createdAt: reply.createdAt,
        };
      })
    );
    const isMoreReplies = repliesCount + replies.length < repliesUUIDS.length;
    res.json({
      success: true,
      replies: formattedReplies,
      isMoreReplies: isMoreReplies,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const logMovieView = async (req, res) => {
  const { uuid } = req.body;
  const user = req.user;
  const ip = req.headers["x-real-ip"];
  const userAgent = req.headers["user-agent"];
  if (!uuid || !ip || !userAgent) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const movieExists = await Movie.findOne({ uuid: uuid })
      .where("hidden")
      .ne(true);
    if (!movieExists) {
      res.json({
        error: true,
        message: "Movie not found",
      });
      return;
    }
    const viewUUID = uuidV4();
    await new View({
      uuid: viewUUID,
      parent: uuid,
      ip: ip,
      ...(user && { user: user }),
      userAgent: userAgent,
    }).save();
    await Movie.updateOne({ uuid: uuid }, { $push: { views: viewUUID } });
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

export const logChapterView = async (req, res) => {
  const { uuid, seasonUUID, serieUUID } = req.body;
  const user = req.user;
  const ip = req.headers["x-real-ip"];
  const userAgent = req.headers["user-agent"];
  if (!uuid || !seasonUUID || !serieUUID || !ip || !userAgent) {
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
    const chapter = await Chapter.findOne({ uuid: uuid, parent: seasonUUID })
      .where("hidden")
      .ne(true);
    if (!chapter) {
      res.json({
        error: true,
        message: "Chapter not found",
      });
      return;
    }
    const viewUUID = uuidV4();
    await new View({
      uuid: viewUUID,
      parent: uuid,
      ip: ip,
      ...(user && { user: user }),
      userAgent: userAgent,
    }).save();
    await Chapter.updateOne({ uuid: uuid }, { $push: { views: viewUUID } });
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

export const sendMovieRating = async (req, res) => {
  const { uuid, rate } = req.body;
  if (!uuid || !rate) {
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
    const user = req.user.uuid;
    const foundedRate = await Rate.findOne({ parent: uuid, user: user });
    if (foundedRate) {
      await Rate.deleteOne({ parent: uuid, user: user });
      await Movie.updateOne(
        { uuid: uuid },
        { $pull: { rates: foundedRate.uuid } }
      );
    }
    const rateUUID = uuidV4();
    await new Rate({
      uuid: rateUUID,
      parent: uuid,
      user: user,
      rate: rate,
    }).save();
    await Movie.updateOne({ uuid: uuid }, { $push: { rates: rateUUID } });
    const ratesUUIDS = movie.rates;
    const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
    const sumRates = rates.reduce(
      (previous, current) =>
        current.user !== user ? previous + current.rate : 0,
      0
    );
    const rating = (sumRates + rate) / rates.length + 1;
    res.json({
      success: true,
      rating: rating,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const sendSerieRating = async (req, res) => {
  const { uuid, rate } = req.body;
  if (!uuid || !rate) {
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
    const user = req.user.uuid;
    const foundedRate = await Rate.findOne({ parent: uuid, user: user });
    if (foundedRate) {
      await Rate.deleteOne({ parent: uuid, user: user });
      await Serie.updateOne(
        { uuid: uuid },
        { $pull: { rates: foundedRate.uuid } }
      );
    }
    const rateUUID = uuidV4();
    await new Rate({
      uuid: rateUUID,
      parent: uuid,
      user: user,
      rate: rate,
    }).save();
    await Serie.updateOne({ uuid: uuid }, { $push: { rates: rateUUID } });
    const ratesUUIDS = serie.rates;
    const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
    const sumRates = rates.reduce(
      (previous, current) =>
        current.user !== user ? previous + current.rate : 0,
      0
    );
    const rating = (sumRates + rate) / rates.length + 1;
    res.json({
      success: true,
      rating: rating,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const sendMovieComment = async (req, res) => {
  const { uuid, comment } = req.body;
  if (!uuid || !comment) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const movieExists = await Movie.findOne({ uuid: uuid })
      .where("hidden")
      .ne(true);
    if (!movieExists) {
      res.json({
        error: true,
        message: "Movie not found",
      });
      return;
    }
    const user = req.user;
    const formattedComment = {
      uuid: uuidV4(),
      parent: uuid,
      user: {
        uuid: user.uuid,
        username: user.username,
        roles: user.roles,
      },
      comment: comment,
      likes: 0,
      dislikes: 0,
      liked: false,
      disliked: false,
      self: true,
    };
    await new Comment({
      uuid: formattedComment.uuid,
      parent: uuid,
      user: user.uuid,
      comment: comment,
    }).save();
    await Movie.updateOne(
      { uuid: uuid },
      { $push: { comments: formattedComment.uuid } }
    );
    res.json({
      success: true,
      comment: formattedComment,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const sendChapterComment = async (req, res) => {
  const { uuid, serieUUID, comment } = req.body;
  if (!uuid || !serieUUID || !comment) {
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
    const seasonsUUIDS = serie ? serie.seasons : [];
    const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
      .where("chapters")
      .ne([]);
    const chaptersUUIDS = seasons.reduce(
      (previous, current) => [...previous, ...current.chapters],
      []
    );
    const chapters = await Chapter.find({ uuid: { $in: chaptersUUIDS } })
      .where("hidden")
      .ne(true);
    if (!serie || chapters.length === 0) {
      res.json({
        error: true,
        message: "Serie not found",
      });
      return;
    }
    const chapterExists = chapters.find((chapter) => chapter.uuid === uuid);
    if (!chapterExists) {
      res.json({
        error: true,
        message: "Chapter not found",
      });
      return;
    }
    const user = req.user;
    const formattedComment = {
      uuid: uuidV4(),
      parent: uuid,
      user: {
        uuid: user.uuid,
        username: user.username,
        roles: user.roles,
      },
      comment: comment,
      likes: 0,
      dislikes: 0,
      liked: false,
      disliked: false,
      self: true,
    };
    await new Comment({
      uuid: formattedComment.uuid,
      parent: uuid,
      user: user.uuid,
      comment: comment,
    }).save();
    await Chapter.updateOne(
      { uuid: uuid },
      { $push: { comments: formattedComment.uuid } }
    );
    res.json({
      success: true,
      comment: formattedComment,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const sendMovieReply = async (req, res) => {
  const { uuid, comment, to, reply } = req.body;
  if (!uuid || !comment || !to || !reply) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const movieExists = await Movie.findOne({ uuid: uuid, comments: comment })
      .where("hidden")
      .ne(true);
    if (!movieExists) {
      res.json({
        error: true,
        message: "Movie not found",
      });
      return;
    }
    const commentExists = await Comment.findOne({ uuid: comment });
    if (!commentExists) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    const toExists = await User.findOne({ uuid: to });
    if (!toExists) {
      res.json({
        error: true,
        message: "To user not found",
      });
      return;
    }
    const user = req.user;
    const toUser = await User.findOne({ uuid: to });
    const formattedReply = {
      uuid: uuidV4(),
      parent: comment,
      user: {
        uuid: user.uuid,
        username: user.username,
        roles: user.roles,
      },
      to: {
        uuid: toUser ? toUser.uuid : uuidV4(),
        username: toUser ? toUser.username : "Usuario eliminado",
      },
      reply: reply,
      likes: 0,
      dislikes: 0,
      liked: false,
      disliked: false,
      self: true,
    };
    await new Reply({
      uuid: formattedReply.uuid,
      parent: comment,
      user: user.uuid,
      to: to,
      reply: reply,
    }).save();
    await Comment.updateOne(
      { uuid: comment },
      { $push: { replies: formattedReply.uuid } }
    );
    res.json({
      success: true,
      reply: formattedReply,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const sendChapterReply = async (req, res) => {
  const { uuid, serieUUID, comment, to, reply } = req.body;
  if (!uuid || !serieUUID || !comment || !to || !reply) {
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
    const seasonsUUIDS = serie ? serie.seasons : [];
    const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
      .where("chapters")
      .ne([]);
    const chaptersUUIDS = seasons.reduce(
      (previous, current) => [...previous, ...current.chapters],
      []
    );
    const chapters = await Chapter.find({ uuid: { $in: chaptersUUIDS } })
      .where("hidden")
      .ne(true);
    if (!serie || chapters.length !== 0) {
      res.json({
        error: true,
        message: "Serie not found",
      });
      return;
    }
    const chapterExists = await Chapter.findOne({
      uuid: uuid,
      comments: comment,
    })
      .where("hidden")
      .ne(true);
    if (!chapterExists) {
      res.json({
        error: true,
        message: "Chapter not found",
      });
      return;
    }
    const commentExists = await Comment.findOne({ uuid: comment });
    if (!commentExists) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    const toExists = await User.findOne({ uuid: to });
    if (!toExists) {
      res.json({
        error: true,
        message: "To user not found",
      });
      return;
    }
    const user = req.user;
    const toUser = await User.findOne({ uuid: to });
    const formattedReply = {
      uuid: uuidV4(),
      parent: comment,
      user: {
        uuid: user.uuid,
        username: user.username,
        roles: user.roles,
      },
      to: {
        uuid: toUser ? toUser.uuid : uuidV4(),
        username: toUser ? toUser.username : "Usuario eliminado",
      },
      reply: reply,
      likes: 0,
      dislikes: 0,
      liked: false,
      disliked: false,
      self: true,
    };
    await new Reply({
      uuid: formattedReply.uuid,
      parent: comment,
      user: user.uuid,
      to: to,
      reply: reply,
    }).save();
    await Comment.updateOne(
      { uuid: comment },
      { $push: { replies: formattedReply.uuid } }
    );
    res.json({
      success: true,
      reply: formattedReply,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const sendMovieCommentLike = async (req, res) => {
  const { uuid, comment: commentUUID } = req.body;
  if (!uuid || !commentUUID) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const movieExists = await Movie.findOne({
      uuid: uuid,
      comments: commentUUID,
    })
      .where("hidden")
      .ne(true);
    if (!movieExists) {
      res.json({
        error: true,
        message: "Movie not found",
      });
      return;
    }
    const comment = await Comment.findOne({ uuid: commentUUID });
    if (!comment) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    const user = req.user.uuid;
    const isLiked = comment.likes.find((like) => like === user);
    const isDisliked = comment.dislikes.find((dislike) => dislike === user);
    if (!isLiked && isDisliked) {
      await Comment.updateOne(
        { uuid: commentUUID },
        { $pull: { dislikes: user } }
      );
    }
    await Comment.updateOne(
      { uuid: commentUUID },
      !isLiked ? { $push: { likes: user } } : { $pull: { likes: user } }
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

export const sendMovieCommentDislike = async (req, res) => {
  const { uuid, comment: commentUUID } = req.body;
  if (!uuid || !commentUUID) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const movieExists = await Movie.findOne({
      uuid: uuid,
      comments: commentUUID,
    })
      .where("hidden")
      .ne(true);
    if (!movieExists) {
      res.json({
        error: true,
        message: "Movie not found",
      });
      return;
    }
    const comment = await Comment.findOne({ uuid: commentUUID });
    if (!comment) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    const user = req.user.uuid;
    const isDisliked = comment.dislikes.find((dislike) => dislike === user);
    const isLiked = comment.likes.find((like) => like === user);
    if (!isDisliked && isLiked) {
      await Comment.updateOne(
        { uuid: commentUUID },
        { $pull: { likes: user } }
      );
    }
    await Comment.updateOne(
      { uuid: commentUUID },
      !isDisliked
        ? { $push: { dislikes: user } }
        : { $pull: { dislikes: user } }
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

export const sendChapterCommentLike = async (req, res) => {
  const { uuid, serieUUID, comment: commentUUID } = req.body;
  if (!uuid || !serieUUID || !commentUUID) {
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
    const seasonsUUIDS = serie ? serie.seasons : [];
    const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
      .where("chapters")
      .ne([]);
    const chaptersUUIDS = seasons.reduce(
      (previous, current) => [...previous, ...current.chapters],
      []
    );
    const chapters = await Chapter.find({ uuid: { $in: chaptersUUIDS } })
      .where("hidden")
      .ne(true);
    if (!serie || chapters.length !== 0) {
      res.json({
        error: true,
        message: "Serie not found",
      });
      return;
    }
    const chapterExists = await Chapter.findOne({
      uuid: uuid,
      comments: commentUUID,
    })
      .where("hidden")
      .ne(true);
    if (!chapterExists) {
      res.json({
        error: true,
        message: "Chapter not found",
      });
      return;
    }
    const comment = await Comment.findOne({ uuid: commentUUID });
    if (!comment) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    const user = req.user.uuid;
    const isLiked = comment.likes.find((like) => like === user);
    const isDisliked = comment.dislikes.find((dislike) => dislike === user);
    if (!isLiked && isDisliked) {
      await Comment.updateOne(
        { uuid: commentUUID },
        { $pull: { dislikes: user } }
      );
    }
    await Comment.updateOne(
      { uuid: commentUUID },
      !isLiked ? { $push: { likes: user } } : { $pull: { likes: user } }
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

export const sendChapterCommentDislike = async (req, res) => {
  const { uuid, serieUUID, comment: commentUUID } = req.body;
  if (!uuid || !serieUUID || !commentUUID) {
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
    const seasonsUUIDS = serie ? serie.seasons : [];
    const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
      .where("chapters")
      .ne([]);
    const chaptersUUIDS = seasons.reduce(
      (previous, current) => [...previous, ...current.chapters],
      []
    );
    const chapters = await Chapter.find({ uuid: { $in: chaptersUUIDS } })
      .where("hidden")
      .ne(true);
    if (!serie || chapters.length !== 0) {
      res.json({
        error: true,
        message: "Serie not found",
      });
      return;
    }
    const chapterExists = await Chapter.findOne({
      uuid: uuid,
      comments: commentUUID,
    })
      .where("hidden")
      .ne(true);
    if (!chapterExists) {
      res.json({
        error: true,
        message: "Chapter not found",
      });
      return;
    }
    const comment = await Comment.findOne({ uuid: commentUUID });
    if (!comment) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    const user = req.user.uuid;
    const isDisliked = comment.dislikes.find((dislike) => dislike === user);
    const isLiked = comment.likes.find((like) => like === user);
    if (!isDisliked && isLiked) {
      await Comment.updateOne(
        { uuid: commentUUID },
        { $pull: { likes: user } }
      );
    }
    await Comment.updateOne(
      { uuid: commentUUID },
      !isDisliked
        ? { $push: { dislikes: user } }
        : { $pull: { dislikes: user } }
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

export const sendMovieReplyLike = async (req, res) => {
  const { uuid, comment, reply: replyUUID } = req.body;
  if (!uuid || !comment || !replyUUID) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const movieExists = await Movie.findOne({ uuid: uuid, comments: comment })
      .where("hidden")
      .ne(true);
    if (!movieExists) {
      res.json({
        error: true,
        message: "Movie not found",
      });
      return;
    }
    const commentExists = await Comment.findOne({
      uuid: comment,
      replies: replyUUID,
    });
    if (!commentExists) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    const reply = await Reply.findOne({ uuid: replyUUID });
    if (!reply) {
      res.json({
        error: true,
        message: "Reply not found",
      });
      return;
    }
    const user = req.user.uuid;
    const isLiked = reply.likes.find((like) => like === user);
    const isDisliked = reply.dislikes.find((dislike) => dislike === user);
    if (!isLiked && isDisliked) {
      await Reply.updateOne({ uuid: replyUUID }, { $pull: { dislikes: user } });
    }
    await Reply.updateOne(
      { uuid: replyUUID },
      !isLiked ? { $push: { likes: user } } : { $pull: { likes: user } }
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

export const sendMovieReplyDislike = async (req, res) => {
  const { uuid, comment, reply: replyUUID } = req.body;
  if (!uuid || !comment || !replyUUID) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const movieExists = await Movie.findOne({ uuid: uuid, comments: comment })
      .where("hidden")
      .ne(true);
    if (!movieExists) {
      res.json({
        error: true,
        message: "Movie not found",
      });
      return;
    }
    const commentExists = await Comment.findOne({
      uuid: comment,
      replies: replyUUID,
    });
    if (!commentExists) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    const reply = await Reply.findOne({ uuid: replyUUID });
    if (!reply) {
      res.json({
        error: true,
        message: "Reply not found",
      });
      return;
    }
    const user = req.user.uuid;
    const isDisliked = reply.dislikes.find((dislike) => dislike === user);
    const isLiked = reply.likes.find((like) => like === user);
    if (!isDisliked && isLiked) {
      await Reply.updateOne({ uuid: replyUUID }, { $pull: { likes: user } });
    }
    await Reply.updateOne(
      { uuid: replyUUID },
      !isDisliked
        ? { $push: { dislikes: user } }
        : { $pull: { dislikes: user } }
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

export const sendChapterReplyLike = async (req, res) => {
  const { uuid, serieUUID, comment, reply: replyUUID } = req.body;
  if (!uuid || !serieUUID || !comment || !replyUUID) {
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
    const seasonsUUIDS = serie ? serie.seasons : [];
    const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
      .where("chapters")
      .ne([]);
    const chaptersUUIDS = seasons.reduce(
      (previous, current) => [...previous, ...current.chapters],
      []
    );
    const chapters = await Chapter.find({ uuid: { $in: chaptersUUIDS } })
      .where("hidden")
      .ne(true);
    if (!serie || chapters.length !== 0) {
      res.json({
        error: true,
        message: "Serie not found",
      });
      return;
    }
    const chapterExists = await Chapter.findOne({
      uuid: uuid,
      comments: comment,
    })
      .where("hidden")
      .ne(true);
    if (!chapterExists) {
      res.json({
        error: true,
        message: "Chapter not found",
      });
      return;
    }
    const commentExists = await Comment.findOne({
      uuid: comment,
      replies: replyUUID,
    });
    if (!commentExists) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    const reply = await Reply.findOne({ uuid: replyUUID });
    if (!reply) {
      res.json({
        error: true,
        message: "Reply not found",
      });
      return;
    }
    const user = req.user.uuid;
    const isLiked = reply.likes.find((like) => like === user);
    const isDisliked = reply.dislikes.find((dislike) => dislike === user);
    if (!isLiked && isDisliked) {
      await Reply.updateOne({ uuid: replyUUID }, { $pull: { dislikes: user } });
    }
    await Reply.updateOne(
      { uuid: replyUUID },
      !isLiked ? { $push: { likes: user } } : { $pull: { likes: user } }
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

export const sendChapterReplyDislike = async (req, res) => {
  const { uuid, serieUUID, comment, reply: replyUUID } = req.body;
  if (!uuid || !serieUUID || !comment || !replyUUID) {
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
    const seasonsUUIDS = serie ? serie.seasons : [];
    const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
      .where("chapters")
      .ne([]);
    const chaptersUUIDS = seasons.reduce(
      (previous, current) => [...previous, ...current.chapters],
      []
    );
    const chapters = await Chapter.find({ uuid: { $in: chaptersUUIDS } })
      .where("hidden")
      .ne(true);
    if (!serie || chapters.length !== 0) {
      res.json({
        error: true,
        message: "Serie not found",
      });
      return;
    }
    const chapterExists = await Chapter.findOne({
      uuid: uuid,
      comments: comment,
    })
      .where("hidden")
      .ne(true);
    if (!chapterExists) {
      res.json({
        error: true,
        message: "Chapter not found",
      });
      return;
    }
    const commentExists = await Comment.findOne({
      uuid: comment,
      replies: replyUUID,
    });
    if (!commentExists) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    const reply = await Reply.findOne({ uuid: replyUUID });
    if (!reply) {
      res.json({
        error: true,
        message: "Reply not found",
      });
      return;
    }
    const user = req.user.uuid;
    const isDisliked = reply.dislikes.find((dislike) => dislike === user);
    const isLiked = reply.likes.find((like) => like === user);
    if (!isDisliked && isLiked) {
      await Reply.updateOne({ uuid: replyUUID }, { $pull: { likes: user } });
    }
    await Reply.updateOne(
      { uuid: replyUUID },
      !isDisliked
        ? { $push: { dislikes: user } }
        : { $pull: { dislikes: user } }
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

export const deleteMovieComment = async (req, res) => {
  const { uuid, comment } = req.body;
  if (!uuid || !comment) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const movieExists = await Movie.findOne({ uuid: uuid })
      .where("hidden")
      .ne(true);
    if (!movieExists) {
      res.json({
        error: true,
        message: "Movie not found",
      });
      return;
    }
    const user = req.user.uuid;
    const commentExists = await Comment.findOne({ uuid: comment, user: user });
    if (!commentExists) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    await Comment.deleteOne({ uuid: comment });
    await Movie.updateOne({ uuid: uuid }, { $pull: { comments: comment } });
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

export const deleteChapterComment = async (req, res) => {
  const { uuid, serieUUID, comment } = req.body;
  if (!uuid || !serieUUID || !comment) {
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
    const chapterExists = await Chapter.findOne({ uuid: uuid })
      .where("hidden")
      .ne(true);
    if (!chapterExists) {
      res.json({
        error: true,
        message: "Chapter not found",
      });
      return;
    }
    const user = req.user.uuid;
    const commentExists = await Comment.findOne({ uuid: comment, user: user });
    if (!commentExists) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    await Comment.deleteOne({ uuid: comment });
    await Chapter.updateOne({ uuid: uuid }, { $pull: { comments: comment } });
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

export const deleteMovieAdminComment = async (req, res) => {
  const user = req.user;
  const isAdmin = useAdmin(user);
  if (!isAdmin) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { uuid, comment } = req.body;
  if (!uuid || !comment) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const movieExists = await Movie.findOne({ uuid: uuid })
      .where("hidden")
      .ne(true);
    if (!movieExists) {
      res.json({
        error: true,
        message: "Movie not found",
      });
      return;
    }
    const commentExists = await Comment.findOne({ uuid: comment });
    if (!commentExists) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    await Comment.deleteOne({ uuid: comment });
    await Movie.updateOne({ uuid: uuid }, { $pull: { comments: comment } });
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

export const deleteChapterAdminComment = async (req, res) => {
  const user = req.user;
  const isAdmin = useAdmin(user);
  if (!isAdmin) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { uuid, serieUUID, comment } = req.body;
  if (!uuid || !serieUUID || !comment) {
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
    const chapterExists = await Chapter.findOne({ uuid: uuid })
      .where("hidden")
      .ne(true);
    if (!chapterExists) {
      res.json({
        error: true,
        message: "Chapter not found",
      });
      return;
    }
    const commentExists = await Comment.findOne({ uuid: comment });
    if (!commentExists) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    await Comment.deleteOne({ uuid: comment });
    await Chapter.updateOne({ uuid: uuid }, { $pull: { comments: comment } });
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

export const deleteMovieReply = async (req, res) => {
  const { uuid, comment, reply } = req.body;
  if (!uuid || !comment || !reply) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const movieExists = await Movie.findOne({ uuid: uuid, comments: comment })
      .where("hidden")
      .ne(true);
    if (!movieExists) {
      res.json({
        error: true,
        message: "Movie not found",
      });
      return;
    }
    const commentExists = await Comment.findOne({ uuid: comment });
    if (!commentExists) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    const user = req.user.uuid;
    const replyExists = await Reply.findOne({ uuid: reply, user: user });
    if (!replyExists) {
      res.json({
        error: true,
        message: "Reply not found",
      });
      return;
    }
    await Reply.deleteOne({ uuid: reply });
    await Comment.updateOne({ uuid: comment }, { $pull: { replies: reply } });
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

export const deleteChapterReply = async (req, res) => {
  const { uuid, serieUUID, comment, reply } = req.body;
  if (!uuid || !serieUUID || !comment || !reply) {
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
    const chapterExists = await Chapter.findOne({ uuid: uuid })
      .where("hidden")
      .ne(true);
    if (!chapterExists) {
      res.json({
        error: true,
        message: "Chapter not found",
      });
      return;
    }
    const commentExists = await Comment.findOne({ uuid: comment });
    if (!commentExists) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    const user = req.user.uuid;
    const replyExists = await Reply.findOne({ uuid: reply, user: user });
    if (!replyExists) {
      res.json({
        error: true,
        message: "Reply not found",
      });
      return;
    }
    await Reply.deleteOne({ uuid: reply });
    await Comment.updateOne({ uuid: comment }, { $pull: { replies: reply } });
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

export const deleteMovieAdminReply = async (req, res) => {
  const user = req.user;
  const isAdmin = useAdmin(user);
  if (!isAdmin) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { uuid, comment, reply } = req.body;
  if (!uuid || !comment || !reply) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const movieExists = await Movie.findOne({ uuid: uuid, comments: comment })
      .where("hidden")
      .ne(true);
    if (!movieExists) {
      res.json({
        error: true,
        message: "Movie not found",
      });
      return;
    }
    const commentExists = await Comment.findOne({ uuid: comment });
    if (!commentExists) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    const replyExists = await Reply.findOne({ uuid: reply });
    if (!replyExists) {
      res.json({
        error: true,
        message: "Reply not found",
      });
      return;
    }
    await Reply.deleteOne({ uuid: reply });
    await Comment.updateOne({ uuid: comment }, { $pull: { replies: reply } });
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

export const deleteChapterAdminReply = async (req, res) => {
  const user = req.user;
  const isAdmin = useAdmin(user);
  if (!isAdmin) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  const { uuid, serieUUID, comment, reply } = req.body;
  if (!uuid || !serieUUID || !comment || !reply) {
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
    const chapterExists = await Chapter.findOne({ uuid: uuid })
      .where("hidden")
      .ne(true);
    if (!chapterExists) {
      res.json({
        error: true,
        message: "Chapter not found",
      });
      return;
    }
    const commentExists = await Comment.findOne({ uuid: comment });
    if (!commentExists) {
      res.json({
        error: true,
        message: "Comment not found",
      });
      return;
    }
    const user = req.user.uuid;
    const replyExists = await Reply.findOne({ uuid: reply, user: user });
    if (!replyExists) {
      res.json({
        error: true,
        message: "Reply not found",
      });
      return;
    }
    await Reply.deleteOne({ uuid: reply });
    await Comment.updateOne({ uuid: comment }, { $pull: { replies: reply } });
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
