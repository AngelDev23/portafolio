import { useEffect, useState, useRef } from "react";
import { useDispatch } from "react-redux";
import { sendAlert, updateSendImage } from "../../store/actions";
import { IoSendOutline } from "react-icons/io5";
import { CgSpinner } from "react-icons/cg";

const SendImage = ({ details, style }) => {
  const dispatch = useDispatch();
  const [chat, setChat] = useState();
  const [type, setType] = useState();
  const [socket, setSocket] = useState();
  const [imageFile, setImageFile] = useState();
  const [image, setImage] = useState("/");
  const [isSubmitting, setSubmitting] = useState(false);
  const sendImageButtonRef = useRef();

  useEffect(() => {
    setChat(details.chat);
    setType(details.type);
    setSocket(details.socket);
    setImageFile(details.imageFile);
    setImage(URL.createObjectURL(details.imageFile));
  }, []);

  const sendImage = async () => {
    setSubmitting(true);
    const message = {
      uuid: chat,
      mode: type,
      type: "IMAGE",
      image: imageFile,
    };
    const data = await new Promise((resolve) => {
      socket.emit("sendMessage", message, (data) => {
        resolve(data);
      });
    });
    const success = data.success;
    const error = data.error;
    if (success) {
      updateSendImage(dispatch);
      if (type === "CHAT") {
        details.setChats((chats) =>
          chats.map((currentChat) => {
            if (currentChat.uuid === chat.uuid) {
              currentChat.lastMessage = Date.now();
            }
            return currentChat;
          })
        );
      }
      if (type === "ROOM") {
        details.setRooms((rooms) =>
          rooms.map((currentRoom) => {
            if (currentRoom.uuid === chat.uuid) {
              currentRoom.lastMessage = Date.now();
            }
            return currentRoom;
          })
        );
      }
    }
    if (error) {
      sendAlert(
        dispatch,
        "ERROR",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        3
      );
      setSubmitting(false);
    }
  };

  return (
    <div
      className="flex flex-col bg-white h-full m-6 p-6 shadow-card-1 rounded-md duration-300 select-none"
      style={style}
    >
      <img
        className="bg-gray-300 ring-1 ring-black/5 shadow-card-2 rounded-md"
        src={image}
        alt=""
        style={{ height: "calc(100% - 55.98px)" }}
      />
      <button
        className="button mt-4"
        onClick={sendImage}
        disabled={isSubmitting}
        ref={sendImageButtonRef}
      >
        {!isSubmitting ? (
          <IoSendOutline size={24} />
        ) : (
          <CgSpinner className="animate-spin" size={24} />
        )}
        <span className="text-sm font-bold uppercase">Enviar</span>
      </button>
    </div>
  );
};

export default SendImage;
