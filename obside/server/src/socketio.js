import { createServer } from "http";
import { Server } from "socket.io";

const socketio = createServer();
const io = new Server(socketio, {
  path: "/socket/",
  serveClient: false,
  cors: {
    origin: process.env.SOCKET_ORIGIN,
    methods: ["GET", "POST"],
  },
});

const socketHost = process.env.SOCKET_HOST;
const socketPort = process.env.SOCKET_PORT;

socketio.listen(socketPort, socketHost, () => {
  console.log(
    `SocketIO has been successfully started on http://${socketHost}:${socketPort}`
  );
});

export default io;
