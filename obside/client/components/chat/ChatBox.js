import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { sendAlert, updateSendImage } from "../../store/actions";
import { useRouter } from "next/router";
import Image from "next/image";
import { Formik, Form, Field } from "formik";
import * as yup from "yup";
import Message from "../../components/chat/Message";
import useSizes from "../../hooks/useSizes";
import rn from "random-number";
import { getMessages as getChatMessages } from "../../api/users";
import { getMessages as getRoomMessages } from "../../api/rooms";
import useBreakpoint from "../../hooks/useBreakpoint";
import { BiArrowBack } from "react-icons/bi";
import { BsFillDoorOpenFill } from "react-icons/bs";
import { FaUsers } from "react-icons/fa";
import {
  IoChatboxOutline,
  IoImagesOutline,
  IoSendOutline,
} from "react-icons/io5";
import { GiPerspectiveDiceSixFacesRandom } from "react-icons/gi";
import { TbReload } from "react-icons/tb";
import { CgSpinner } from "react-icons/cg";

const MessagesLoading = () => {
  const [isLoading, setLoading] = useState(true);
  const [randomWidths, setRandomWidths] = useState();
  const [randomHeights, setRandomHeights] = useState();

  useEffect(() => {
    const randomWidths = [];
    const randomHeights = [];
    for (let i = 0; i < 10; i++) {
      const randomWidth = rn({ min: 300, max: 400, integer: true });
      const randomHeight = rn({ min: 30, max: 100, integer: true });
      randomWidths.push(randomWidth);
      randomHeights.push(randomHeight);
    }
    setRandomWidths(randomWidths);
    setRandomHeights(randomHeights);
    setLoading(false);
  }, []);

  if (isLoading) {
    return null;
  }

  return (
    <>
      <div className="flex items-end space-x-2">
        <div className="shrink-0 w-[30px] h-[30px] rounded-full bg-gray-300 animate-pulse" />
        <div
          className="smmd:max-w-[50%] bg-gray-300 rounded-[0.75rem] animate-pulse"
          style={{
            width: `${randomWidths[0]}px`,
            height: `${randomHeights[0]}px`,
          }}
        />
      </div>
      <div className="flex items-end space-x-2">
        <div className="shrink-0 w-[30px] h-[30px] rounded-full bg-gray-300 animate-pulse" />
        <div
          className="smmd:max-w-[50%] bg-gray-300 rounded-[0.75rem] animate-pulse"
          style={{
            width: `${randomWidths[1]}px`,
            height: `${randomHeights[1]}px`,
          }}
        />
      </div>
      <div className="flex justify-end items-end space-x-2">
        <div
          className="smmd:max-w-[50%] bg-gray-200 rounded-[0.75rem] animate-pulse"
          style={{
            width: `${randomWidths[2]}px`,
            height: `${randomHeights[2]}px`,
          }}
        />
        <div className="shrink-0 w-[30px] h-[30px] rounded-full bg-gray-300 animate-pulse" />
      </div>
      <div className="flex items-end space-x-2">
        <div className="shrink-0 w-[30px] h-[30px] rounded-full bg-gray-300 animate-pulse" />
        <div
          className="smmd:max-w-[50%] bg-gray-300 rounded-[0.75rem] animate-pulse"
          style={{
            width: `${randomWidths[3]}px`,
            height: `${randomHeights[3]}px`,
          }}
        />
      </div>
      <div className="flex justify-end items-end space-x-2">
        <div
          className="smmd:max-w-[50%] bg-gray-200 rounded-[0.75rem] animate-pulse"
          style={{
            width: `${randomWidths[4]}px`,
            height: `${randomHeights[4]}px`,
          }}
        />
        <div className="shrink-0 w-[30px] h-[30px] rounded-full bg-gray-300 animate-pulse" />
      </div>
      <div className="flex justify-end items-end space-x-2">
        <div
          className="smmd:max-w-[50%] bg-gray-200 rounded-[0.75rem] animate-pulse"
          style={{
            width: `${randomWidths[5]}px`,
            height: `${randomHeights[5]}px`,
          }}
        />
        <div className="shrink-0 w-[30px] h-[30px] rounded-full bg-gray-300 animate-pulse" />
      </div>
      <div className="flex justify-end items-end space-x-2">
        <div
          className="smmd:max-w-[50%] bg-gray-200 rounded-[0.75rem] animate-pulse"
          style={{
            width: `${randomWidths[6]}px`,
            height: `${randomHeights[6]}px`,
          }}
        />
        <div className="shrink-0 w-[30px] h-[30px] rounded-full bg-gray-300 animate-pulse" />
      </div>
      <div className="flex items-end space-x-2">
        <div className="shrink-0 w-[30px] h-[30px] rounded-full bg-gray-300 animate-pulse" />
        <div
          className="smmd:max-w-[50%] bg-gray-300 rounded-[0.75rem] animate-pulse"
          style={{
            width: `${randomWidths[7]}px`,
            height: `${randomHeights[7]}px`,
          }}
        />
      </div>
      <div className="flex justify-end items-end space-x-2">
        <div
          className="smmd:max-w-[50%] bg-gray-200 rounded-[0.75rem] animate-pulse"
          style={{
            width: `${randomWidths[8]}px`,
            height: `${randomHeights[8]}px`,
          }}
        />
        <div className="shrink-0 w-[30px] h-[30px] rounded-full bg-gray-300 animate-pulse" />
      </div>
      <div className="flex items-end space-x-2">
        <div className="shrink-0 w-[30px] h-[30px] rounded-full bg-gray-300 animate-pulse" />
        <div
          className="smmd:max-w-[50%] bg-gray-300 rounded-[0.75rem] animate-pulse"
          style={{
            width: `${randomWidths[9]}px`,
            height: `${randomHeights[9]}px`,
          }}
        />
      </div>
    </>
  );
};

const ChatBox = ({
  chat,
  randomChat,
  type,
  setChats,
  setRandomChat,
  setRooms,
  socket,
  userUUID,
  openRoomUsers,
}) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [isLoading, setLoading] = useState(true);
  const [isLoadingMessages, setLoadingMessages] = useState(false);
  const [randomPhase, setRandomPhase] = useState();
  const [messages, setMessages] = useState([]);
  const [page, setPage] = useState(0);
  const chatBoxContainerRef = useRef();
  const chatBoxRef = useRef();
  const messageInputRef = useRef();
  const imageInputRef = useRef();
  const [chatBoxHeight, setChatBoxHeight] = useState(0);
  const isAd1Size = useSizes(0, 529);
  const isAd2Size = useSizes(530, 794);
  const isAd3Size = useSizes(795, 949);
  const isAd4Size = useSizes(950, 1199);
  const isAd5Size = useSizes(1200, 999999999);
  const isLMDBreakpoint = !useBreakpoint(950);

  useEffect(() => {
    if (type === "CHAT" || (type === "RANDOM_CHAT" && randomChat)) {
      setChats((chats) =>
        chats.map((currentChat) => {
          if (
            currentChat.uuid ===
            (type !== "RANDOM_CHAT" ? chat.uuid : randomChat.uuid)
          ) {
            currentChat.newMessages = 0;
            socket.emit(
              "readMessages",
              type !== "RANDOM_CHAT" ? chat.uuid : randomChat.uuid
            );
          }
          return currentChat;
        })
      );
    }
    if (type === "ROOM") {
      socket.emit("readMessages", chat.uuid);
    }
  }, []);

  useEffect(() => {
    (async () => {
      if (type !== "RANDOM_CHAT" || randomChat) {
        const authToken = localStorage.getItem("authToken");
        const data =
          type === "CHAT" || type === "RANDOM_CHAT"
            ? await getChatMessages(
                authToken,
                type !== "RANDOM_CHAT" ? chat.uuid : randomChat.uuid,
                page + 1
              )
            : type === "ROOM"
            ? await getRoomMessages(authToken, chat.uuid, page + 1)
            : null;
        const success = data.success;
        const error = data.error;
        if (success) {
          setPage(page + 1);
          const messages = data.messages;
          setMessages(messages);
          setLoading(false);
        }
        if (error) {
          sendAlert(
            dispatch,
            "ERROR",
            "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
            5
          );
        }
      } else {
        const data = await new Promise((resolve) => {
          socket.emit("findRandomChat", (data) => {
            resolve(data);
          });
        });
        const success = data.success;
        if (success) {
          setRandomPhase("FINDING");
          setLoading(false);
        } else {
          sendAlert(
            dispatch,
            "ERROR",
            "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
            5
          );
        }
      }
    })();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      socket.on("addMessage", handleAddMessage);
      socket.on("addConfirmingMessage", handleAddConfirmingMessage);
      socket.on("removeMessage", handleRemoveMessage);
      socket.on("randomChatFound", handleRandomChatFound);
      socket.on("randomChatEnded", handleRandomChatEnded);
      return () => {
        socket.off("addMessage", handleAddMessage);
        socket.off("addConfirmingMessage", handleAddConfirmingMessage);
        socket.off("removeMessage", handleRemoveMessage);
        socket.off("randomChatFound", handleRandomChatFound);
        socket.off("randomChatEnded", handleRandomChatEnded);
      };
    }
  }, [isLoading, randomChat]);

  const handleAddMessage = (message) => {
    //dev
    console.log(randomChat);
    socket.emit(
      "readMessages",
      type !== "RANDOM_CHAT" ? chat.uuid : randomChat.uuid
    );
    setMessages((messages) => {
      if (
        !messages.some((currentMessage) => currentMessage.uuid === message.uuid)
      ) {
        message.self = message.user === userUUID;
        return [message, ...messages];
      } else {
        return messages.map((currentMessage) => {
          if (currentMessage.uuid === message.uuid) {
            delete currentMessage.confirming;
          }
          return currentMessage;
        });
      }
    });
  };

  const handleAddConfirmingMessage = (message) => {
    setMessages((messages) => {
      message.self = message.user === userUUID;
      return [message, ...messages];
    });
  };

  const handleRemoveMessage = (uuid) => {
    setMessages((messages) =>
      messages.filter((message) => message.uuid !== uuid)
    );
  };

  const handleRandomChatFound = (data) => {
    setRandomChat(data.chat);
    setRandomPhase("CHATTING");
  };

  const handleRandomChatEnded = () => {
    setRandomPhase("ENDED");
    setRandomChat();
    setPage(0);
    setMessages([]);
  };

  const handleFindNewRandomChat = async () => {
    setRandomPhase("FINDING");
    const data = await new Promise((resolve) => {
      socket.emit("findRandomChat", (data) => {
        resolve(data);
      });
    });
    const success = data.success;
    if (success) {
      setRandomPhase("FINDING");
    } else {
      sendAlert(
        dispatch,
        "ERROR",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  useEffect(() => {
    if (!isLoading) {
      const chatBox = chatBoxRef.current;
      chatBox.addEventListener("scroll", handleScroll);
      return () => {
        chatBox.removeEventListener("scroll", handleScroll);
      };
    }
  }, [isLoading, page]);

  const handleScroll = () => {
    const chatBox = chatBoxRef.current;
    const scroll =
      (chatBox.scrollTop / (chatBox.scrollHeight - chatBox.clientHeight)) * 100;
    if (scroll <= -85 && page !== 0) {
      (async () => {
        setLoadingMessages(true);
        const authToken = localStorage.getItem("authToken");
        const data =
          type === "CHAT" || type === "RANDOM_CHAT"
            ? await getChatMessages(
                authToken,
                type !== "RANDOM_CHAT" ? chat.uuid : randomChat.uuid,
                page + 1
              )
            : type === "ROOM"
            ? await getRoomMessages(authToken, chat.uuid, page + 1)
            : null;
        const success = data.success;
        const error = data.error;
        if (success) {
          const messages = data.messages;
          if (messages.length !== 0) {
            setPage(page + 1);
            setMessages((currentMessages) => [...currentMessages, ...messages]);
            setLoadingMessages(false);
          } else {
            setPage(0);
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
        setLoadingMessages(false);
      })();
    }
  };

  useEffect(() => {
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleResize = () => {
    const chatBoxHeight =
      chatBoxContainerRef.current.offsetHeight -
      messageInputRef.current.offsetHeight -
      12;
    setChatBoxHeight(chatBoxHeight);
  };

  const handleSendMessage = async (details, resetForm, setSubmitting) => {
    const message = {
      uuid: type !== "RANDOM_CHAT" ? chat.uuid : randomChat.uuid,
      mode: type,
      type: details.type,
      message: details.message,
    };
    resetForm();
    const data = await new Promise((resolve) => {
      socket.emit("sendMessage", message, (data) => {
        resolve(data);
      });
    });
    const success = data.success;
    const error = data.error;
    if (success) {
      if (type === "CHAT" || type === "RANDOM_CHAT") {
        setChats((chats) =>
          chats.map((currentChat) => {
            if (
              currentChat.uuid ===
              (type !== "RANDOM_CHAT" ? chat.uuid : randomChat.uuid)
            ) {
              currentChat.lastMessage = Date.now();
            }
            return currentChat;
          })
        );
      }
      if (type === "ROOM") {
        setRooms((rooms) =>
          rooms.map((currentRoom) => {
            if (currentRoom.uuid === chat.uuid) {
              currentRoom.lastMessage = Date.now();
            }
            return currentRoom;
          })
        );
      }
      setSubmitting(false);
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

  const handleEndRandomChat = async () => {
    const data = await new Promise((resolve) => {
      socket.emit("endRandomChat", (data) => {
        resolve(data);
      });
    });
    const success = data.success;
    const error = data.error;
    if (success) {
      setRandomPhase("ENDED");
      setRandomChat();
      setPage(0);
      setMessages([]);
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

  const goBack = () => {
    router.push("/");
  };

  const openRooms = () => {
    router.push("/chat");
  };

  const handlePaste = (event) => {
    if (type !== "RANDOM_CHAT" || randomPhase === "CHATTING") {
      const imageFile = event.clipboardData.files[0];
      if (imageFile) {
        const imageType = imageFile.type;
        if (
          imageType !== "image/jpeg" &&
          imageType !== "image/jpg" &&
          imageType !== "image/png" &&
          imageType !== "image/webp" &&
          imageType !== "image/gif"
        ) {
          sendAlert(
            dispatch,
            "ERROR",
            "¡Este tipo de archivo no esta permitido!",
            3
          );
          return;
        }
        const imageSize = imageFile.size / 1024 / 1024;
        if (imageSize > 10) {
          sendAlert(dispatch, "ERROR", "¡Este archivo es demasiado grande!", 3);
          return;
        }
        updateSendImage(dispatch, {
          chat: type != "RANDOM_CHAT" ? chat.uuid : randomChat.uuid,
          type: type,
          setChats: setChats,
          setRooms: setRooms,
          socket: socket,
          imageFile: imageFile,
        });
      }
    }
  };

  return (
    <div
      className="flex flex-col space-y-3 w-full h-full select-none"
      ref={chatBoxContainerRef}
    >
      <div
        className="flex flex-col h-full bg-white rounded-md shadow-card-2"
        style={{ height: `${chatBoxHeight}px` }}
      >
        {type === "CHAT" ? (
          <div className="flex justify-between items-center space-x-2 px-4 py-3 shadow-md">
            {isLMDBreakpoint ? (
              <button
                className="hover:text-gray-500 duration-300"
                onClick={goBack}
              >
                <BiArrowBack size={24} />
              </button>
            ) : (
              <div className="w-[24px] h-[24px]" />
            )}
            <div className="flex flex-col items-center">
              <h3 className="text-sm font-bold text-center">{chat.username}</h3>
            </div>
            <button
              className="hover:text-gray-500 duration-300"
              onClick={openRooms}
            >
              <BsFillDoorOpenFill size={24} />
            </button>
          </div>
        ) : type === "ROOM" ? (
          <div className="flex justify-between items-center space-x-6 px-4 py-2 shadow-md">
            {isLMDBreakpoint ? (
              <button
                className="hover:text-gray-500 duration-300"
                onClick={goBack}
              >
                <BiArrowBack size={24} />
              </button>
            ) : (
              <div className="w-[24px] h-[24px]" />
            )}
            <div className="flex flex-col items-center">
              <h3 className="text-sm font-bold text-center line-clamp-1 break-all">
                {chat.name}
              </h3>
              <p className="text-sm text-center line-clamp-1 break-all">
                {chat.description}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                className="hover:text-gray-500 duration-300"
                onClick={openRooms}
              >
                <BsFillDoorOpenFill size={24} />
              </button>
              <button
                className="hover:text-gray-500 duration-300"
                onClick={openRoomUsers}
              >
                <FaUsers size={24} />
              </button>
            </div>
          </div>
        ) : null}
        <div className="flex flex-col items-center p-3 shadow-md">
          {isAd1Size ? (
            <iframe
              className="w-full xsmsx:w-[320px]"
              src="//www.effectivedisplayformats.com/watchnew?key=ee515ed60bb7f013afcc2d5df0031cc1"
              height="50"
              frameborder="0"
              scrolling="no"
            />
          ) : null}
          {isAd2Size || isAd4Size ? (
            <iframe
              src="//www.effectivedisplayformats.com/watchnew?key=d8446e8f2a6215f5c40ec9653b9d6ae8"
              width="468"
              height="60"
              frameborder="0"
              scrolling="no"
            />
          ) : null}
          {isAd3Size || isAd5Size ? (
            <iframe
              src="//www.effectivedisplayformats.com/watchnew?key=49137af75b5c7d50acbdd52c842bad7f"
              width="728"
              height="90"
              frameborder="0"
              scrolling="no"
            />
          ) : null}
        </div>
        <div
          className={`flex flex-col-reverse space-y-reverse space-y-3 h-full p-3 ${
            !isLoading ? "overflow-y-auto" : "overflow-y-hidden"
          }`}
          ref={chatBoxRef}
        >
          {!isLoading ? (
            <>
              {type !== "RANDOM_CHAT" || randomPhase === "CHATTING" ? (
                messages.map((message) => (
                  <Message details={message} type={type} key={message.uuid} />
                ))
              ) : randomPhase === "FINDING" ? (
                <div className="flex flex-col justify-center items-center space-y-3 h-full p-4">
                  <Image
                    src="/svgs/random_chat1.svg"
                    width={250}
                    height={250}
                  />
                  <span className="text-xl font-bold line-clamp-1 break-all">
                    Buscando usuario aleatorio
                  </span>
                  <CgSpinner className="animate-spin" size={28} />
                </div>
              ) : randomPhase === "ENDED" ? (
                <div className="flex flex-col justify-center items-center space-y-3 h-full p-4">
                  <Image
                    src="/svgs/random_chat2.svg"
                    width={250}
                    height={250}
                  />
                  <span className="text-xl font-bold line-clamp-1 break-all">
                    La conversacion ha terminado
                  </span>
                  <button
                    className="button"
                    onClick={() => handleFindNewRandomChat()}
                  >
                    <GiPerspectiveDiceSixFacesRandom size={24} />
                    <span className="font-bold text-sm uppercase">
                      Buscar chat nuevo
                    </span>
                  </button>
                </div>
              ) : null}
              {isLoadingMessages ? (
                <div className="flex flex-col items-center p-4">
                  <CgSpinner className="animate-spin" size={24} />
                </div>
              ) : null}
            </>
          ) : (
            <MessagesLoading />
          )}
        </div>
      </div>
      <Formik
        initialValues={{
          type: "TEXT",
          message: "",
        }}
        validationSchema={yup.object().shape({
          message: yup.string().max(200).required(),
        })}
        onSubmit={(values, { resetForm, setSubmitting }) => {
          handleSendMessage(values, resetForm, setSubmitting);
        }}
      >
        {({ isSubmitting }) => (
          <Form
            className="flex justify-between items-center space-x-2 pl-3 pr-2 py-3 bg-white rounded-md shadow-card-2"
            ref={messageInputRef}
          >
            <div
              className="flex items-center space-x-3 w-full"
              onPaste={handlePaste}
            >
              <IoChatboxOutline size={24} />
              <Field
                className="w-full bg-transparent outline-none"
                name="message"
                placeholder="Escribe tu mensaje"
                autoComplete="off"
                disabled={type === "RANDOM_CHAT" && randomPhase !== "CHATTING"}
              />
            </div>
            <div className="flex items-center space-x-3">
              {type === "RANDOM_CHAT" ? (
                <button
                  className="hover:text-gray-600 duration-300"
                  onClick={handleEndRandomChat}
                  disabled={randomPhase !== "CHATTING"}
                  type="button"
                >
                  <TbReload size={24} />
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => imageInputRef.current.click()}
                disabled={type === "RANDOM_CHAT" && randomPhase !== "CHATTING"}
              >
                <IoImagesOutline
                  className="hover:text-gray-600 duration-300"
                  size={24}
                />
                <input
                  className="hidden"
                  type="file"
                  onChange={() => {
                    const imageFile = imageInputRef.current.files[0];
                    if (imageFile) {
                      const imageType = imageFile.type;
                      if (
                        imageType !== "image/jpeg" &&
                        imageType !== "image/jpg" &&
                        imageType !== "image/png" &&
                        imageType !== "image/webp" &&
                        imageType !== "image/gif"
                      ) {
                        imageInputRef.current.value =
                          imageInputRef.current.defaultValue;
                        sendAlert(
                          dispatch,
                          "ERROR",
                          "¡Este tipo de archivo no esta permitido!",
                          3
                        );
                        return;
                      }
                      const imageSize = imageFile.size / 1024 / 1024;
                      if (imageSize > 10) {
                        imageInputRef.current.value =
                          imageInputRef.current.defaultValue;
                        sendAlert(
                          dispatch,
                          "ERROR",
                          "¡Este archivo es demasiado grande!",
                          3
                        );
                        return;
                      }
                      updateSendImage(dispatch, {
                        chat:
                          type !== "RANDOM_CHAT" ? chat.uuid : randomChat.uuid,
                        type: type,
                        setChats: setChats,
                        setRooms: setRooms,
                        socket: socket,
                        imageFile: imageFile,
                      });
                    }
                  }}
                  disabled={
                    type === "RANDOM_CHAT" && randomPhase !== "CHATTING"
                  }
                  ref={imageInputRef}
                />
              </button>
              <button
                className="hover:text-gray-600 duration-300"
                type="submit"
                disabled={isSubmitting}
              >
                <IoSendOutline size={24} />
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default ChatBox;
