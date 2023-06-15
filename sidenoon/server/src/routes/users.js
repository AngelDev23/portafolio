import { Router } from "express";
import * as usersController from "../controllers/users";

const usersRouter = Router();

usersRouter.post("/", usersController.getUsers);

usersRouter.post("/checkUser", usersController.checkUser);

usersRouter.post("/search", usersController.searchUsers);

usersRouter.post("/getUser", usersController.getUser);

usersRouter.get("/getProfile", usersController.getProfile);

usersRouter.get("/getContinueWatching", usersController.getContinueWatching);

usersRouter.post("/logMovieHistory", usersController.logMovieHistory);

usersRouter.post("/logChapterHistory", usersController.logChapterHistory);

usersRouter.post("/edit", usersController.editUser);

usersRouter.post("/confirmEdit", usersController.confirmEdit);

usersRouter.post(
  "/resendEditConfirmationEmail",
  usersController.resendEditConfirmationEmail
);

usersRouter.post("/delete", usersController.deleteUser);

export default usersRouter;
