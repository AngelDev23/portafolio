import User from "../models/User";
import EditConfirmation from "../models/EditConfirmation";
import Movie from "../models/Movie";
import Serie from "../models/Serie";
import Season from "../models/Season";
import Chapter from "../models/Chapter";
import Rate from "../models/Rate";
import Reply from "../models/Reply";
import Comment from "../models/Comment";
import { sendEditConfirmationEmail } from "../handlers/email";
import { useAdmin } from "../hooks/auth";
import validator from "validator";
import fs from "fs";
import { logError, uploadObject } from "../utils/utils";

export const getUsers = async (req, res) => {
  const user = req.user;
  const isAdmin = useAdmin(user);
  if (!isAdmin) {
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
    const skipResults = page * 20 - 20;
    const users = await User.find()
      .where("username")
      .ne("Admin")
      .skip(skipResults)
      .sort({ createdAt: -1 })
      .limit(20);
    const formattedUsers = users.map((user) => ({
      uuid: user.uuid,
      username: user.username,
      email: user.email,
      createdAt: user.createdAt,
    }));
    const usersCount = await User.count().where("username").ne("Admin");
    res.json({
      success: true,
      users: formattedUsers,
      usersCount: usersCount,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const checkUser = async (req, res) => {
  const user = req.user;
  const isAdmin = useAdmin(user);
  if (!isAdmin) {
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
    const userExists = await User.findOne({ uuid: uuid });
    res.json({
      success: true,
      userExists: !!userExists,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const searchUsers = async (req, res) => {
  const user = req.user;
  const isAdmin = useAdmin(user);
  if (!isAdmin) {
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
    const users = await User.find({
      $or: [
        { uuid: { $regex: search, $options: "i" } },
        { username: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ],
    })
      .where("username")
      .ne("Admin")
      .sort({
        createdAt: -1,
      });
    const formattedUsers = users.map((user) => ({
      uuid: user.uuid,
      username: user.username,
      email: user.email,
      createdAt: user.createdAt,
    }));
    const usersCount = users.length;
    res.json({
      success: true,
      users: formattedUsers,
      usersCount: usersCount,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getUser = async (req, res) => {
  const user = req.user;
  const isAdmin = useAdmin(user);
  if (!isAdmin) {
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
    const user = await User.findOne({ uuid: uuid });
    if (!user) {
      res.json({
        error: true,
        message: "User not found",
      });
      return;
    }
    const formattedUser = {
      username: user.username,
      email: user.email,
      phone: user.phone,
      roles: user.roles,
    };
    res.json({
      success: true,
      user: formattedUser,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getProfile = async (req, res) => {
  const user = req.user;
  const history = user.history || [];
  let formattedHistory = (
    await Promise.all(
      Object.keys(history).map(async (uuid) => {
        let movie = await Movie.findOne({ uuid: uuid })
          .where("hidden")
          .ne(true);
        let serie = await Serie.findOne({ uuid: uuid }).where("seasons").ne([]);
        if (serie) {
          const seasonsUUIDS = serie.seasons;
          const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
            .where("chapters")
            .ne([]);
          const chaptersCount = await seasons.reduce(
            async (previous, current) => {
              previous = await previous;
              const chaptersUUIDS = current.chapters;
              const chaptersCount = await Chapter.count({
                uuid: { $in: chaptersUUIDS },
              })
                .where("hidden")
                .ne(true);
              return previous + chaptersCount;
            },
            0
          );
          if (chaptersCount <= 0) {
            serie = undefined;
          }
        }
        let media = movie || serie;
        if (media) {
          media = media.toObject();
          if (movie) {
            const ratesUUIDS = movie.rates;
            const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
            const sumRates = rates.reduce(
              (previous, current) => previous + current.rate,
              0
            );
            const rating = rates.length > 0 ? sumRates / rates.length : 5;
            media.views = media.views.length;
            media.rating = rating;
            media.date = history[uuid].date;
          }
          if (serie) {
            const ratesUUIDS = serie.rates;
            const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
            const sumRates = rates.reduce(
              (previous, current) => previous + current.rate,
              0
            );
            const rating = rates.length > 0 ? sumRates / rates.length : 5;
            media.rating = rating;
          }
          media.type = movie ? "movie" : serie ? "serie" : null;
          return media;
        }
        return null;
      })
    )
  ).filter((history) => history);
  for (const serie of formattedHistory) {
    if (serie.type === "serie") {
      const chapters = await Object.keys(history[serie.uuid]).reduce(
        async (previous, current) => {
          previous = await previous;
          const seasonChapters = await Object.keys(
            history[serie.uuid][current]
          ).reduce(async (previous, current2) => {
            previous = await previous;
            let chapter = await Chapter.findOne({
              uuid: current2,
            })
              .where("hidden")
              .ne(true);
            if (!chapter) {
              return previous;
            }
            const season = await Season.findOne({ uuid: chapter.parent });
            chapter = chapter.toObject();
            chapter.seasonUUID = chapter.parent;
            chapter.serieUUID = serie.uuid;
            chapter.seasonTitle = season.title;
            chapter.serieTitle = serie.title;
            chapter.producer = serie.producer;
            chapter.views = chapter.views.length;
            chapter.rating = serie.rating;
            chapter.date = history[serie.uuid][current][current2].date;
            chapter.type = "chapter";
            return [...previous, chapter];
          }, []);
          return [...previous, ...seasonChapters];
        },
        []
      );
      formattedHistory.splice(formattedHistory.indexOf(serie), 1);
      formattedHistory = formattedHistory.concat(chapters);
    }
  }
  formattedHistory = formattedHistory
    .map((history) => ({
      uuid: history.uuid,
      id: history.id,
      ...(history.type === "chapter" && {
        seasonUUID: history.seasonUUID,
        serieUUID: history.serieUUID,
      }),
      title: history.title,
      ...(history.type === "chapter" && {
        seasonTitle: history.seasonTitle,
        serieTitle: history.serieTitle,
      }),
      producer: history.producer,
      views: history.views,
      rating: history.rating,
      date: history.date,
      type: history.type,
    }))
    .sort(
      (firstEl, secondEl) =>
        Date.parse(secondEl.date) - Date.parse(firstEl.date)
    );
  const formattedUser = {
    uuid: user.uuid,
    username: user.username,
    email: user.email,
    history: formattedHistory,
  };
  res.json({
    success: true,
    user: formattedUser,
  });
};

export const getContinueWatching = async (req, res) => {
  const user = req.user;
  const history = user.history || [];
  let continueWatching = (
    await Promise.all(
      Object.keys(history).map(async (uuid) => {
        let movie = await Movie.findOne({ uuid: uuid })
          .where("hidden")
          .ne(true);
        let serie = await Serie.findOne({ uuid: uuid }).where("seasons").ne([]);
        if (serie) {
          const seasonsUUIDS = serie.seasons;
          const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
            .where("chapters")
            .ne([]);
          const chaptersCount = await seasons.reduce(
            async (previous, current) => {
              previous = await previous;
              const chaptersUUIDS = current.chapters;
              const chaptersCount = await Chapter.count({
                uuid: { $in: chaptersUUIDS },
              })
                .where("hidden")
                .ne(true);
              return previous + chaptersCount;
            },
            0
          );
          if (chaptersCount <= 0) {
            serie = undefined;
          }
        }
        let media = movie || serie;
        if (media) {
          media = media.toObject();
          if (movie) {
            if (history[uuid].time === "full") {
              return null;
            }
            const ratesUUIDS = movie.rates;
            const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
            const sumRates = rates.reduce(
              (previous, current) => previous + current.rate,
              0
            );
            const rating = rates.length > 0 ? sumRates / rates.length : 5;
            media.views = media.views.length;
            media.rating = rating;
            media.time = history[uuid].duration - history[uuid].time;
            media.date = history[uuid].date;
          }
          if (serie) {
            const ratesUUIDS = serie.rates;
            const rates = await Rate.find({ uuid: { $in: ratesUUIDS } });
            const sumRates = rates.reduce(
              (previous, current) => previous + current.rate,
              0
            );
            const rating = rates.length > 0 ? sumRates / rates.length : 5;
            media.rating = rating;
          }
          media.type = movie ? "movie" : serie ? "serie" : null;
          return media;
        }
        return null;
      })
    )
  ).filter((media) => media);
  for (const serie of continueWatching) {
    if (serie.type === "serie") {
      if (history[serie.uuid]) {
        let chapter = null;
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
        const possibleNextSeasons = Object.keys(history[serie.uuid])
          .filter(
            (historySeason) =>
              Object.keys(history[serie.uuid][historySeason]).some(
                (historyChapter) =>
                  history[serie.uuid][historySeason][historyChapter].time !==
                  "full"
              ) ||
              seasons
                .find((season) => season.uuid === historySeason)
                .chapters.some(
                  (chapter) =>
                    !Object.keys(history[serie.uuid][historySeason]).includes(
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
          const nextSeason = possibleNextSeasons[0];
          const foundedNextSeason = seasons.find(
            (season) => season.uuid === nextSeason
          );
          const historyChapters = Object.keys(history[serie.uuid][nextSeason]);
          const allHistoryChaptersViewed = historyChapters.every(
            (historyChapter) =>
              history[serie.uuid][nextSeason][historyChapter].time === "full"
          );
          const chapters = foundedNextSeason.chapters;
          if (!allHistoryChaptersViewed) {
            const filteredHistoryChapters = historyChapters.filter(
              (historyChapter) =>
                history[serie.uuid][nextSeason][historyChapter].time !== "full"
            );
            chapter = filteredHistoryChapters.sort(
              (firstEl, secondEl) =>
                chapters.indexOf(firstEl) - chapters.indexOf(secondEl)
            )[0];
          } else {
            chapter =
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
          const nextSeason =
            seasons[
              Object.keys(history[serie.uuid]).sort(
                (firstEl, secondEl) =>
                  seasons.findIndex((season) => season.uuid === firstEl) -
                  seasons.findIndex((season) => season.uuid === secondEl)
              )[0] + 1
            ];
          if (nextSeason) {
            chapter = nextSeason.chapters[0];
          }
        }
        if (chapter) {
          chapter = await Chapter.findOne({ uuid: chapter });
          const season = await Season.findOne({ uuid: chapter.parent });
          chapter = chapter.toObject();
          chapter.seasonUUID = chapter.parent;
          chapter.serieUUID = serie.uuid;
          chapter.seasonTitle = season.title;
          chapter.serieTitle = serie.title;
          chapter.producer = serie.producer;
          chapter.views = chapter.views.length;
          chapter.rating = serie.rating;
          chapter.time =
            history[serie.uuid][chapter.parent] &&
            history[serie.uuid][chapter.parent][chapter.uuid]
              ? history[serie.uuid][chapter.parent][chapter.uuid].duration -
                history[serie.uuid][chapter.parent][chapter.uuid].time
              : false;
          chapter.date = history[serie.uuid][chapter.parent][chapter.uuid].date;
          chapter.type = "chapter";
          continueWatching[continueWatching.indexOf(serie)] = chapter;
        }
      }
    }
  }
  continueWatching = continueWatching
    .map((media) => ({
      uuid: media.uuid,
      id: media.id,
      ...(media.type === "chapter" && {
        seasonUUID: media.seasonUUID,
        serieUUID: media.serieUUID,
      }),
      title: media.title,
      ...(media.type === "chapter" && {
        seasonTitle: media.seasonTitle,
        serieTitle: media.serieTitle,
      }),
      producer: media.producer,
      views: media.views,
      rating: media.rating,
      time: media.time,
      date: media.date,
      type: media.type,
    }))
    .sort(
      (firstEl, secondEl) =>
        Date.parse(secondEl.date) - Date.parse(firstEl.date)
    );
  res.json({
    success: true,
    continueWatching: continueWatching,
  });
};

export const logMovieHistory = async (req, res) => {
  const { uuid, time, duration, date } = req.body;
  if (!uuid || !time || !duration || !date) {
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
    const history = user.history ? user.history : {};
    history[uuid] = {};
    history[uuid].time = time;
    history[uuid].duration = duration;
    history[uuid].date = date;
    await User.updateOne({ uuid: user.uuid }, { $set: { history: history } });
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

export const logChapterHistory = async (req, res) => {
  const { uuid, seasonUUID, serieUUID, time, duration, date } = req.body;
  if (!uuid || !seasonUUID || !serieUUID || !time || !duration || !date) {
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
    const user = req.user;
    const history = user.history ? user.history : {};
    if (!history[serieUUID]) {
      history[serieUUID] = {};
    }
    if (!history[serieUUID][seasonUUID]) {
      history[serieUUID][seasonUUID] = {};
    }
    history[serieUUID][seasonUUID][uuid] = {};
    history[serieUUID][seasonUUID][uuid].time = time;
    history[serieUUID][seasonUUID][uuid].duration = duration;
    history[serieUUID][seasonUUID][uuid].date = date;
    await User.updateOne({ uuid: user.uuid }, { $set: { history: history } });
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

export const editUser = async (req, res) => {
  const user = req.user;
  const { mode } = req.body;
  if (!mode) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  const isModeValid = mode === "user" || mode === "admin";
  if (!isModeValid) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  if (mode === "admin") {
    const isAdmin = useAdmin(user);
    if (!isAdmin) {
      res.json({
        error: true,
        message: "Not permissions",
      });
      return;
    }
  }
  const { uuid, username, email, phone, password, roles } = req.body;
  const avatar = req?.files?.avatar;
  if (
    !uuid ||
    (!avatar && !username && !email && !phone && !password && !roles) ||
    (roles && roles.length === 0)
  ) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const userExists = await User.findOne({ uuid: uuid });
    if (!userExists) {
      res.json({
        error: true,
        message: "User not found",
      });
      return;
    }
    if (avatar) {
      const avatarType = avatar.mimetype;
      if (
        avatarType !== "image/jpeg" &&
        avatarType !== "image/jpg" &&
        avatarType !== "image/png" &&
        avatarType !== "image/gif"
      ) {
        res.json({
          error: true,
          message: "Avatar file type not supported",
        });
        return;
      }
      const avatarSize = avatar.size / 1024 / 1024;
      if (avatarSize > 10) {
        res.json({
          error: true,
          message: "Avatar file size too big",
        });
        return;
      }
    }
    if (username) {
      const isUsernameValid =
        username.replaceAll(" ", "") &&
        validator.isLength(username, { min: 4, max: 16 });
      if (!isUsernameValid) {
        res.json({
          error: true,
          message: "Invalid information",
        });
        return;
      }
      const isUsernameRepeated = await User.findOne({
        username: { $regex: `^${username}$`, $options: "i" },
      });
      if (isUsernameRepeated) {
        res.json({
          error: true,
          message: "Repeated username",
        });
        return;
      }
    }
    if (email) {
      const isEmailValid = validator.isEmail(email);
      if (!isEmailValid) {
        res.json({
          error: true,
          message: "Invalid information",
        });
        return;
      }
      const isEmailRepeated =
        (await User.findOne({
          email: { $regex: `^${email}$`, $options: "i" },
        })) ||
        (await EditConfirmation.findOne({
          newEmail: { $regex: `^${email}$`, $options: "i" },
        }));
      if (isEmailRepeated) {
        res.json({
          error: true,
          message: "Repeated email",
        });
        return;
      }
      if (mode === "user") {
        const userEmail = user.email;
        const isEditConfirmationCodeActive = await EditConfirmation.findOne({
          email: userEmail,
        });
        if (isEditConfirmationCodeActive) {
          await EditConfirmation.deleteOne({ email: userEmail });
        }
        const username = user.username;
        await sendEditConfirmationEmail(
          username,
          userEmail,
          "editEmail",
          email
        );
        res.json({
          success: true,
        });
        return;
      }
    }
    if (phone) {
      const isPhoneValid = validator.isMobilePhone(`+${phone}`);
      if (!isPhoneValid) {
        res.json({
          error: true,
          message: "Invalid information",
        });
        return;
      }
      const isPhoneRepeated = await User.findOne({ phone: phone });
      if (isPhoneRepeated) {
        res.json({
          error: true,
          message: "Repeated phone",
        });
        return;
      }
    }
    if (password) {
      const isPasswordValid =
        password.replaceAll(" ", "") &&
        validator.isLength(password, { min: 6 });
      if (!isPasswordValid) {
        res.json({
          error: true,
          message: "Invalid information",
        });
        return;
      }
      if (mode === "user") {
        const email = user.email;
        const isEditConfirmationCodeActive = await EditConfirmation.findOne({
          email: email,
        });
        if (isEditConfirmationCodeActive) {
          await EditConfirmation.deleteOne({ email: email });
        }
        const username = user.username;
        await sendEditConfirmationEmail(
          username,
          email,
          "editPassword",
          password
        );
        res.json({
          success: true,
        });
        return;
      }
    }
    if (roles) {
      const isRolesValid = !roles.some(
        (role) => role !== "USER" && role !== "STAFF" && role !== "ADMIN"
      );
      if (!isRolesValid) {
        res.json({
          error: true,
          message: "Invalid information",
        });
        return;
      }
    }
    if (avatar) {
      const avatarData = await fs.promises.readFile(avatar.tempFilePath);
      await uploadObject(avatarData, `media/avatars/${uuid}`);
    }
    const updatedUser = {
      ...(username && { username: username }),
      ...(email && { email: email }),
      ...(phone && { phone: phone }),
      ...(password && { password: password }),
      ...(roles && { roles: roles }),
    };
    if (Object.keys(updatedUser).length !== 0) {
      await User.updateOne({ uuid: uuid }, updatedUser);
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

export const confirmEdit = async (req, res) => {
  const { mode, email, code } = req.body;
  if (!email || !mode || !code) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  const isModeValid = mode === "editEmail" || mode === "editPassword";
  if (!isModeValid) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  const verification = await EditConfirmation.findOne({ email: email });
  const isVerificationCodeValid =
    verification && (await verification.isCodeValid(code));
  if (!isVerificationCodeValid) {
    res.json({
      error: true,
      message: "Invalid code",
    });
    return;
  }
  const value =
    mode === "editEmail"
      ? verification.newEmail
      : mode === "editPassword"
      ? verification.newPassword
      : null;
  await EditConfirmation.deleteOne({ email: email });
  await User.updateOne(
    { email: email },
    mode === "editEmail"
      ? { email: value }
      : mode === "editPassword"
      ? { password: value }
      : null
  );
  res.json({
    success: true,
  });
};

export const resendEditConfirmationEmail = async (req, res) => {
  const { mode, email } = req.body;
  if (!mode || !email) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  const isModeValid = mode === "editEmail" || mode === "editPassword";
  if (!isModeValid) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  const user = await User.findOne({ email: email });
  if (!user) {
    res.json({
      error: true,
      message: "User not found",
    });
    return;
  }
  const verification = await EditConfirmation.findOne({
    email: email,
  });
  if (verification) {
    const isResendEmailCooldownExpired =
      new Date() - verification.expireAt >= 5 * 60 * 1000;
    if (!isResendEmailCooldownExpired) {
      res.json({
        error: true,
        message: "Resend email cooldown not expired",
      });
      return;
    }
    await EditConfirmation.deleteOne({ email: email });
  }
  const username = user.username;
  await sendEditConfirmationEmail(username, email, mode);
  res.json({
    success: true,
  });
};

export const deleteUser = async (req, res) => {
  const user = req.user;
  const isAdmin = useAdmin(user);
  if (!isAdmin) {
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
    const userExists = await User.findOne({ uuid: uuid });
    if (!userExists) {
      res.json({
        error: true,
        message: "User not found",
      });
      return;
    }
    await Rate.deleteMany({ user: uuid });
    await Reply.deleteMany({ user: uuid });
    await Comment.deleteMany({ user: uuid });
    await User.deleteOne({ uuid: uuid });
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
