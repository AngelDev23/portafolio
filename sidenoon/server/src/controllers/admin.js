import User from "../models/User";
import Visit from "../models/Visit";
import Movie from "../models/Movie";
import Serie from "../models/Serie";
import Season from "../models/Season";
import Chapter from "../models/Chapter";
import { useAdmin } from "../hooks/auth";
import { logError } from "../utils/utils";

export const getMediaIDS = async (_, res) => {
  try {
    const mediaIDS = [];
    const movies = await Movie.find().where("hidden").ne(true);
    for (const movie of movies) {
      mediaIDS.push(movie.id);
    }
    const series = await Serie.find().where("seasons").ne([]);
    for (const serie of series) {
      const seasonsUUIDS = serie.seasons;
      const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
        .where("chapters")
        .ne([]);
      for (const season of seasons) {
        const chaptersUUIDS = season.chapters;
        const chapters = await Chapter.find({ uuid: { $in: chaptersUUIDS } })
          .where("hidden")
          .ne(true);
        for (const chapter of chapters) {
          mediaIDS.push(chapter.id);
        }
      }
    }
    res.json({
      success: true,
      mediaIDS: mediaIDS,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    await logError(error);
  }
};

export const getStats = async (req, res) => {
  const user = req.user;
  const isAdmin = useAdmin(user);
  if (!isAdmin) {
    res.json({
      error: true,
      message: "Not permissions",
    });
    return;
  }
  try {
    const now = Date.now();
    const users = await User.count().where("username").ne("Admin");
    const visits = await Visit.count();
    const movies = await Movie.count().where("hidden").ne(true);
    const series = (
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
    ).filter((serie) => serie).length;
    const usersLastMonth = await User.count({
      createdAt: { $gte: now - 30 * 24 * 60 * 60 * 1000 },
    })
      .where("username")
      .ne("Admin");
    const usersBeforeLastMonth = await User.count({
      createdAt: {
        $gte: now - 60 * 24 * 60 * 60 * 1000,
        $lte: now - 30 * 24 * 60 * 60 * 1000,
      },
    })
      .where("username")
      .ne("Admin");
    const usersLastMonthGrowing = usersLastMonth >= usersBeforeLastMonth;
    const usersLastWeek = await User.count({
      createdAt: { $gte: now - 7 * 24 * 60 * 60 * 1000 },
    })
      .where("username")
      .ne("Admin");
    const usersBeforeLastWeek = await User.count({
      createdAt: {
        $gte: now - 14 * 24 * 60 * 60 * 1000,
        $lte: now - 7 * 24 * 60 * 60 * 1000,
      },
    })
      .where("username")
      .ne("Admin");
    const usersLastWeekGrowing = usersLastWeek >= usersBeforeLastWeek;
    const usersYesterday = await User.count({
      createdAt: {
        $gte: now - 2 * 24 * 60 * 60 * 1000,
        $lte: now - 1 * 24 * 60 * 60 * 1000,
      },
    })
      .where("username")
      .ne("Admin");
    const usersBeforeYesterday = await User.count({
      createdAt: {
        $gte: now - 3 * 24 * 60 * 60 * 1000,
        $lte: now - 2 * 24 * 60 * 60 * 1000,
      },
    })
      .where("username")
      .ne("Admin");
    const usersYesterdayGrowing = usersYesterday >= usersBeforeYesterday;
    const usersToday = await User.count({
      createdAt: { $gte: now - 1 * 24 * 60 * 60 * 1000 },
    })
      .where("username")
      .ne("Admin");
    const usersBeforeToday = await User.count({
      createdAt: {
        $gte: now - 2 * 24 * 60 * 60 * 1000,
        $lte: now - 1 * 24 * 60 * 60 * 1000,
      },
    })
      .where("username")
      .ne("Admin");
    const usersTodayGrowing = usersToday >= usersBeforeToday;
    const visitsLastMonth = await Visit.count({
      createdAt: { $gte: now - 30 * 24 * 60 * 60 * 1000 },
    });
    const visitsBeforeLastMonth = await Visit.count({
      createdAt: {
        $gte: now - 60 * 24 * 60 * 60 * 1000,
        $lte: now - 30 * 24 * 60 * 60 * 1000,
      },
    });
    const visitsLastMonthGrowing = visitsLastMonth >= visitsBeforeLastMonth;
    const visitsLastWeek = await Visit.count({
      createdAt: { $gte: now - 7 * 24 * 60 * 60 * 1000 },
    });
    const visitsBeforeLastWeek = await Visit.count({
      createdAt: {
        $gte: now - 14 * 24 * 60 * 60 * 1000,
        $lte: now - 7 * 24 * 60 * 60 * 1000,
      },
    });
    const visitsLastWeekGrowing = visitsLastWeek >= visitsBeforeLastWeek;
    const visitsYesterday = await Visit.count({
      createdAt: {
        $gte: now - 2 * 24 * 60 * 60 * 1000,
        $lte: now - 1 * 24 * 60 * 60 * 1000,
      },
    });
    const visitsBeforeYesterday = await Visit.count({
      createdAt: {
        $gte: now - 3 * 24 * 60 * 60 * 1000,
        $lte: now - 2 * 24 * 60 * 60 * 1000,
      },
    });
    const visitsYesterdayGrowing = visitsYesterday >= visitsBeforeYesterday;
    const visitsToday = await Visit.count({
      createdAt: { $gte: now - 1 * 24 * 60 * 60 * 1000 },
    });
    const visitsBeforeToday = await Visit.count({
      createdAt: {
        $gte: now - 2 * 24 * 60 * 60 * 1000,
        $lte: now - 1 * 24 * 60 * 60 * 1000,
      },
    });
    const visitsTodayGrowing = visitsToday >= visitsBeforeToday;
    const moviesLastMonth = await Movie.count({
      createdAt: { $gte: now - 30 * 24 * 60 * 60 * 1000 },
    })
      .where("hidden")
      .ne(true);
    const moviesBeforeLastMonth = await Movie.count({
      createdAt: {
        $gte: now - 60 * 24 * 60 * 60 * 1000,
        $lte: now - 30 * 24 * 60 * 60 * 1000,
      },
    })
      .where("hidden")
      .ne(true);
    const moviesLastMonthGrowing = moviesLastMonth >= moviesBeforeLastMonth;
    const moviesLastWeek = await Movie.count({
      createdAt: { $gte: now - 7 * 24 * 60 * 60 * 1000 },
    })
      .where("hidden")
      .ne(true);
    const moviesBeforeLastWeek = await Movie.count({
      createdAt: {
        $gte: now - 14 * 24 * 60 * 60 * 1000,
        $lte: now - 7 * 24 * 60 * 60 * 1000,
      },
    })
      .where("hidden")
      .ne(true);
    const moviesLastWeekGrowing = moviesLastWeek >= moviesBeforeLastWeek;
    const moviesYesterday = await Movie.count({
      createdAt: {
        $gte: now - 2 * 24 * 60 * 60 * 1000,
        $lte: now - 1 * 24 * 60 * 60 * 1000,
      },
    })
      .where("hidden")
      .ne(true);
    const moviesBeforeYesterday = await Movie.count({
      createdAt: {
        $gte: now - 3 * 24 * 60 * 60 * 1000,
        $lte: now - 2 * 24 * 60 * 60 * 1000,
      },
    })
      .where("hidden")
      .ne(true);
    const moviesYesterdayGrowing = moviesYesterday >= moviesBeforeYesterday;
    const moviesToday = await Movie.count({
      createdAt: { $gte: now - 1 * 24 * 60 * 60 * 1000 },
    })
      .where("hidden")
      .ne(true);
    const moviesBeforeToday = await Movie.count({
      createdAt: {
        $gte: now - 2 * 24 * 60 * 60 * 1000,
        $lte: now - 1 * 24 * 60 * 60 * 1000,
      },
    })
      .where("hidden")
      .ne(true);
    const moviesTodayGrowing = moviesToday >= moviesBeforeToday;
    const seriesLastMonth = await (
      await Serie.find({
        createdAt: { $gte: now - 30 * 24 * 60 * 60 * 1000 },
      })
        .where("seasons")
        .ne([])
    ).reduce(async (previous, current) => {
      const seasonsUUIDS = current.seasons;
      const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
        .where("chapters")
        .ne([]);
      const chaptersUUIDS = seasons.reduce(
        (previous, current) => [...previous, ...current.chapters],
        []
      );
      const chapters = await Chapter.count({ uuid: { $in: chaptersUUIDS } })
        .where("hidden")
        .ne(true);
      return previous + (chapters > 0 ? 1 : 0);
    }, 0);
    const seriesBeforeLastMonth = await (
      await Serie.find({
        createdAt: {
          $gte: now - 60 * 24 * 60 * 60 * 1000,
          $lte: now - 30 * 24 * 60 * 60 * 1000,
        },
      })
        .where("seasons")
        .ne([])
    ).reduce(async (previous, current) => {
      previous = await previous;
      const seasonsUUIDS = current.seasons;
      const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
        .where("chapters")
        .ne([]);
      const chaptersUUIDS = seasons.reduce(
        (previous, current) => [...previous, ...current.chapters],
        []
      );
      const chapters = await Chapter.count({ uuid: { $in: chaptersUUIDS } })
        .where("hidden")
        .ne(true);
      return previous + (chapters > 0 ? 1 : 0);
    }, 0);
    const seriesLastMonthGrowing = seriesLastMonth >= seriesBeforeLastMonth;
    const seriesLastWeek = await (
      await Serie.find({
        createdAt: { $gte: now - 7 * 24 * 60 * 60 * 1000 },
      })
        .where("seasons")
        .ne([])
    ).reduce(async (previous, current) => {
      previous = await previous;
      const seasonsUUIDS = current.seasons;
      const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
        .where("chapters")
        .ne([]);
      const chaptersUUIDS = seasons.reduce(
        (previous, current) => [...previous, ...current.chapters],
        []
      );
      const chapters = await Chapter.count({ uuid: { $in: chaptersUUIDS } })
        .where("hidden")
        .ne(true);
      return previous + (chapters > 0 ? 1 : 0);
    }, 0);
    const seriesBeforeLastWeek = await (
      await Serie.find({
        createdAt: {
          $gte: now - 14 * 24 * 60 * 60 * 1000,
          $lte: now - 7 * 24 * 60 * 60 * 1000,
        },
      })
        .where("seasons")
        .ne([])
    ).reduce(async (previous, current) => {
      previous = await previous;
      const seasonsUUIDS = current.seasons;
      const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
        .where("chapters")
        .ne([]);
      const chaptersUUIDS = seasons.reduce(
        (previous, current) => [...previous, ...current.chapters],
        []
      );
      const chapters = await Chapter.count({ uuid: { $in: chaptersUUIDS } })
        .where("hidden")
        .ne(true);
      return previous + (chapters > 0 ? 1 : 0);
    }, 0);
    const seriesLastWeekGrowing = seriesLastWeek >= seriesBeforeLastWeek;
    const seriesYesterday = await (
      await Serie.find({
        createdAt: {
          $gte: now - 2 * 24 * 60 * 60 * 1000,
          $lte: now - 1 * 24 * 60 * 60 * 1000,
        },
      })
        .where("seasons")
        .ne([])
    ).reduce(async (previous, current) => {
      previous = await previous;
      const seasonsUUIDS = current.seasons;
      const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
        .where("chapters")
        .ne([]);
      const chaptersUUIDS = seasons.reduce(
        (previous, current) => [...previous, ...current.chapters],
        []
      );
      const chapters = await Chapter.count({ uuid: { $in: chaptersUUIDS } })
        .where("hidden")
        .ne(true);
      return previous + (chapters > 0 ? 1 : 0);
    }, 0);
    const seriesBeforeYesterday = await (
      await Serie.find({
        createdAt: {
          $gte: now - 3 * 24 * 60 * 60 * 1000,
          $lte: now - 2 * 24 * 60 * 60 * 1000,
        },
      })
        .where("seasons")
        .ne([])
    ).reduce(async (previous, current) => {
      previous = await previous;
      const seasonsUUIDS = current.seasons;
      const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
        .where("chapters")
        .ne([]);
      const chaptersUUIDS = seasons.reduce(
        (previous, current) => [...previous, ...current.chapters],
        []
      );
      const chapters = await Chapter.count({ uuid: { $in: chaptersUUIDS } })
        .where("hidden")
        .ne(true);
      return previous + (chapters > 0 ? 1 : 0);
    }, 0);
    const seriesYesterdayGrowing = seriesYesterday >= seriesBeforeYesterday;
    const seriesToday = await (
      await Serie.find({
        createdAt: { $gte: now - 1 * 24 * 60 * 60 * 1000 },
      })
        .where("seasons")
        .ne([])
    ).reduce(async (previous, current) => {
      previous = await previous;
      const seasonsUUIDS = current.seasons;
      const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
        .where("chapters")
        .ne([]);
      const chaptersUUIDS = seasons.reduce(
        (previous, current) => [...previous, ...current.chapters],
        []
      );
      const chapters = await Chapter.count({ uuid: { $in: chaptersUUIDS } })
        .where("hidden")
        .ne(true);
      return previous + (chapters > 0 ? 1 : 0);
    }, 0);
    const seriesBeforeToday = await (
      await Serie.find({
        createdAt: {
          $gte: now - 2 * 24 * 60 * 60 * 1000,
          $lte: now - 1 * 24 * 60 * 60 * 1000,
        },
      })
        .where("seasons")
        .ne([])
    ).reduce(async (previous, current) => {
      previous = await previous;
      const seasonsUUIDS = current.seasons;
      const seasons = await Season.find({ uuid: { $in: seasonsUUIDS } })
        .where("chapters")
        .ne([]);
      const chaptersUUIDS = seasons.reduce(
        (previous, current) => [...previous, ...current.chapters],
        []
      );
      const chapters = await Chapter.count({ uuid: { $in: chaptersUUIDS } })
        .where("hidden")
        .ne(true);
      return previous + (chapters > 0 ? 1 : 0);
    }, 0);
    const seriesTodayGrowing = seriesToday >= seriesBeforeToday;
    res.json({
      success: true,
      stats: {
        users: users,
        visits: visits,
        movies: movies,
        series: series,
        lastMonth: {
          users: {
            count: usersLastMonth,
            growing: usersLastMonthGrowing,
          },
          visits: {
            count: visitsLastMonth,
            growing: visitsLastMonthGrowing,
          },
          movies: {
            count: moviesLastMonth,
            growing: moviesLastMonthGrowing,
          },
          series: {
            count: seriesLastMonth,
            growing: seriesLastMonthGrowing,
          },
        },
        lastWeek: {
          users: {
            count: usersLastWeek,
            growing: usersLastWeekGrowing,
          },
          visits: {
            count: visitsLastWeek,
            growing: visitsLastWeekGrowing,
          },
          movies: {
            count: moviesLastWeek,
            growing: moviesLastWeekGrowing,
          },
          series: {
            count: seriesLastWeek,
            growing: seriesLastWeekGrowing,
          },
        },
        yesterday: {
          users: {
            count: usersYesterday,
            growing: usersYesterdayGrowing,
          },
          visits: {
            count: visitsYesterday,
            growing: visitsYesterdayGrowing,
          },
          movies: {
            count: moviesYesterday,
            growing: moviesYesterdayGrowing,
          },
          series: {
            count: seriesYesterday,
            growing: seriesYesterdayGrowing,
          },
        },
        today: {
          users: {
            count: usersToday,
            growing: usersTodayGrowing,
          },
          visits: {
            count: visitsToday,
            growing: visitsTodayGrowing,
          },
          movies: {
            count: moviesToday,
            growing: moviesTodayGrowing,
          },
          series: {
            count: seriesToday,
            growing: seriesTodayGrowing,
          },
        },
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
