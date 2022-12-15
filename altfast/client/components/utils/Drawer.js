import { Transition } from "react-transition-group";

const Drawer = ({ isShow, translate, onClose, children }) => {
  const close = (event) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    <Transition
      in={isShow}
      timeout={{
        appear: 0,
        enter: 0,
        exit: 300,
      }}
      mountOnEnter
      unmountOnExit
    >
      {(state) => (
        <div
          className={`flex flex-col items-start fixed inset-0 z-40 bg-grey-600 ${
            state === "entered" ? "bg-opacity-40" : "bg-opacity-0"
          } duration-300`}
          onClick={close}
        >
          <div
            className="h-full duration-300"
            style={
              state === "entering"
                ? { transform: `translateX(${-translate}px)` }
                : state === "entered"
                ? { transform: "translateX(0)" }
                : { transform: `translateX(${-translate}px)` }
            }
          >
            {children}
          </div>
        </div>
      )}
    </Transition>
  );
};

export default Drawer;
