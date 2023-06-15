import { Router } from "express";
import * as logsController from "../controllers/logs";

const logsRouter = Router();

logsRouter.post("/logVisit", logsController.logVisit);

logsRouter.post("/logError", logsController.logError);

export default logsRouter;
