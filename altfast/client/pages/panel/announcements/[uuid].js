import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { updateMobilePanelMenu, sendAlert } from "../../../store/actions";
import { useRouter } from "next/router";
import { motion, AnimatePresence } from "framer-motion";
import useBreakpoint from "../../../hooks/useBreakpoint";
import { getAnnouncement } from "../../../api/user";
import { formatNumber, formatDate } from "../../../utils/utils";
import { HiMenuAlt1 } from "react-icons/hi";
import { AiFillEye } from "react-icons/ai";

const Announcement = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isRouterReady = router.isReady;
  const [isLoading, setLoading] = useState(true);
  const { uuid } = router.query;
  const [details, setDetails] = useState({});
  const { title, announcement } = details;
  const [formattedViews, setFormattedViews] = useState();
  const [formattedDate, setFormattedDate] = useState();
  const [isHoveringMobilePanelMenuButton, setHoveringMobilePanelMenuButton] =
    useState(false);
  const isMobileBreakpoint = useBreakpoint(879, true);

  useEffect(() => {
    if (isRouterReady) {
      (async () => {
        const data = await getAnnouncement(uuid);
        const success = data.success;
        const error = data.error;
        if (success) {
          const announcement = data.announcement;
          setDetails(announcement);
          setFormattedViews(formatNumber(announcement.views));
          setFormattedDate(
            formatDate(Date.parse(announcement.createdAt), true)
          );
          setLoading(false);
        }
        if (error) {
          sendAlert(
            dispatch,
            "ERROR",
            "An unexpected error has occurred, please try again!",
            5
          );
        }
      })();
    }
  }, [isRouterReady]);

  const updateMobilePanelMenuOpen = () => {
    updateMobilePanelMenu(dispatch);
  };

  return (
    <div className="flex flex-col h-screen select-none">
      {isMobileBreakpoint ? (
        <div className="flex justify-between items-center space-x-4 px-4 py-2 bg-white shadow-md">
          <div className="flex items-center space-x-2">
            <div className="flex flex-col items-center relative">
              <button
                className="p-1.5 hover:bg-grey-300 rounded-full duration-300"
                onMouseEnter={() => setHoveringMobilePanelMenuButton(true)}
                onMouseLeave={() => setHoveringMobilePanelMenuButton(false)}
                onClick={updateMobilePanelMenuOpen}
              >
                <HiMenuAlt1 size={24} />
              </button>
              <AnimatePresence>
                {isHoveringMobilePanelMenuButton && !isMobileBreakpoint ? (
                  <motion.span
                    className="absolute z-30 min-w-max text-xs font-bold uppercase px-2 py-1 bg-default rounded-md shadow-md"
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 43, opacity: 1 }}
                    exit={{ y: 40, opacity: 0 }}
                    transition={{ type: "easeInOut" }}
                  >
                    Menu
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </div>
          </div>
        </div>
      ) : null}
      <div className="flex flex-col space-y-6 h-full p-5 tm:p-10 overflow-y-auto">
        <div className="flex flex-col space-y-1">
          {!isLoading ? (
            <h3 className="text-xl font-bold">{title}</h3>
          ) : (
            <div className="w-[80%] h-[28px] bg-grey-300 rounded-sm animate-pulse" />
          )}
          <div className="flex items-center space-x-2">
            {!isLoading ? (
              <>
                <span className="text-xs font-bold">{formattedDate}</span>
                <div className="flex items-center space-x-0.5">
                  <AiFillEye size={18} />
                  <span className="text-xs font-bold">{formattedViews}</span>
                </div>
              </>
            ) : (
              <div className="w-[100px] h-[18px] bg-grey-300 rounded-sm animate-pulse" />
            )}
          </div>
        </div>
        {!isLoading ? (
          <p>{announcement}</p>
        ) : (
          <div className="w-full h-[300px] bg-grey-300 rounded-sm animate-pulse" />
        )}
      </div>
    </div>
  );
};

export default Announcement;
