import { Router } from "express";
import * as messagesController from "../controllers/messages";
import passport from "passport";

const messagesRouter = Router();

messagesRouter.post(
  "/getMessageImage",
  passport.authenticate("jwt", { session: false }),
  messagesController.getMessageImage
);

export default messagesRouter;
