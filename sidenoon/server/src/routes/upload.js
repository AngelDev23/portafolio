import { Router } from "express";
import * as uploadController from "../controllers/upload";

const uploadRouter = Router();

uploadRouter.post("/uploadMovie", uploadController.uploadMovie);

uploadRouter.post("/createSerie", uploadController.createSerie);

uploadRouter.post("/createSeason", uploadController.createSeason);

uploadRouter.post("/uploadChapter", uploadController.uploadChapter);

uploadRouter.post("/editMovieFile", uploadController.editMovieFile);

uploadRouter.post("/editChapterFile", uploadController.editChapterFile);

export default uploadRouter;
