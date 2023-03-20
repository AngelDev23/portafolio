import { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { sendAlert } from "../store/actions";
import { useRouter } from "next/router";
import { io } from "socket.io-client";
import RandomChat from "../components/chat/RandomChat";
import PrivateMessages from "../components/chat/PrivateMessages";
import Rooms from "../components/chat/Rooms";
import UserInfo from "../components/chat/UserInfo";
import ChatBox from "../components/chat/ChatBox";
import Users from "../components/chat/Users";
import Drawer from "../components/utils/Drawer";
import Error404 from "./404.js";
import useBreakpoint from "../hooks/useBreakpoint";
import { getUser, getChats } from "../api/users";
import { getRooms, getUsers } from "../api/rooms";

const Chat = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isLogged = state.profile.logged;
  const [isLoading, setLoading] = useState(true);
  const [isChecking, setChecking] = useState(true);
  const isRouterReady = router.isReady;
  const { chat: chatUUID } = router.query;
  const [chatExists, setChatExists] = useState(true);
  const [chats, setChats] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [chat, setChat] = useState(false);
  const [randomChat, setRandomChat] = useState();
  const [type, setType] = useState();
  const [users, setUsers] = useState([]);
  const [socket, setSocket] = useState();
  const [user, setUser] = useState();
  const [isShowRoomUsers, setShowRoomUsers] = useState(false);
  const leftColumnRef = useRef();
  const userInfoRef = useRef();
  const randomChatRef = useRef();
  const messagesColumn = useRef();
  const [privateMessagesHeight, setPrivateMessagesHeight] = useState(0);
  const [roomsHeight, setRoomsHeight] = useState(0);
  const isLMDBreakpoint = useBreakpoint(950);

  useEffect(() => {
    if (!isLogged) {
      router.push("/join");
    }
  }, []);

  useEffect(() => {
    if (isLogged) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const socket = io(process.env.SOCKET_URL, {
          path: "/socket/",
          extraHeaders: {
            Authorization: authToken,
          },
        });
        setSocket(socket);
        const chatsData = await getChats(authToken);
        const userData = await getUser(authToken);
        const success = chatsData.success && userData.success;
        const error = chatsData.error || userData.error;
        if (success) {
          const roomsData = await getRooms(socket);
          if (roomsData.success) {
            const chats = chatsData.chats;
            const rooms = roomsData.rooms;
            const user = userData.user;
            setChats(chats);
            setRooms(rooms);
            setUser(user);
            setLoading(false);
          }
          if (roomsData.error) {
            sendAlert(
              dispatch,
              "ERROR",
              "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
              5
            );
            return;
          }
        }
        if (error) {
          sendAlert(
            dispatch,
            "ERROR",
            "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
            5
          );
        }
      })();
    }
  }, []);

  useEffect(() => {
    (async () => {
      if (!isLoading && isLogged && isRouterReady) {
        if (chat) {
          if (type === "ROOM") {
            socket.emit("leaveRoom", chat.uuid);
          } else {
            socket.emit(
              "leaveChat",
              type !== "RANDOM_CHAT" ? chat.uuid : randomChat.uuid
            );
          }
        }
        if (chatUUID) {
          const type = chatUUID !== "random" ? "CHAT" : "RANDOM_CHAT";
          const chat = chats.find((chat) => chat.uuid === chatUUID);
          const room = rooms.find((room) => room.uuid === chatUUID);
          if (chat || chatUUID === "random") {
            if ((type !== "RANDOM_CHAT" && chat) || randomChat) {
              const data = await new Promise((resolve) =>
                socket.emit(
                  "joinChat",
                  type !== "RANDOM_CHAT" ? chat.uuid : randomChat.uuid,
                  (data) => {
                    resolve(data);
                  }
                )
              );
              const error = data.error;
              if (error) {
                sendAlert(
                  dispatch,
                  "ERROR",
                  "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
                  5
                );
                return;
              }
            }
            setChatExists(true);
            setType(chatUUID !== "random" ? "CHAT" : "RANDOM_CHAT");
            setChat(chatUUID !== "random" ? chat : true);
            setChecking(false);
            return;
          }
          if (room) {
            setChatExists(true);
            const data = await new Promise((resolve) =>
              socket.emit("joinRoom", room.uuid, (data) => {
                resolve(data);
              })
            );
            const success = data.success;
            const error = data.error;
            if (success) {
              setType("ROOM");
              setChat(room);
              (async () => {
                const data = await getUsers(socket, room.uuid);
                const success = data.success;
                if (success) {
                  const users = data.users;
                  setUsers(
                    users.map((currentUser) => {
                      currentUser.self = currentUser.uuid === user.uuid;
                      return currentUser;
                    })
                  );
                }
              })();
              setChecking(false);
              return;
            }
            if (error) {
              sendAlert(
                dispatch,
                "ERROR",
                "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
                5
              );
              return;
            }
          }
          setChatExists(false);
        }
        setType();
        setChat(false);
        setChecking(false);
      }
    })();
  }, [isLoading, isRouterReady, chatUUID]);

  useEffect(() => {
    if (isLogged && socket) {
      socket.on("newMessage", handleNewMessage);
      socket.on("joinRoom", handleJoinRoom);
      socket.on("leaveRoom", handleLeaveRoom);
      socket.on("createRoom", handleCreateRoom);
      socket.on("editRoom", handleEditRoom);
      socket.on("deleteRoom", handleDeleteRoom);
      socket.io.on("reconnect", handleReconnect);
      return () => {
        socket.off("newMessage", handleNewMessage);
        socket.off("joinRoom", handleJoinRoom);
        socket.off("leaveRoom", handleLeaveRoom);
        socket.off("createRoom", handleCreateRoom);
        socket.off("editRoom", handleEditRoom);
        socket.off("deleteRoom", handleDeleteRoom);
        socket.io.off("reconnect", handleReconnect);
      };
    }
  }, [socket, chat, chats, rooms]);

  useEffect(() => {
    if (socket) {
      return () => {
        socket.disconnect();
      };
    }
  }, [socket]);

  const handleNewMessage = (message) => {
    const { type } = message;
    if (type === "CHAT") {
      const { uuid, user, username, lastMessage } = message;
      if (!chats.some((chat) => chat.uuid === uuid)) {
        setChats((chats) => [
          {
            uuid: uuid,
            user: user,
            username: username,
            newMessages: uuid !== chatUUID ? 1 : 0,
            lastMessage: lastMessage,
          },
          ...chats,
        ]);
      } else {
        setChats((chats) =>
          chats.map((currentChat) => {
            if (currentChat.uuid === uuid) {
              if (uuid !== chatUUID) {
                if (currentChat.newMessages < 10) {
                  currentChat.newMessages += 1;
                }
              }
              currentChat.lastMessage = lastMessage;
            }
            return currentChat;
          })
        );
      }
    }
  };

  const handleJoinRoom = (data) => {
    const { uuid, room } = data;
    setRooms((rooms) =>
      rooms.map((currentRoom) => {
        if (currentRoom.uuid === room) {
          currentRoom.users.push(uuid);
        }
        return currentRoom;
      })
    );
  };

  const handleLeaveRoom = (data) => {
    const { uuid, room } = data;
    setRooms((rooms) =>
      rooms.map((currentRoom) => {
        if (currentRoom.uuid === room) {
          let userMatched = false;
          currentRoom.users = currentRoom.users.filter((user) => {
            if (!userMatched && user === uuid) {
              userMatched = true;
              return false;
            }
            return true;
          });
        }
        return currentRoom;
      })
    );
  };

  const handleCreateRoom = (room) => {
    setRooms((rooms) => [...rooms, room]);
  };

  const handleEditRoom = (room) => {
    setRooms((rooms) =>
      rooms.map((currentRoom) => {
        if (currentRoom.uuid === room.uuid) {
          room.users = currentRoom.users;
          return room;
        }
        return currentRoom;
      })
    );
  };

  const handleDeleteRoom = (room) => {
    if (room === chat.uuid) {
      closeRoomUsers();
      router.push("/chat");
      setType();
      setChat(false);
    }
    setRooms((rooms) =>
      rooms.filter((currentRoom) => currentRoom.uuid !== room)
    );
  };

  const handleReconnect = async () => {
    const chat = chats.find((chat) => chat.uuid === chatUUID);
    const room = rooms.find((room) => room.uuid === chatUUID);
    if (chat) {
      setChatExists(true);
      setType("CHAT");
      setChat(chat);
      return;
    }
    if (room) {
      setChatExists(true);
      const data = await new Promise((resolve) =>
        socket.emit("joinRoom", room.uuid, (data) => {
          resolve(data);
        })
      );
      const success = data.success;
      const error = data.error;
      if (success) {
        setType("ROOM");
        setChat(room);
        (async () => {
          const data = await getUsers(socket, room.uuid);
          const success = data.success;
          if (success) {
            const users = data.users;
            setUsers(
              users.map((currentUser) => {
                currentUser.self = currentUser.uuid === user.uuid;
                return currentUser;
              })
            );
          }
        })();
        return;
      }
      if (error) {
        sendAlert(
          dispatch,
          "ERROR",
          "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
          5
        );
        return;
      }
    }
    setChatExists(false);
  };

  useEffect(() => {
    if (
      isLogged &&
      !isLoading &&
      !isChecking &&
      chatExists &&
      (!chat || isLMDBreakpoint)
    ) {
      handleResize();
      window.addEventListener("resize", handleResize);
      return () => {
        window.removeEventListener("resize", handleResize);
      };
    }
  }, [isLoading, isChecking, chatExists, chat, isLMDBreakpoint]);

  const handleResize = () => {
    if (leftColumnRef.current) {
      const roomsHeight =
        leftColumnRef.current.offsetHeight -
        userInfoRef.current.offsetHeight -
        12;
      setRoomsHeight(roomsHeight);
    }
    if (messagesColumn.current && randomChatRef.current) {
      const privateMessagesHeight =
        messagesColumn.current.offsetHeight -
        8 -
        randomChatRef.current.getBoundingClientRect().height;
      setPrivateMessagesHeight(privateMessagesHeight);
    }
  };

  const openRoomUsers = () => {
    setShowRoomUsers(true);
  };

  const closeRoomUsers = () => {
    setShowRoomUsers(false);
  };

  if (!isLogged || isLoading || isChecking) {
    return null;
  }

  if (!isLoading && !isChecking && !chatExists) {
    return <Error404 />;
  }

  return (
    <>
      <div className="flex space-x-4 p-3 h-full">
        {!chat || isLMDBreakpoint ? (
          <>
            <div
              className="flex flex-col space-y-2 h-full"
              ref={messagesColumn}
            >
              <RandomChat
                newMessages={randomChat?.newMessages}
                innerRef={randomChatRef}
              />
              <PrivateMessages chats={chats} height={privateMessagesHeight} />
            </div>
            <div
              className={`flex flex-col space-y-3 ${
                !chat ? "w-full" : "w-[40%]"
              } h-full`}
              ref={leftColumnRef}
            >
              <Rooms rooms={rooms} height={roomsHeight} />
              <UserInfo details={user} innerRef={userInfoRef} />
            </div>
          </>
        ) : null}
        {chat ? (
          <ChatBox
            chat={chat}
            randomChat={randomChat}
            type={type}
            users={users}
            setChats={setChats}
            setRandomChat={setRandomChat}
            setRooms={setRooms}
            setUsers={setUsers}
            socket={socket}
            userUUID={user.uuid}
            openRoomUsers={openRoomUsers}
            key={chat.uuid}
          />
        ) : null}
      </div>
      <Drawer isShow={isShowRoomUsers} translate={15} onClose={closeRoomUsers}>
        <Users
          users={users}
          setChats={setChats}
          setUsers={setUsers}
          socket={socket}
          userUUID={user.uuid}
          closeRoomUsers={closeRoomUsers}
        />
      </Drawer>
    </>
  );
};

export default Chat;
