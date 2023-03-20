import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/router";
import { Transition } from "react-transition-group";
import { getUserAvatar } from "../../api/users";

const Chat = ({ details, router, privateMessagesRef }) => {
  const { uuid, user, username, newMessages } = details;
  const [avatar, setAvatar] = useState("/");
  const [isHovering, setHovering] = useState(false);
  const chatRef = useRef();
  const [topChatUsername, setTopChatUsername] = useState();

  useEffect(() => {
    (async () => {
      const avatar = await getUserAvatar(user);
      setAvatar(avatar);
    })();
  }, []);

  useEffect(() => {
    const privateMessages = privateMessagesRef.current;
    privateMessages.addEventListener("scroll", handleScroll);
    return () => {
      privateMessages.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleScroll = () => {
    const chat = chatRef.current;
    setTopChatUsername(
      chat.getBoundingClientRect().top + window.scrollY + (34.835 - 24)
    );
  };

  const openChat = () => {
    router.push(`/chat?chat=${uuid}`);
  };

  return (
    <div className="flex items-center relative">
      <button
        className="relative shrink-0 w-[48px] h-[48px] bg-gray-300 rounded-full shadow-image-1"
        onClick={openChat}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        ref={chatRef}
      >
        {avatar !== "/" ? (
          <Image
            className="rounded-full"
            src={avatar}
            alt=""
            layout="fill"
            objectFit="cover"
          />
        ) : null}
        {newMessages !== 0 ? (
          <div className="flex flex-col justify-center items-center absolute bottom-0 right-0 w-[23px] h-[23px] p-1 bg-red-500 rounded-full">
            <span className="text-smx font-bold">
              {newMessages <= 9 ? newMessages : "9+"}
            </span>
          </div>
        ) : null}
      </button>
      <Transition
        in={isHovering}
        timeout={{
          appear: 0,
          enter: 0,
          exit: 300,
        }}
        mountOnEnter
        unmountOnExit
      >
        {(state) => (
          <span
            className="fixed left-[4.35rem] z-30 px-[0.3rem] py-[0.15rem] bg-default rounded-md text-[0.8rem] font-bold transition-opacity duration-300"
            style={{
              opacity:
                state === "entering" || state === "exited"
                  ? 0
                  : state === "entered"
                  ? 1
                  : 0,
              top: `${topChatUsername}px`,
            }}
          >
            {username}
          </span>
        )}
      </Transition>
    </div>
  );
};

const PrivateMessages = ({ chats, height }) => {
  const router = useRouter();
  const privateMessagesRef = useRef();

  return (
    <div
      className="flex flex-col items-center shrink-0 w-[60px] space-y-3 py-2 bg-white rounded-md shadow-card-3 select-none overflow-y-auto"
      style={{ height: `${height}px` }}
      id="private-messages"
      ref={privateMessagesRef}
    >
      {chats
        .filter((chat) => chat.type === "PRIVATE")
        .sort((firstEl, secondEl) => secondEl.lastMessage - firstEl.lastMessage)
        .map((chat) => (
          <Chat
            details={chat}
            router={router}
            privateMessagesRef={privateMessagesRef}
            key={chat.uuid}
          />
        ))}
    </div>
  );
};

export default PrivateMessages;
