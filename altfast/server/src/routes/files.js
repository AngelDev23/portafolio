import { Router } from "express";
import * as filesController from "../controllers/files";
import passport from "passport";
import optionalAuthenticate from "../middlewares/optionalAuthenticate";

const filesRouter = Router();

filesRouter.post(
  "/getFiles",
  passport.authenticate("jwt", { session: false }),
  filesController.getFiles
);

filesRouter.post("/getFileInfo", filesController.getFileInfo);

filesRouter.post(
  "/getFileDownloadToken",
  optionalAuthenticate,
  filesController.getFileDownloadToken
);

filesRouter.post(
  "/createFolder",
  passport.authenticate("jwt", { session: false }),
  filesController.createFolder
);

filesRouter.post(
  "/uploadFiles",
  passport.authenticate("jwt", { session: false }),
  filesController.uploadFiles
);

filesRouter.post(
  "/uploadFolder",
  passport.authenticate("jwt", { session: false }),
  filesController.uploadFolder
);

filesRouter.post(
  "/toggleFolderLink",
  passport.authenticate("jwt", { session: false }),
  filesController.toggleFolderLink
);

filesRouter.post(
  "/toggleFileLink",
  passport.authenticate("jwt", { session: false }),
  filesController.toggleFileLink
);

filesRouter.post(
  "/disableFoldersAndFilesLinks",
  passport.authenticate("jwt", { session: false }),
  filesController.disableFoldersAndFilesLinks
);

filesRouter.post(
  "/deleteFolder",
  passport.authenticate("jwt", { session: false }),
  filesController.deleteFolder
);

filesRouter.post(
  "/deleteFile",
  passport.authenticate("jwt", { session: false }),
  filesController.deleteFile
);

filesRouter.post(
  "/deleteFoldersAndFiles",
  passport.authenticate("jwt", { session: false }),
  filesController.deleteFoldersAndFiles
);

filesRouter.post(
  "/emptyTrash",
  passport.authenticate("jwt", { session: false }),
  filesController.emptyTrash
);

filesRouter.post(
  "/recoverFolder",
  passport.authenticate("jwt", { session: false }),
  filesController.recoverFolder
);

filesRouter.post(
  "/recoverFile",
  passport.authenticate("jwt", { session: false }),
  filesController.recoverFile
);

filesRouter.post(
  "/recoverFoldersAndFiles",
  passport.authenticate("jwt", { session: false }),
  filesController.recoverFoldersAndFiles
);

export default filesRouter;
