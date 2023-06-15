import { Router } from "express";
import * as uploadsController from "../controllers/uploads";

const uploadsRouter = Router();

uploadsRouter.post("/", uploadsController.getUploads);

uploadsRouter.post("/checkMovie", uploadsController.checkMovie);

uploadsRouter.post("/checkSerie", uploadsController.checkSerie);

uploadsRouter.post("/checkSeason", uploadsController.checkSeason);

uploadsRouter.post("/checkChapter", uploadsController.checkChapter);

uploadsRouter.post("/search", uploadsController.searchUploads);

uploadsRouter.post("/getMovie", uploadsController.getMovie);

uploadsRouter.post("/getSerie", uploadsController.getSerie);

uploadsRouter.post("/getSeason", uploadsController.getSeason);

uploadsRouter.post("/getChapter", uploadsController.getChapter);

uploadsRouter.post("/getSeasonsCount", uploadsController.getSeasonsCount);

uploadsRouter.post("/getChaptersCount", uploadsController.getChaptersCount);

uploadsRouter.post("/editMovie", uploadsController.editMovie);

uploadsRouter.post("/editSerie", uploadsController.editSerie);

uploadsRouter.post("/editSeason", uploadsController.editSeason);

uploadsRouter.post("/editChapter", uploadsController.editChapter);

uploadsRouter.post("/deleteMovie", uploadsController.deleteMovie);

uploadsRouter.post("/deleteSerie", uploadsController.deleteSerie);

uploadsRouter.post("/deleteSeason", uploadsController.deleteSeason);

uploadsRouter.post("/deleteChapter", uploadsController.deleteChapter);

export default uploadsRouter;
