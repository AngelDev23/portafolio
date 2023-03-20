import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateImageView, updateSendImage } from "../../store/actions";
import ImageView from "./ImageView";
import SendImage from "./SendImage";
import { Transition } from "react-transition-group";

const Floating = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const isImageView = state.app.imageView.active;
  const isSendImage = state.app.sendImage.active;
  const isFloating = isImageView || isSendImage;
  const imageViewImage = state.app.imageView.image;
  const sendImageDetails = state.app.sendImage.details;
  const [isWritting, setWritting] = useState(false);
  const [lastWritting, setLastWritting] = useState(0);

  const close = (event) => {
    if (
      event.target === event.currentTarget &&
      !isWritting &&
      new Date() - lastWritting >= 300
    ) {
      if (isImageView) {
        updateImageView(dispatch);
      }
      if (isSendImage) {
        updateSendImage(dispatch);
      }
    }
  };

  return (
    <Transition
      in={isFloating}
      timeout={{
        appear: 0,
        enter: 0,
        exit: 300,
      }}
      appear
      mountOnEnter
      unmountOnExit
    >
      {(state) => (
        <div
          className={`flex flex-col justify-center items-center fixed inset-0 p-6 z-40 bg-black ${
            state === "entered" ? "bg-opacity-40" : "bg-opacity-0"
          } duration-300`}
          onClick={close}
          onFocus={(event) => {
            const type = event.target.type;
            if (type !== "button" && type !== "submit") {
              setWritting(true);
            }
          }}
          onBlur={(event) => {
            const type = event.target.type;
            if (type !== "button" && type !== "submit") {
              setWritting(false);
              setLastWritting(new Date());
            }
          }}
        >
          <Transition
            in={isImageView}
            timeout={{
              appear: 0,
              enter: 0,
              exit: 300,
            }}
            appear
            mountOnEnter
            unmountOnExit
          >
            {(state) => (
              <ImageView
                imageViewImage={imageViewImage}
                style={
                  state === "entering"
                    ? { transform: "translateY(24rem)", opacity: 0 }
                    : state === "entered"
                    ? { transform: "translateY(0)", opacity: 1 }
                    : { transform: "translateY(-24rem)", opacity: 0 }
                }
              />
            )}
          </Transition>
          <Transition
            in={isSendImage}
            timeout={{
              appear: 0,
              enter: 0,
              exit: 300,
            }}
            appear
            mountOnEnter
            unmountOnExit
          >
            {(state) => (
              <SendImage
                details={sendImageDetails}
                style={
                  state === "entering"
                    ? { transform: "translateY(24rem)", opacity: 0 }
                    : state === "entered"
                    ? { transform: "translateY(0)", opacity: 1 }
                    : { transform: "translateY(-24rem)", opacity: 0 }
                }
              />
            )}
          </Transition>
        </div>
      )}
    </Transition>
  );
};

export default Floating;
