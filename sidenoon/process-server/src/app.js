import express from "express";
import "./config";
import fileUpload from "express-fileupload";
import processRoute from "./routes/process";
import development from "./development";

const app = express();

if (process.env.NODE_ENV === "development") {
  development(app);
}

app.use(express.json());
app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "/tmp/",
  })
);

app.use("/process", processRoute);

export default app;
