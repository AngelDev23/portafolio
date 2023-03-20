import User from "../models/User";
import Room from "../models/Room";
import Message from "../models/Message";
import { useAdmin } from "../hooks/auth";
import io from "../socketio";
import validator from "validator";
import { v4 as uuid } from "uuid";

export const getRoom = async (req, res) => {
  const { uuid } = req.body;
  if (!uuid) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const room = await Room.findOne({ uuid: uuid });
    if (!room) {
      res.json({
        error: true,
        message: "Room not found",
      });
      return;
    }
    const formattedRoom = {
      uuid: room.uuid,
      name: room.name,
      description: room.description,
    };
    res.json({
      success: true,
      room: formattedRoom,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    console.log(error);
  }
};

export const getMessages = async (req, res) => {
  const { uuid, page } = req.body;
  if (!uuid || !page) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  const room = await Room.findOne({ uuid: uuid });
  if (!room) {
    res.json({
      error: true,
      message: "Room not found",
    });
    return;
  }
  try {
    const user = req.user;
    const skip = page * 50 - 50;
    const messages = await Message.find({
      messages: room.messages,
      parent: room.uuid,
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(50);
    const formattedMessages = await Promise.all(
      messages.map(async (message) => {
        const messageUser = await User.findOne({ uuid: message.user });
        return {
          uuid: message.uuid,
          user: messageUser ? messageUser.uuid : "",
          username: messageUser
            ? messageUser.username === "Admin"
              ? "Obside Bot"
              : messageUser.username
            : "Usuario eliminado",
          type: message.type,
          ...(message.type === "TEXT" && { message: message.message }),
          self: messageUser ? messageUser.uuid === user.uuid : false,
          createdAt: message.createdAt,
        };
      })
    );
    res.json({
      success: true,
      messages: formattedMessages,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    console.log(error);
  }
};

export const getRoomAvatar = async (req, res) => {
  const { uuid } = req.body;
  if (!uuid) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  res.sendFile(
    `/media/rooms/avatars/${uuid}.jpeg`,
    { root: "." },
    async (error) => {
      if (error) {
        res.status(400).end();
        return;
      } else {
        res.status(200).end();
        return;
      }
    }
  );
};

export const createRoom = async (req, res) => {
  const user = req.user;
  const isAdmin = useAdmin(user);
  if (!isAdmin) {
    res.status(401).send();
    return;
  }
  const avatar = req?.files?.avatar;
  const { name, description } = req.body;
  if (!avatar || !name || !description) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  const isAvatarValid =
    (avatar.mimetype === "image/jpeg" ||
      avatar.mimetype === "image/jpg" ||
      avatar.mimetype === "image/png" ||
      avatar.mimetype === "image/webp" ||
      avatar.mimetype === "image/gif") &&
    avatar.size / 1024 / 1024 <= 10;
  const isNameValid = validator.isLength(name, { min: 3, max: 20 });
  const isDescriptionValid = validator.isLength(description, {
    min: 1,
    max: 100,
  });
  if (!isAvatarValid || !isNameValid || !isDescriptionValid) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  try {
    const isNameRepeated = await Room.findOne({
      name: { $regex: `^${name}$`, $options: "i" },
    });
    if (isNameRepeated) {
      res.json({
        error: true,
        message: "Repeated name",
      });
      return;
    }
    const roomUUID = uuid();
    await avatar.mv(`media/rooms/avatars/${roomUUID}.jpeg`);
    const room = await new Room({
      uuid: roomUUID,
      name: name,
      description: description,
    }).save();
    const formattedRoom = {
      uuid: room.uuid,
      name: room.name,
      description: room.description,
    };
    io.emit("createRoom", {
      uuid: room.uuid,
      name: room.name,
      description: room.description,
      users: 0,
      lastMessage: new Date(room.lastMessage).getTime(),
    });
    res.json({
      success: true,
      room: formattedRoom,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    console.log(error);
  }
};

export const editRoom = async (req, res) => {
  const user = req.user;
  const isAdmin = useAdmin(user);
  if (!isAdmin) {
    res.status(401).send();
    return;
  }
  const { uuid, name, description } = req.body;
  const avatar = req?.files?.avatar;
  if (!uuid || (!avatar && !name && !description)) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  const isAvatarValid =
    !avatar ||
    ((avatar.mimetype === "image/jpeg" ||
      avatar.mimetype === "image/jpg" ||
      avatar.mimetype === "image/png" ||
      avatar.mimetype === "image/webp" ||
      avatar.mimetype === "image/gif") &&
      avatar.size / 1024 / 1024 <= 10);
  const isNameValid = !name || validator.isLength(name, { min: 3, max: 20 });
  const isDescriptionValid =
    !description ||
    validator.isLength(description, {
      min: 1,
      max: 100,
    });
  if (!isAvatarValid || !isNameValid || !isDescriptionValid) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  try {
    const roomExists = await Room.findOne({ uuid: uuid });
    if (!roomExists) {
      res.json({
        error: true,
        message: "Room not found",
      });
      return;
    }
    if (avatar) {
      await avatar.mv(`media/rooms/avatars/${uuid}.jpeg`);
    }
    const room = await Room.updateOne(
      { uuid: uuid },
      name && description
        ? { name: name, description: description }
        : name
        ? { name: name }
        : description
        ? { description: description }
        : null
    );
    io.emit("editRoom", {
      uuid: room.uuid,
      name: room.name,
      description: room.description,
      lastMessage: new Date(room.lastMessage).getTime(),
    });
    res.json({
      success: true,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    console.log(error);
  }
};

export const deleteRoom = async (req, res) => {
  const user = req.user;
  const isAdmin = useAdmin(user);
  if (!isAdmin) {
    res.status(401).send();
    return;
  }
  const { uuid } = req.body;
  if (!uuid) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const roomExists = await Room.findOne({ uuid: uuid });
    if (!roomExists) {
      res.json({
        error: true,
        message: "Room not found",
      });
      return;
    }
    await Room.deleteOne({ uuid: uuid });
    io.emit("deleteRoom", uuid);
    res.json({
      success: true,
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    console.log(error);
  }
};
