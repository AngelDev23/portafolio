import Chat from "../models/Chat";
import Room from "../models/Room";
import Message from "../models/Message";

export const getMessageImage = async (req, res) => {
  const { uuid } = req.body;
  if (!uuid) {
    res.json({
      error: true,
      message: "Insufficient information",
    });
    return;
  }
  try {
    const message = await Message.findOne({ uuid: uuid });
    if (!message) {
      res.json({
        error: true,
        message: "Message not found",
      });
      return;
    }
    const user = req.user;
    const isRoomMessage = await Room.findOne({ uuid: message.parent });
    const chat = await Chat.findOne({ uuid: message.parent });
    const canAccessChat = chat && chat.parents.includes(user.uuid);
    const canAccess =
      user.roles.includes("ADMIN") || canAccessChat || isRoomMessage;
    if (!canAccess) {
      res.status(400).end();
      return;
    }
    res.sendFile(`/media/images/${uuid}.jpeg`, { root: "." }, async (error) => {
      if (error) {
        res.status(400).end();
        return;
      } else {
        res.status(200).end();
        return;
      }
    });
  } catch (error) {
    res.json({
      error: true,
      message: error,
    });
    console.log(error);
  }
};
