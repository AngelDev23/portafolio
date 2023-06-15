import { Router } from "express";
import * as processController from "../controllers/process";

const processRouter = Router();

processRouter.post("/processMedia", processController.processMedia);

export default processRouter;
