import { io } from "socket.io-client";

const socketInstance = (authToken) => {
  const socket = io(process.env.SOCKET_URL, {
    extraHeaders: {
      Authorization: authToken,
    },
  });
  return socket;
};

export { socketInstance };
