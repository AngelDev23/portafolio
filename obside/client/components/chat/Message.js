import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { updateImageView } from "../../store/actions";
import Image from "next/image";
import Markdown from "../utils/Markdown";
import { getUserAvatar } from "../../api/users";
import { getMessageImage } from "../../api/messages";

const Message = ({ details, type }) => {
  const dispatch = useDispatch();
  const {
    uuid,
    user,
    username,
    type: messageType,
    message,
    self,
    confirming,
  } = details;
  const [avatar, setAvatar] = useState("/");
  const [image, setImage] = useState("/");

  useEffect(() => {
    (async () => {
      const avatar = await getUserAvatar(user);
      setAvatar(avatar);
      if (messageType === "IMAGE") {
        const authToken = localStorage.getItem("authToken");
        const image = await getMessageImage(authToken, uuid);
        setImage(image);
      }
    })();
  }, []);

  const openImageView = () => {
    updateImageView(dispatch, image);
  };

  return self ? (
    <div
      className={`flex justify-end items-end space-x-2 ${
        confirming ? "opacity-60" : ""
      }`}
    >
      <div className="smmd:max-w-[50%] px-[0.7rem] py-2 bg-gray-200 shadow-card-4 text-[0.9rem] break-words rounded-[0.75rem]">
        {messageType === "TEXT" ? (
          <Markdown text={message} />
        ) : messageType === "IMAGE" ? (
          <img
            className="w-full max-h-[210px] mt-1 bg-gray-300 rounded-md cursor-pointer"
            src={image}
            alt=""
            onClick={openImageView}
          />
        ) : null}
      </div>
      <div className="relative shrink-0 w-[30px] h-[30px] rounded-full bg-gray-300 border border-black/5">
        {avatar !== "/" ? (
          <Image
            className="rounded-full"
            src={avatar}
            alt=""
            layout="fill"
            objectFit="cover"
          />
        ) : null}
      </div>
    </div>
  ) : type === "CHAT" || type === "RANDOM_CHAT" ? (
    <div className="flex items-end space-x-2">
      <div className="relative shrink-0 w-[30px] h-[30px] rounded-full bg-gray-300 border border-black/5">
        {avatar !== "/" ? (
          <Image
            className="rounded-full"
            src={avatar}
            alt=""
            layout="fill"
            objectFit="cover"
          />
        ) : null}
      </div>
      <div className="smmd:max-w-[50%] px-[0.7rem] py-2 bg-default-200 shadow-card-4 text-[0.9rem] break-words rounded-[0.75rem]">
        {messageType === "TEXT" ? (
          <Markdown text={message} />
        ) : messageType === "IMAGE" ? (
          <img
            className="w-full max-h-[210px] mt-1 bg-gray-300 rounded-md cursor-pointer"
            src={image}
            alt=""
            onClick={openImageView}
          />
        ) : null}
      </div>
    </div>
  ) : type === "ROOM" ? (
    <div className="flex items-end space-x-2">
      <div className="relative shrink-0 w-[30px] h-[30px] rounded-full bg-gray-300 border border-black/5">
        {avatar !== null ? (
          <Image
            className="rounded-full"
            src={avatar}
            alt=""
            layout="fill"
            objectFit="cover"
          />
        ) : null}
      </div>
      <div className="flex flex-col smmd:max-w-[50%] px-[0.7rem] py-2 bg-default-200 shadow-card-4 break-words rounded-[0.75rem]">
        <span className="text-[0.8rem] font-semibold min-w-[130px]">
          {username}
        </span>
        <p className="text-[0.9rem]">
          {messageType === "TEXT" ? (
            <Markdown text={message} />
          ) : messageType === "IMAGE" ? (
            <img
              className="w-full max-h-[210px] mt-1 bg-gray-300 rounded-md cursor-pointer"
              src={image}
              alt=""
              onClick={openImageView}
            />
          ) : null}
        </p>
      </div>
    </div>
  ) : null;
};

export default Message;
