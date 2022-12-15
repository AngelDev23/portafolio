import { Router } from "express";
import * as adminController from "../controllers/admin";
import passport from "passport";
import checkAdmin from "../middlewares/checkAdmin";

const adminRouter = Router();

adminRouter.get("/getDownloadIDS", adminController.getDownloadIDS);

adminRouter.post(
  "/getUsers",
  passport.authenticate("jwt", { session: false }),
  checkAdmin,
  adminController.getUsers
);

adminRouter.post(
  "/getUser",
  passport.authenticate("jwt", { session: false }),
  checkAdmin,
  adminController.getUser
);

adminRouter.get(
  "/getStats",
  passport.authenticate("jwt", { session: false }),
  checkAdmin,
  adminController.getStats
);

adminRouter.post(
  "/getPayments",
  passport.authenticate("jwt", { session: false }),
  checkAdmin,
  adminController.getPayments
);

adminRouter.post(
  "/searchUsers",
  passport.authenticate("jwt", { session: false }),
  checkAdmin,
  adminController.searchUsers
);

adminRouter.post(
  "/editUser",
  passport.authenticate("jwt", { session: false }),
  checkAdmin,
  adminController.editUser
);

adminRouter.post(
  "/deleteUser",
  passport.authenticate("jwt", { session: false }),
  checkAdmin,
  adminController.deleteUser
);

adminRouter.post(
  "/createAnnouncement",
  passport.authenticate("jwt", { session: false }),
  checkAdmin,
  adminController.createAnnouncement
);

adminRouter.post(
  "/editAnnouncement",
  passport.authenticate("jwt", { session: false }),
  checkAdmin,
  adminController.editAnnouncement
);

adminRouter.post(
  "/deleteAnnouncement",
  passport.authenticate("jwt", { session: false }),
  checkAdmin,
  adminController.deleteAnnouncement
);

adminRouter.post(
  "/completePayment",
  passport.authenticate("jwt", { session: false }),
  checkAdmin,
  adminController.completePayment
);

adminRouter.post(
  "/deletePayment",
  passport.authenticate("jwt", { session: false }),
  checkAdmin,
  adminController.deletePayment
);

export default adminRouter;
