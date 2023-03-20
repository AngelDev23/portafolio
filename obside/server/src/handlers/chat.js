import io from "../socketio";
import passportJwtSocketIo from "passport-jwt.socketio";
import { ExtractJwt } from "passport-jwt";
import User from "../models/User";
import Room from "../models/Room";
import Chat from "../models/Chat";
import Message from "../models/Message";
import validator from "validator";
import { v4 as uuidV4, v4 } from "uuid";
import fs from "fs";
import { getFileDetails } from "../utils/utils";

const options = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.SECRET_KEY,
};

const verify = async (jwt_payload, done) => {
  try {
    const user = await User.findOne({
      uuid: jwt_payload.uuid,
      password: jwt_payload.password,
    });
    if (!user) {
      return done(null, false);
    }
    return done(null, user.toObject());
  } catch (error) {
    console.log(error);
    return done(error, false);
  }
};

io.use(passportJwtSocketIo.authorize(options, verify));

let waitingUsers = [];
const randomChats = [];

setInterval(async () => {
  if (waitingUsers.length > 1) {
    const users = [];
    for (let i = 0; i < 2; i++) {
      const randomIndex = Math.floor(Math.random() * waitingUsers.length);
      users.push(waitingUsers[randomIndex]);
      waitingUsers.splice(randomIndex, 1);
    }
    waitingUsers = waitingUsers.map(
      (user) => user !== users[0] && user !== users[1]
    );
    const connectedSockets = Array.from(io.sockets.sockets.values()).map(
      (socket) => socket
    );
    const socket1 = connectedSockets.find(
      (socket) => socket.handshake.user.uuid === users[0]
    );
    const socket2 = connectedSockets.find(
      (socket) => socket.handshake.user.uuid === users[1]
    );
    const randomChat = await new Chat({
      uuid: uuidV4(),
      type: "RANDOM",
      parents: [socket1.handshake.user.uuid, socket2.handshake.user.uuid],
    }).save();
    randomChats.push({
      uuid: randomChat.uuid,
      user1: socket1.handshake.user,
      user2: socket2.handshake.user,
    });
    socket1.join(randomChat.uuid);
    socket2.join(randomChat.uuid);
    socket1.emit("randomChatFound", {
      chat: {
        newMessages: 0,
        ...randomChat.toObject(),
      },
    });
    socket2.emit("randomChatFound", {
      chat: {
        newMessages: 0,
        ...randomChat.toObject(),
      },
    });
  }
}, 1000);

io.on("connection", (socket) => {
  const user = socket.handshake.user;

  socket.join(user.uuid);

  socket.on("getRooms", async (callback) => {
    const rooms = await Room.find();
    const formattedRooms = rooms
      .map((room) => {
        const socketRoom = io.sockets.adapter.rooms.get(room.uuid) || [];
        const users = Array.from(socketRoom).map(
          (uuid) => io.sockets.sockets.get(uuid).handshake.user.uuid
        );
        return {
          uuid: room.uuid,
          name: room.name,
          description: room.description,
          users: users,
          lastMessage: new Date(room.lastMessage).getTime(),
        };
      })
      .sort(
        (firstEl, secondEl) => secondEl.users.length - firstEl.users.length
      );
    callback({
      success: true,
      rooms: formattedRooms,
    });
  });

  socket.on("getUsers", async (details, callback) => {
    const { uuid } = details;
    if (!uuid) {
      callback({
        error: true,
        message: "Insufficient information",
      });
      return;
    }
    const room = await Room.findOne({ uuid: uuid });
    if (!room) {
      callback({
        error: true,
        message: "Room not found",
      });
      return;
    }
    const socketRoom = io.sockets.adapter.rooms.get(room.uuid) || [];
    const users = Array.from(socketRoom).map(
      (uuid) => io.sockets.sockets.get(uuid).handshake.user
    );
    const formattedUsers = users.map((user) => ({
      uuid: user.uuid,
      username: user.username === "Admin" ? "Obside Bot" : user.username,
      gender: user.gender,
    }));
    callback({
      success: true,
      users: formattedUsers,
    });
  });

  socket.on("sendMessage", async (details, callback) => {
    const { uuid, mode, type, message, image } = details;
    if (!uuid || !mode || !type || (!message && !image)) {
      callback({
        error: true,
        message: "Insufficient information",
      });
      return;
    }
    const isModeValid =
      mode === "CHAT" || mode === "ROOM" || mode === "RANDOM_CHAT";
    const isTypeValid = type === "TEXT" || type === "IMAGE";
    const isMessageValid =
      !message || validator.isLength(message, { min: 1, max: 200 });
    const imageDetails = !image ? {} : getFileDetails(image);
    const isImageValid =
      !image ||
      ((imageDetails.mimetype === "image/jpeg" ||
        imageDetails.mimetype === "image/jpg" ||
        imageDetails.mimetype === "image/png" ||
        imageDetails.mimetype === "image/webp" ||
        imageDetails.mimetype === "image/gif") &&
        imageDetails.size / 1024 / 1024 <= 10);
    if (!isModeValid || !isTypeValid || !isMessageValid || !isImageValid) {
      callback({
        error: true,
        message: "Invalid information",
      });
      return;
    }
    const newMessageDetails = {
      uuid: uuidV4(),
      parent: mode !== "RANDOM_CHAT" ? uuid : "RANDOM_CHAT",
      user: user.uuid,
      type: type,
      ...(type === "TEXT" && { message: message }),
      createdAt: Date.now(),
    };
    try {
      if (type === "IMAGE") {
        fs.open(
          `media/images/${newMessageDetails.uuid}.jpeg`,
          "a",
          (error, fd) => {
            if (error) {
              callback({
                error: true,
                message: error,
              });
              return;
            }
            fs.write(fd, image, null, "Binary", () => {
              fs.close(fd);
            });
          }
        );
      }
      io.to(user.uuid).emit("addConfirmingMessage", {
        uuid: newMessageDetails.uuid,
        user: newMessageDetails.user,
        username: user.username === "Admin" ? "Obside Bot" : user.username,
        type: newMessageDetails.type,
        ...(type === "TEXT" && { message: newMessageDetails.message }),
        createdAt: newMessageDetails.createdAt,
        confirming: true,
      });
      let chat = null;
      if (mode === "CHAT" || mode === "RANDOM_CHAT") {
        chat = await Chat.findOne({ uuid: uuid });
        if (!chat) {
          socket.emit("removeMessage", newMessageDetails.uuid);
          callback({
            error: true,
            message: "Chat not found",
          });
          return;
        }
        const chatUsers = await User.find({ uuid: chat.parents });
        if (!chatUsers[0].chats.some((chat) => chat === chat.uuid)) {
          await User.updateOne(
            { uuid: chatUsers[0].uuid },
            { $push: { chats: chat.uuid } }
          );
        }
        if (
          chatUsers[1] &&
          !chatUsers[1].chats.some((chat) => chat === chat.uuid)
        ) {
          await User.updateOne(
            { uuid: chatUsers[1].uuid },
            { $push: { chats: chat.uuid } }
          );
        }
      }
      if (mode === "ROOM") {
        const room = await Room.findOne({ uuid: uuid });
        if (!room) {
          socket.emit("removeMessage", newMessageDetails.uuid);
          callback({
            error: true,
            message: "Room not found",
          });
          return;
        }
      }
      const newMessage = await new Message(newMessageDetails).save();
      if (mode === "CHAT" || mode === "RANDOM_CHAT") {
        await Chat.updateOne(
          { uuid: uuid },
          {
            $push: { messages: newMessage.uuid },
            $set: { lastMessage: Date.now() },
          }
        );
      }
      if (mode === "ROOM") {
        await Room.updateOne(
          { uuid: uuid },
          {
            $push: { messages: newMessage.uuid },
            $set: { lastMessage: Date.now() },
          }
        );
      }
      io.to(uuid).emit("addMessage", {
        uuid: newMessage.uuid,
        user: newMessage.user,
        username: user.username === "Admin" ? "Obside Bot" : user.username,
        type: newMessage.type,
        ...(type === "TEXT" && { message: newMessage.message }),
        createdAt: newMessage.createdAt,
      });
      if (mode === "CHAT" || mode === "RANDOM_CHAT") {
        io.to(
          chat.parents[0] !== user.uuid ? chat.parents[0] : chat.parents[1]
        ).emit("newMessage", {
          uuid: uuid,
          type: "CHAT",
          user: newMessage.user,
          username: user.username === "Admin" ? "Obside Bot" : user.username,
          lastMessage: Date.now(),
        });
      }
      if (mode === "RANDOM_CHAT") {
        const randomChat = randomChats.find(
          (randomChat) =>
            randomChat.user1.uuid === user.uuid ||
            randomChat.user2.uuid === user.uuid
        );
        if (!randomChat) {
          socket.emit("removeMessage", newMessageDetails.uuid);
          callback({
            error: true,
            message: "Random Chat not found",
          });
          return;
        }
        io.to(
          randomChat.user1.uuid !== user.uuid
            ? randomChat.user1.uuid
            : randomChat.user2.uuid
        ).emit("newMessage", {
          uuid: uuid,
          type: "RANDOM_CHAT",
          user: newMessage.user,
          username: user.username === "Admin" ? "Obside Bot" : user.username,
          lastMessage: Date.now(),
        });
      }
      callback({
        success: true,
      });
    } catch (error) {
      socket.emit("removeMessage", newMessageDetails.uuid);
      callback({
        error: true,
        message: error,
      });
      console.log(error);
    }
  });

  socket.on("readMessages", async (uuid) => {
    if (!uuid) {
      return;
    }
    await Message.updateMany(
      { parent: uuid, user: { $ne: user.uuid }, readed: { $ne: user.uuid } },
      { $push: { readed: user.uuid } }
    );
  });

  socket.on("joinChat", async (uuid, callback) => {
    if (!uuid) {
      callback({
        error: true,
        message: "Insufficient information",
      });
      return;
    }
    const chat = await Chat.findOne({ uuid: uuid });
    if (!chat) {
      callback({
        error: true,
        message: "Chat not found",
      });
      return;
    }
    socket.join(chat.uuid);
    callback({ success: true });
  });

  socket.on("leaveChat", async (uuid) => {
    if (!uuid) {
      return;
    }
    socket.leave(uuid);
  });

  socket.on("joinRoom", async (uuid, callback) => {
    if (!uuid) {
      callback({
        error: true,
        message: "Insufficient information",
      });
      return;
    }
    const room = await Room.findOne({ uuid: uuid });
    if (!room) {
      callback({
        error: true,
        message: "Room not found",
      });
      return;
    }
    socket.join(room.uuid);
    io.emit("joinRoom", {
      uuid: user.uuid,
      username: user.username === "Admin" ? "Obside Bot" : user.username,
      gender: user.gender,
      room: room.uuid,
    });
    callback({ success: true });
  });

  socket.on("leaveRoom", async (uuid) => {
    if (!uuid) {
      return;
    }
    socket.leave(uuid);
    io.emit("leaveRoom", { uuid: user.uuid, room: uuid });
  });

  socket.on("disconnect", async () => {
    for (const uuid of socket.rooms) {
      const room = await Room.findOne({ uuid: uuid });
      if (room) {
        io.emit("leaveRoom", { uuid: user.uuid, room: room.uuid });
      }
    }
    const randomChat = randomChats.find(
      (randomChat) =>
        randomChat.user1.uuid === user.uuid ||
        randomChat.user2.uuid === user.uuid
    );
    if (randomChat) {
      const connectedSockets = Array.from(io.sockets.sockets.values()).map(
        (socket) => socket
      );
      const lastUserSocket = connectedSockets.find(
        (socket) =>
          socket.handshake.user.uuid ===
          (randomChat.user1.uuid !== user.uuid
            ? randomChat.user1.uuid
            : randomChat.user2.uuid)
      );
      if (lastUserSocket) {
        lastUserSocket.emit("randomChatEnded");
      }
      randomChats.splice(randomChats.indexOf(randomChat), 1);
    }
  });

  socket.on("findRandomChat", async (callback) => {
    const randomChat = randomChats.find(
      (randomChat) =>
        randomChat.user1.uuid === user.uuid ||
        randomChat.user2.uuid === user.uuid
    );
    if (randomChat) {
      callback({
        error: true,
        message: "Already in random chat",
      });
      return;
    }
    waitingUsers.push(user.uuid);
    callback({
      success: true,
    });
  });

  socket.on("endRandomChat", async (callback) => {
    const randomChat = randomChats.find(
      (randomChat) =>
        randomChat.user1.uuid === user.uuid ||
        randomChat.user2.uuid === user.uuid
    );
    if (!randomChat) {
      callback({
        error: true,
        message: "Random Chat not found",
      });
      return;
    }
    const connectedSockets = Array.from(io.sockets.sockets.values()).map(
      (socket) => socket
    );
    const socket1 = connectedSockets.find(
      (socket) => socket.handshake.user.uuid === randomChat.user1.uuid
    );
    const socket2 = connectedSockets.find(
      (socket) => socket.handshake.user.uuid === randomChat.user2.uuid
    );
    socket1.emit("randomChatEnded");
    socket2.emit("randomChatEnded");
    randomChats.splice(randomChats.indexOf(randomChat), 1);
    callback({
      success: true,
    });
  });
});
