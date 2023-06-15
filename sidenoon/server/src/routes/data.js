import { Router } from "express";
import passport from "passport";
import * as dataController from "../controllers/data";

const dataRouter = Router();

dataRouter.post("/checkMedia", dataController.checkMedia);

dataRouter.post("/searchData", dataController.searchData);

dataRouter.get("/getTrending", dataController.getTrending);

dataRouter.get("/getHot", dataController.getHot);

dataRouter.get("/getHotMovies", dataController.getHotMovies);

dataRouter.get("/getHotSeries", dataController.getHotSeries);

dataRouter.get("/getRecent", dataController.getRecent);

dataRouter.get("/getRecentMovies", dataController.getRecentMovies);

dataRouter.get("/getRecentSeries", dataController.getRecentSeries);

dataRouter.post("/getRecommendeds", dataController.getRecommendeds);

dataRouter.get("/getRecommendedMovies", dataController.getRecommendedMovies);

dataRouter.get("/getRecommendedSeries", dataController.getRecommendedSeries);

dataRouter.post("/getMovie", dataController.getMovie);

dataRouter.post("/getSerie", dataController.getSerie);

dataRouter.post("/getMovieComments", dataController.getMovieComments);

dataRouter.post("/getChapterComments", dataController.getChapterComments);

dataRouter.post(
  "/getMovieCommentReplies",
  dataController.getMovieCommentReplies
);

dataRouter.post(
  "/getChapterCommentReplies",
  dataController.getChapterCommentReplies
);

dataRouter.post("/logMovieView", dataController.logMovieView);

dataRouter.post("/logChapterView", dataController.logChapterView);

dataRouter.post(
  "/sendMovieRating",
  passport.authenticate("jwt", { session: false }),
  dataController.sendMovieRating
);

dataRouter.post(
  "/sendSerieRating",
  passport.authenticate("jwt", { session: false }),
  dataController.sendSerieRating
);

dataRouter.post(
  "/sendMovieComment",
  passport.authenticate("jwt", { session: false }),
  dataController.sendMovieComment
);

dataRouter.post(
  "/sendChapterComment",
  passport.authenticate("jwt", { session: false }),
  dataController.sendChapterComment
);

dataRouter.post(
  "/sendMovieReply",
  passport.authenticate("jwt", { session: false }),
  dataController.sendMovieReply
);

dataRouter.post(
  "/sendChapterReply",
  passport.authenticate("jwt", { session: false }),
  dataController.sendChapterReply
);

dataRouter.post(
  "/sendMovieCommentLike",
  passport.authenticate("jwt", { session: false }),
  dataController.sendMovieCommentLike
);

dataRouter.post(
  "/sendMovieCommentDislike",
  passport.authenticate("jwt", { session: false }),
  dataController.sendMovieCommentDislike
);

dataRouter.post(
  "/sendChapterCommentLike",
  passport.authenticate("jwt", { session: false }),
  dataController.sendChapterCommentLike
);

dataRouter.post(
  "/sendChapterCommentDislike",
  passport.authenticate("jwt", { session: false }),
  dataController.sendChapterCommentDislike
);

dataRouter.post(
  "/sendMovieReplyLike",
  passport.authenticate("jwt", { session: false }),
  dataController.sendMovieReplyLike
);

dataRouter.post(
  "/sendMovieReplyDislike",
  passport.authenticate("jwt", { session: false }),
  dataController.sendMovieReplyDislike
);

dataRouter.post(
  "/sendChapterReplyLike",
  passport.authenticate("jwt", { session: false }),
  dataController.sendChapterReplyLike
);

dataRouter.post(
  "/sendChapterReplyDislike",
  passport.authenticate("jwt", { session: false }),
  dataController.sendChapterReplyDislike
);

dataRouter.post(
  "/deleteMovieComment",
  passport.authenticate("jwt", { session: false }),
  dataController.deleteMovieComment
);

dataRouter.post(
  "/deleteChapterComment",
  passport.authenticate("jwt", { session: false }),
  dataController.deleteChapterComment
);

dataRouter.post(
  "/deleteMovieAdminComment",
  passport.authenticate("jwt", { session: false }),
  dataController.deleteMovieAdminComment
);

dataRouter.post(
  "/deleteChapterAdminComment",
  passport.authenticate("jwt", { session: false }),
  dataController.deleteChapterAdminComment
);

dataRouter.post(
  "/deleteMovieReply",
  passport.authenticate("jwt", { session: false }),
  dataController.deleteMovieReply
);

dataRouter.post(
  "/deleteChapterReply",
  passport.authenticate("jwt", { session: false }),
  dataController.deleteChapterReply
);

dataRouter.post(
  "/deleteMovieAdminReply",
  passport.authenticate("jwt", { session: false }),
  dataController.deleteMovieAdminReply
);

dataRouter.post(
  "/deleteChapterAdminReply",
  passport.authenticate("jwt", { session: false }),
  dataController.deleteChapterAdminReply
);

export default dataRouter;
