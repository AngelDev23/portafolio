import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { sendAlert } from "../../store/actions";
import Image from "next/image";
import { useRouter } from "next/router";
import { getUserAvatar, getChat } from "../../api/users";
import { CgBoy, CgGirl, CgSmileNoMouth } from "react-icons/cg";
import { BiMessage } from "react-icons/bi";

const User = ({ details, dispatch, router, setChats }) => {
  const { uuid, username, gender, self } = details;
  const [avatar, setAvatar] = useState("/");

  useEffect(() => {
    (async () => {
      const avatar = await getUserAvatar(uuid);
      setAvatar(avatar);
    })();
  }, []);

  const openChat = async () => {
    const authToken = localStorage.getItem("authToken");
    const data = await getChat(authToken, uuid);
    const success = data.success;
    const error = data.error;
    if (success) {
      const isNew = data.isNew;
      if (isNew) {
        const newChat = data.newChat;
        setChats((chats) => [newChat, ...chats]);
      }
      const chat = data.chat;
      router.push(`/chat?chat=${chat}`);
    }
    if (error) {
      sendAlert(
        dispatch,
        "ERROR",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  return (
    <div className="flex justify-between items-center space-x-4 px-4 py-3 shadow-inner">
      <div className="flex items-center space-x-2">
        <div className="relative shrink-0 w-[35px] h-[35px] rounded-full bg-gray-300 shadow-image-1">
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
        <div
          className={`flex items-center space-x-1 w-[117px] ${
            gender === "MALE"
              ? "text-cyan-500"
              : gender === "FEMALE"
              ? "text-pink-500"
              : gender === "OTHER"
              ? "text-red-500"
              : ""
          }`}
        >
          <span className="text-sm font-semibold">{username}</span>
          {
            {
              MALE: <CgBoy size={22} />,
              FEMALE: <CgGirl size={22} />,
              OTHER: <CgSmileNoMouth size={22} />,
            }[gender]
          }
        </div>
      </div>
      {!self ? (
        <button className="flex items-center space-x-1" onClick={openChat}>
          <BiMessage size={20} />
        </button>
      ) : (
        <div className="w-[20px] h-[20px]" />
      )}
    </div>
  );
};

const Users = ({
  users,
  setChats,
  setUsers,
  socket,
  userUUID,
  closeRoomUsers,
}) => {
  const dispatch = useDispatch();
  const router = useRouter();

  useEffect(() => {
    if (socket) {
      socket.on("joinRoom", handleJoinRoom);
      socket.on("leaveRoom", handleLeaveRoom);
      return () => {
        socket.off("joinRoom", handleJoinRoom);
        socket.off("leaveRoom", handleLeaveRoom);
      };
    }
  }, [socket]);

  const handleJoinRoom = (data) => {
    const { uuid, username, gender } = data;
    setUsers((users) => [
      ...users,
      { uuid: uuid, username: username, gender: gender, self: false },
    ]);
  };

  const handleLeaveRoom = (data) => {
    const { uuid } = data;
    setUsers((users) =>
      users.filter((user) => {
        let userMatched = false;
        if (!userMatched && user.uuid === uuid) {
          userMatched = true;
          return false;
        }
        return true;
      })
    );
  };

  const handleClick = (event) => {
    if (event.nodeName === "BUTTON") {
      closeRoomUsers();
    }
  };

  return (
    <div
      className="flex flex-col h-full bg-white rounded-l-md shadow-card-2 overflow-y-auto select-none"
      onClick={handleClick}
    >
      {users
        .reduce((previousValue, currentValue) => {
          if (!previousValue.some((user) => user.uuid === currentValue.uuid)) {
            return [...previousValue, currentValue];
          } else {
            return previousValue;
          }
        }, [])
        .map((user) => (
          <User
            details={user}
            dispatch={dispatch}
            router={router}
            setChats={setChats}
            key={user.uuid}
          />
        ))}
    </div>
  );
};

export default Users;
