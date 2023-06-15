import { createServer } from "http";
import { Server } from "socket.io";

const socketio = createServer();
const io = new Server(socketio, {
  path: "/socket/",
  serveClient: false,
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST"],
  },
});

const socketHost = process.env.SOCKET_HOST;
const socketPort = process.env.SOCKET_PORT;

socketio.listen(socketPort, socketHost, () => {
  console.log(
    `SocketIO is now listening in http://${socketHost}:${socketPort}`
  );
});

export default io;
