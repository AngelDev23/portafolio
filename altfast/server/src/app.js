import express from "express";
import cors from "cors";
import fileUpload from "express-fileupload";
import passport from "passport";
import "./handlers/auth";
import authRoute from "./routes/auth";
import userRoute from "./routes/user";
import filesRoute from "./routes/files";
import downloadRoute from "./routes/download";
import reportsRoute from "./routes/reports";
import adminRoute from "./routes/admin";
import logsRoute from "./routes/logs";

const app = express();

app.use(
  cors({
    origin:
      process.env.NODE_ENV !== "development" ? "https://altfast.net" : "*",
  })
);
app.use(express.json());
app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "/tmp/",
  })
);
app.use(passport.initialize());

app.use("/auth", authRoute);

app.use("/user", passport.authenticate("jwt", { session: false }), userRoute);

app.use("/files", filesRoute);

app.use("/download", downloadRoute);

app.use("/reports", reportsRoute);

app.use("/admin", adminRoute);

app.use("/logs", logsRoute);

export default app;
