import express from "express";
import cors from "cors";
import fileUpload from "express-fileupload";
import passport from "passport";
import "./handlers/auth";
import authRoute from "./routes/auth";
import usersRoute from "./routes/users";
import roomsRoute from "./routes/rooms";
import messagesRoute from "./routes/messages";

const app = express();

app.use(
  cors({
    origin: process.env.NODE_ENV !== "development" ? "https://obside.net" : "*",
  })
);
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

app.use("/users", usersRoute);

app.use("/rooms", roomsRoute);

app.use("/messages", messagesRoute);

export default app;
