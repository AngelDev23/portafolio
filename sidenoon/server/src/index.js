import "./handlers/database";
import "./socketio";
import app from "./app";

const host = process.env.HOST;
const port = process.env.PORT;

app.listen(port, host, () => {
  console.log(`Sidenoon Server is now listening in http://${host}:${port}`);
});
