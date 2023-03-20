import app from "./app";
import "./socketio";
import "./handlers/database";
import "./handlers/chat";

const host = process.env.HOST;
const port = process.env.PORT;

app.listen(port, host, () => {
  console.log(
    `Obside Server has been successfully started on http://${host}:${port}`
  );
});
