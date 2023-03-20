import { Router } from "express";
import * as roomsController from "../controllers/rooms";
import passport from "passport";

const roomsRouter = Router();

roomsRouter.post("/getRoom", roomsController.getRoom);

roomsRouter.post(
  "/getMessages",
  passport.authenticate("jwt", { session: false }),
  roomsController.getMessages
);

roomsRouter.post("/getRoomAvatar", roomsController.getRoomAvatar);

roomsRouter.post(
  "/createRoom",
  passport.authenticate("jwt", { session: false }),
  roomsController.createRoom
);

roomsRouter.post(
  "/editRoom",
  passport.authenticate("jwt", { session: false }),
  roomsController.editRoom
);

roomsRouter.post(
  "/deleteRoom",
  passport.authenticate("jwt", { session: false }),
  roomsController.deleteRoom
);

export default roomsRouter;
