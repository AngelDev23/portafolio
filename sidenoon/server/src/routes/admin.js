import { Router } from "express";
import passport from "passport";
import * as adminController from "../controllers/admin";

const adminRouter = Router();

adminRouter.get("/getMediaIDS", adminController.getMediaIDS);

adminRouter.get(
  "/getStats",
  passport.authenticate("jwt", { session: false }),
  adminController.getStats
);

export default adminRouter;
