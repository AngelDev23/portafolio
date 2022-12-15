import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { updateMobilePanelMenu, sendAlert } from "../../../store/actions";
import Link from "next/link";
import useBreakpoint from "../../../hooks/useBreakpoint";
import { motion, AnimatePresence } from "framer-motion";
import { useSwipeable } from "react-swipeable";
import { getAnnouncements } from "../../../api/user";
import { socketInstance } from "../../../api/socket";
import { formatNumber, formatDate } from "../../../utils/utils";
import { HiMenuAlt1 } from "react-icons/hi";
import { GiWhiteBook } from "react-icons/gi";
import { AiFillEye } from "react-icons/ai";
import { AiOutlineArrowLeft, AiOutlineArrowRight } from "react-icons/ai";

const Announcement = ({ details }) => {
  const { uuid, title, announcement, views, createdAt } = details;
  const [formattedViews] = useState(formatNumber(views));
  const [formattedDate] = useState(formatDate(Date.parse(createdAt), true));

  return (
    <div className="flex flex-col items-center shrink-0 w-full">
      <div className="flex flex-col space-y-4 w-[250px] xsms:w-[280px] ms:w-[310px] xms:w-[350px] tmsmd:w-[390px] sm:w-[480px] smdt:w-[510px] stmd:w-[560px] lgxmd:w-[410px] lmd:w-[460px] lg:w-[500px] xlg:w-[600px] p-8 bg-white rounded-md shadow-md select-none">
        <div className="flex flex-col justify-center items-center h-[170px]">
          <h3 className="text-lg font-bold text-center line-clamp-1 break-all">
            {title}
          </h3>
          <p className="text-center line-clamp-3 break-all mt-2">
            {announcement}
          </p>
          <Link className="button mt-4" href={`/panel/announcements/${uuid}`}>
            <GiWhiteBook size={20} />
            <span className="text-sm font-bold uppercase">Read more</span>
          </Link>
        </div>
        <div className="flex justify-end items-center space-x-3">
          <span className="text-xs font-bold">{formattedDate}</span>
          <div className="flex items-center space-x-0.5">
            <AiFillEye size={18} />
            <span className="text-xs font-bold">{formattedViews}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const Announcements = () => {
  const dispatch = useDispatch();
  const [isLoading, setLoading] = useState(true);
  const [announcements, setAnnouncements] = useState([]);
  const [page, setPage] = useState(0);
  const [scrollIndex, setScrollIndex] = useState(0);
  const [scrollContainerSize, setScrollContainerSize] = useState(0);
  const swipeHandlers = useSwipeable({
    trackMouse: true,
    onSwipedLeft: () => {
      if (scrollIndex < announcements.length - 1) {
        next();
      }
    },
    onSwipedRight: () => {
      if (scrollIndex > 0) {
        previous();
      }
    },
  });
  const announcementsSliderRef = useRef();
  const [isHoveringMobilePanelMenuButton, setHoveringMobilePanelMenuButton] =
    useState(false);
  const isMobileBreakpoint = useBreakpoint(879, true);
  const isDesktopBreakpoint = useBreakpoint(880);

  useEffect(() => {
    const socket = socketInstance();
    socket.on("newAnnouncement", handleNewAnnouncement);
    return () => {
      socket.off("newAnnouncement", handleNewAnnouncement);
    };
  }, []);

  const handleNewAnnouncement = (announcement) => {
    setAnnouncements((announcements) => [announcement, ...announcements]);
  };

  useEffect(() => {
    (async () => {
      const data = await getAnnouncements(page + 1);
      const success = data.success;
      const error = data.error;
      if (success) {
        setPage((page) => page + 1);
        const announcements = data.announcements;
        setAnnouncements(announcements);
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
  }, []);

  const handlePagination = () => {
    if (scrollIndex === announcements.length - 2) {
      (async () => {
        const data = await getAnnouncements(page + 1);
        const success = data.success;
        const error = data.error;
        if (success) {
          const announcements = data.announcements;
          if (announcements.length !== 0) {
            setPage(page + 1);
            setAnnouncements((currentAnnouncements) => [
              ...currentAnnouncements,
              ...announcements,
            ]);
          } else {
            setPage(0);
          }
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
  };

  const previous = () => {
    setScrollIndex((scrollIndex) => scrollIndex - 1);
  };

  const next = () => {
    handlePagination();
    setScrollIndex((scrollIndex) => scrollIndex + 1);
  };

  useEffect(() => {
    if (!isLoading) {
      setScrollContainerSize(announcementsSliderRef.current.offsetWidth);
    }
  }, [isLoading]);

  useEffect(() => {
    if (!isLoading) {
      window.addEventListener("resize", handleResize);
      return () => {
        window.removeEventListener("resize", handleResize);
      };
    }
  }, [isLoading]);

  const handleResize = () => {
    setScrollContainerSize(announcementsSliderRef.current.offsetWidth);
  };

  const updateMobilePanelMenuOpen = () => {
    updateMobilePanelMenu(dispatch);
  };

  return (
    <div className="flex flex-col h-screen">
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
      {!isLoading ? (
        <div
          className="flex relative items-center w-full h-full bg-grey-300 overflow-x-hidden"
          onWheel={(event) => {
            const scroll = event.deltaY;
            if (scroll < 0) {
              if (scrollIndex < announcements.length - 1) {
                next();
              }
            } else {
              if (scrollIndex > 0) {
                previous();
              }
            }
          }}
          {...swipeHandlers}
        >
          {isDesktopBreakpoint && scrollIndex > 0 ? (
            <button
              className="absolute z-20 left-4 xlg:left-6 xmlg:left-10 hover:scale-110 duration-300"
              onClick={previous}
            >
              <AiOutlineArrowLeft size={35} />
            </button>
          ) : null}
          <motion.div
            className="flex items-center w-full"
            animate={{
              x: -(scrollIndex * scrollContainerSize),
            }}
            transition={{ type: "easeInOut" }}
            ref={announcementsSliderRef}
          >
            {announcements.map((announcement) => (
              <Announcement details={announcement} key={announcement.uuid} />
            ))}
          </motion.div>
          {isDesktopBreakpoint && scrollIndex < announcements.length - 1 ? (
            <button
              className="absolute z-20 right-4 xlg:right-6 xmlg:right-10 hover:scale-110 duration-300"
              onClick={next}
            >
              <AiOutlineArrowRight size={35} />
            </button>
          ) : null}
        </div>
      ) : (
        <div className="flex relative items-center w-full h-full bg-grey-300 overflow-x-hidden">
          <div className="flex flex-col items-center shrink-0 w-full">
            <div className="flex flex-col space-y-4 w-[250px] xsms:w-[280px] ms:w-[310px] xms:w-[350px] tmsmd:w-[390px] sm:w-[480px] smdt:w-[510px] stmd:w-[560px] lgxmd:w-[410px] lmd:w-[460px] lg:w-[500px] xlg:w-[600px] p-8 bg-white rounded-md shadow-md select-none">
              <div className="flex flex-col justify-center items-center h-[170px]">
                <div className="w-[80%] h-[28px] bg-grey-300 rounded-sm animate-pulse" />
                <div className="w-full h-[72px] mt-2 bg-grey-300 rounded-sm animate-pulse" />
                <div className="w-[145px] h-[36px] mt-4 bg-grey-300 rounded-full animate-pulse" />
              </div>
              <div className="flex justify-end items-center space-x-3">
                <div className="w-[55px] h-[18px] bg-grey-300 rounded-sm animate-pulse" />
                <div className="w-[50px] h-[18px] bg-grey-300 rounded-sm animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Announcements;
