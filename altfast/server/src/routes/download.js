import { Router } from "express";
import * as downloadController from "../controllers/download";

const downloadRouter = Router();

downloadRouter.get("/:token/:uuid", downloadController.download);

downloadRouter.get("/private/:token/:uuid", downloadController.privateDownload);

export default downloadRouter;
