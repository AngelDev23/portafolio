import User from "../models/User";
import Chat from "../models/Chat";
import Message from "../models/Message";
import validator from "validator";
import { v4 as uuidV4 } from "uuid";

export const getUser = async (req, res) => {
  const user = req.user;
  let remaining = null;
  if (user.temp) {
    remaining = (Date.parse(user.createdAt) + 86400 * 1000 - Date.now()) / 1000;
  }
  const formattedUser = {
    uuid: user.uuid,
    username: user.username,
    gender: user.gender,
    isTemp: user.temp,
    ...(!user.temp && { email: user.email }),
    ...(user.temp && { remaining: remaining }),
  };
  res.json({
    success: true,
    user: formattedUser,
  });
};

export const getUserAvatar = async (req, res) => {
  const { uuid } = req.body;
  if (!uuid) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  res.sendFile(
    `/media/users/avatars/${uuid}.jpeg`,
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

export const getChats = async (req, res) => {
  const user = req.user;
  const chats = await Chat.find({ uuid: user.chats });
  const formattedChats = await Promise.all(
    chats.map(async (chat) => {
      const chatUser = await User.findOne({
        uuid: chat.parents[0] !== user.uuid ? chat.parents[0] : chat.parents[1],
      });
      const newMessages = chatUser
        ? await Message.count({
            parent: chat.uuid,
            user: chatUser.uuid,
            readed: { $ne: user.uuid },
          }).limit(10)
        : 0;
      return {
        uuid: chat.uuid,
        type: chat.type,
        user: chatUser ? chatUser.uuid : "",
        username: chatUser
          ? chatUser.username === "Admin"
            ? "Obside Bot"
            : chatUser.username
          : "Usuario eliminado",
        newMessages: newMessages,
        lastMessage: new Date(chat.lastMessage).getTime(),
      };
    })
  );
  res.json({
    success: true,
    chats: formattedChats,
  });
};

export const getChat = async (req, res) => {
  const { uuid } = req.body;
  if (!uuid) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const chatUser = await User.findOne({ uuid: uuid });
    const user = req.user;
    let chat = await Chat.findOne({ parents: { $all: [uuid, user.uuid] } });
    let formattedChat = null;
    let isNew = false;
    if (!chat) {
      chat = await new Chat({
        uuid: uuidV4(),
        type: "PRIVATE",
        parents: [user.uuid, uuid],
      }).save();
      formattedChat = {
        uuid: chat.uuid,
        type: chat.type,
        user: chatUser ? chatUser.uuid : "",
        username: chatUser
          ? chatUser.username === "Admin"
            ? "Obside Bot"
            : chatUser.username
          : "Usuario eliminado",
        newMessages: 0,
        lastMessage: new Date(chat.lastMessage).getTime(),
      };
      isNew = true;
      await User.updateOne(
        { uuid: user.uuid },
        { $push: { chats: chat.uuid } }
      );
    }
    res.json({
      success: true,
      chat: chat.uuid,
      ...(isNew && { newChat: formattedChat }),
      isNew: isNew,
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
  const chats = req.user.chats;
  if (!chats.some((chat) => chat === uuid)) {
    res.json({
      error: true,
      message: "Chat not found",
    });
    return;
  }
  const chat = await Chat.findOne({ uuid: uuid });
  if (!chat) {
    res.json({
      error: true,
      message: "Chat not found",
    });
    return;
  }
  try {
    const user = req.user;
    const skip = page * 50 - 50;
    const messages = await Message.find({
      uuid: chat.messages,
      parent: chat.uuid,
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

export const editUser = async (req, res) => {
  const { uuid, username, email, password } = req.body;
  const avatar = req?.files?.avatar;
  if (!uuid || (!avatar && !username && !email && !password)) {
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
  const isUsernameValid =
    !username || validator.isLength(username, { min: 4, max: 16 });
  const isEmailValid = !email || validator.isEmail(email);
  const isPasswordValid = !password || validator.isLength(password, { min: 6 });
  if (!isAvatarValid || !isUsernameValid || !isEmailValid || !isPasswordValid) {
    res.json({
      error: true,
      message: "Invalid information",
    });
    return;
  }
  try {
    const user = req.user;
    if (avatar) {
      await avatar.mv(`media/users/avatars/${uuid}.jpeg`);
    }
    res.json({
      success: true,
    });
    await User.updateOne(
      { uuid: uuid },
      username && email && password
        ? {
            username: username,
            ...(!user.temp && { email: email, password: password }),
          }
        : username
        ? { username: username }
        : email && !user.temp
        ? { email: email }
        : password && !user.temp
        ? { password: password }
        : null
    );
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    console.log(error);
  }
};
