import express from "express";
import fileUpload from "express-fileupload";
import passport from "passport";
import "./handlers/auth";
import "./config";
import authRoute from "./routes/auth";
import usersRoute from "./routes/users";
import dataRoute from "./routes/data";
import adminRoute from "./routes/admin";
import searchsRoute from "./routes/searchs";
import errorsRoute from "./routes/errors";
import logsRoute from "./routes/logs";
import uploadRoute from "./routes/upload";
import uploadsRoute from "./routes/uploads";
import fileRoute from "./routes/file";
import development from "./development";

const app = express();

if (process.env.NODE_ENV === "development") {
  development(app);
}

app.use(express.json());
app.use(express.static("public"));
app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "/tmp/",
  })
);
app.use(passport.initialize());

app.use("/auth", authRoute);

app.use("/users", passport.authenticate("jwt", { session: false }), usersRoute);

app.use("/data", dataRoute);

app.use("/admin", adminRoute);

app.use(
  "/searchs",
  passport.authenticate("jwt", { session: false }),
  searchsRoute
);

app.use(
  "/errors",
  passport.authenticate("jwt", { session: false }),
  errorsRoute
);

app.use("/logs", logsRoute);

app.use(
  "/upload",
  passport.authenticate("jwt", { session: false }),
  uploadRoute
);

app.use(
  "/uploads",
  passport.authenticate("jwt", { session: false }),
  uploadsRoute
);

app.use(
  "/file",
  (req, res, next) => {
    if (
      req.headers.processsecretkey &&
      req.headers.processsecretkey !== "undefined" &&
      req.headers.processsecretkey !== "null" &&
      req.headers.processsecretkey === process.env.PROCESS_SECRET_KEY
    ) {
      next();
    } else {
      res.status(400).end();
    }
  },
  fileRoute
);

export default app;
