import { Router } from "express";
import * as fileController from "../controllers/file";

const fileRouter = Router();

fileRouter.post("/getObject", fileController.getObject);

fileRouter.post("/uploadObject", fileController.uploadObject);

fileRouter.post("/deleteObject", fileController.deleteObject);

fileRouter.post("/deleteFolder", fileController.deleteFolder);

export default fileRouter;
