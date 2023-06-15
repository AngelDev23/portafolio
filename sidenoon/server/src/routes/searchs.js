import { Router } from "express";
import * as searchsController from "../controllers/searchs";

const searchsRouter = Router();

searchsRouter.post("/", searchsController.getSearchs);

searchsRouter.post("/search", searchsController.searchSearchs);

searchsRouter.post("/delete", searchsController.deleteSearch);

export default searchsRouter;
