import { Router } from "express";
import * as reportsController from "../controllers/reports";
import passport from "passport";
import checkAdmin from "../middlewares/checkAdmin";

const reportsRouter = Router();

reportsRouter.post(
  "/getReports",
  passport.authenticate("jwt", { session: false }),
  checkAdmin,
  reportsController.getReports
);

reportsRouter.post(
  "/searchReports",
  passport.authenticate("jwt", { session: false }),
  checkAdmin,
  reportsController.searchReports
);

reportsRouter.post("/sendDownloadReport", reportsController.sendDownloadReport);

reportsRouter.post(
  "/confirmDownloadReport",
  passport.authenticate("jwt", { session: false }),
  checkAdmin,
  reportsController.confirmDownloadReport
);

reportsRouter.post(
  "/dismissDownloadReport",
  passport.authenticate("jwt", { session: false }),
  checkAdmin,
  reportsController.dismissDownloadReport
);

reportsRouter.post(
  "/revertDownloadReport",
  passport.authenticate("jwt", { session: false }),
  checkAdmin,
  reportsController.revertDownloadReport
);

export default reportsRouter;
