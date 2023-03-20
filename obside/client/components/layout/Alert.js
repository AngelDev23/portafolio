import { useEffect, forwardRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { removeAlert } from "../../store/actions";
import { motion, AnimatePresence } from "framer-motion";
import { BsCheck2Circle } from "react-icons/bs";
import { IoWarningOutline } from "react-icons/io5";
import { MdOutlineWifiTetheringErrorRounded } from "react-icons/md";

const Alert = motion(
  forwardRef(({ type, message, duration }, ref) => {
    const dispatch = useDispatch();

    useEffect(() => {
      const closeTimeout = setTimeout(() => {
        removeAlert(dispatch);
      }, duration * 1000);
      return () => {
        clearTimeout(closeTimeout);
      };
    }, []);

    return (
      <div className="flex flex-col fixed items-center left-0 bottom-0 p-4 z-50 duration-300 select-none">
        <motion.div
          className={`flex items-stretch space-x-1 ${
            type === "SUCCESS"
              ? "bg-lime-400"
              : type === "WARNING"
              ? "bg-yellow-400"
              : type === "ERROR"
              ? "bg-red-500"
              : null
          } rounded-md`}
          ref={ref}
        >
          <span
            className={`w-2 rounded-l-md ${
              type === "SUCCESS"
                ? "bg-lime-600"
                : type === "WARNING"
                ? "bg-yellow-600"
                : type === "ERROR"
                ? "bg-red-700"
                : null
            }`}
          />
          <div className="flex items-center space-x-2 pl-1 pr-4 py-[0.7rem]">
            {
              {
                SUCCESS: <BsCheck2Circle size={23} />,
                WARNING: <IoWarningOutline size={23} />,
                ERROR: <MdOutlineWifiTetheringErrorRounded size={23} />,
              }[type]
            }
            <span className="text-sm font-bold uppercase">{message}</span>
          </div>
        </motion.div>
      </div>
    );
  })
);

const Alerts = () => {
  const state = useSelector((state) => state);
  const alert = state.app.alert;

  return (
    <AnimatePresence mode="wait">
      {alert ? (
        <Alert
          type={alert.type}
          message={alert.message}
          duration={alert.duration}
          initial={{ y: "2.5rem", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "2.5rem", opacity: 0 }}
          transition={{ duration: 0.3 }}
          key={alert.uuid}
        />
      ) : null}
    </AnimatePresence>
  );
};

export default Alerts;
