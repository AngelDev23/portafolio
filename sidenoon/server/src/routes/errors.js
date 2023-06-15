import { Router } from "express";
import * as errorsController from "../controllers/errors";

const errorsRouter = Router();

errorsRouter.post("/", errorsController.getErrors);

errorsRouter.post("/search", errorsController.searchErrors);

errorsRouter.post("/delete", errorsController.deleteError);

export default errorsRouter;
