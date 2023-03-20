import { Router } from "express";
import * as usersController from "../controllers/users";
import passport from "passport";

const usersRouter = Router();

usersRouter.post(
  "/getUser",
  passport.authenticate("jwt", { session: false }),
  usersController.getUser
);

usersRouter.post("/getUserAvatar", usersController.getUserAvatar);

usersRouter.get(
  "/getChats",
  passport.authenticate("jwt", { session: false }),
  usersController.getChats
);

usersRouter.post(
  "/getChat",
  passport.authenticate("jwt", { session: false }),
  usersController.getChat
);

usersRouter.post(
  "/getMessages",
  passport.authenticate("jwt", { session: false }),
  usersController.getMessages
);

usersRouter.post(
  "/editUser",
  passport.authenticate("jwt", { session: false }),
  usersController.editUser
);

export default usersRouter;
