import { Router } from "express";
import * as userController from "../controllers/user";

const userRouter = Router();

userRouter.post("/getAnnouncements", userController.getAnnouncements);

userRouter.post("/getAnnouncement", userController.getAnnouncement);

userRouter.post("/getPayments", userController.getPayments);

userRouter.get("/getStats", userController.getStats);

userRouter.post("/searchAnnouncements", userController.searchAnnouncements);

userRouter.post("/logAnnouncementVisit", userController.logAnnouncementVisit);

userRouter.post("/editUser", userController.editUser);

userRouter.post("/confirmEditEmail", userController.confirmEditEmail);

userRouter.post("/confirmEditPassword", userController.confirmEditPassword);

userRouter.post(
  "/resendConfirmEditEmailEmail",
  userController.resendConfirmEditEmailEmail
);

userRouter.post(
  "/resendConfirmEditPasswordEmail",
  userController.resendConfirmEditPasswordEmail
);

userRouter.post("/requestPayment", userController.requestPayment);

userRouter.post("/updatePaymentMethods", userController.updatePaymentMethods);

export default userRouter;
