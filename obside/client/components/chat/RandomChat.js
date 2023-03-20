import { useState } from "react";
import { useRouter } from "next/router";
import { Transition } from "react-transition-group";
import { FaRandom } from "react-icons/fa";

const RandomChat = ({ innerRef: randomChatRef, newMessages }) => {
  const router = useRouter();
  const [isHovering, setHovering] = useState(false);

  const openRandomChat = () => {
    router.push("/chat?chat=random");
  };

  return (
    <div
      className="flex flex-col items-center shrink-0 w-[60px] space-y-3 py-2 bg-white rounded-md shadow-card-3 select-none"
      ref={randomChatRef}
    >
      <div className="flex items-center relative">
        <button
          className="flex flex-col justify-center items-center relative shrink-0 w-[48px] h-[48px] bg-gray-300 rounded-full shadow-image-1"
          onClick={openRandomChat}
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
        >
          <FaRandom size={26} />
          {newMessages && newMessages !== 0 ? (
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
              }}
            >
              Chat Aleatorio
            </span>
          )}
        </Transition>
      </div>
    </div>
  );
};

export default RandomChat;
