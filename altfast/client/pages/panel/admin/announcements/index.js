import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import {
  updateMobilePanelMenu,
  updateFloating,
  sendAlert,
} from "../../../../store/actions";
import { useRouter } from "next/router";
import { motion, AnimatePresence } from "framer-motion";
import useBreakpoint from "../../../../hooks/useBreakpoint";
import { getAnnouncements, searchAnnouncements } from "../../../../api/user";
import { deleteAnnouncement } from "../../../../api/admin";
import { formatNumber, formatDate } from "../../../../utils/utils";
import { HiMenuAlt1, HiDocumentSearch } from "react-icons/hi";
import { BiSearchAlt } from "react-icons/bi";
import { IoMdAddCircle } from "react-icons/io";
import { AiFillEye, AiFillDelete } from "react-icons/ai";
import { FiEdit3 } from "react-icons/fi";
import { CgSpinner } from "react-icons/cg";

const Announcement = ({ details, router, setAnnouncements }) => {
  const { uuid, title, announcement, views, createdAt } = details;
  const [formattedViews] = useState(formatNumber(views));
  const [formattedDate] = useState(formatDate(Date.parse(createdAt), true));
  const [isDeleting, setDeleting] = useState(false);

  useEffect(() => {
    router.prefetch(`/panel/announcements/${uuid}`);
    router.prefetch(`/panel/admin/announcements/edit/${uuid}`);
  }, []);

  const openAnnouncement = () => {
    router.push(`/panel/announcements/${uuid}`);
  };

  const editAnnouncement = (event) => {
    event.stopPropagation();
    router.push(`/panel/admin/announcements/edit/${uuid}`);
  };

  const handleDeleteAnnouncement = async (event) => {
    event.stopPropagation();
    setDeleting(true);
    const data = await deleteAnnouncement(uuid);
    const success = data.success;
    const error = data.error;
    if (success) {
      setAnnouncements((announcements) =>
        announcements.filter((announcement) => announcement.uuid !== uuid)
      );
      sendAlert(
        dispatch,
        "SUCCESS",
        "Announcement has been successfully deleted!",
        3
      );
    }
    if (error) {
      setDeleting(false);
      sendAlert(
        dispatch,
        "ERROR",
        "An unexpected error has occurred, please try again!",
        5
      );
    }
  };

  return (
    <div
      className="flex flex-col sm:flex-row sm:justify-between items-center space-y-4 sm:space-x-28 sm:space-y-0 px-5 py-4 hover:bg-grey-300 rounded-md shadow-card-1 duration-300 cursor-pointer"
      onClick={openAnnouncement}
    >
      <div className="flex flex-col">
        <h3 className="font-bold line-clamp-1 break-all">{title}</h3>
        <h6 className="text-sm -mt-0.5 line-clamp-1 break-all">
          {announcement}
        </h6>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-0.5">
            <AiFillEye size={18} />
            <span className="text-xs font-semibold line-clamp-1 break-all">
              {formattedViews}
            </span>
          </div>
          <span className="text-xs font-semibold line-clamp-1 break-all">
            {formattedDate}
          </span>
        </div>
      </div>
      <div className="flex flex-col xms:flex-row items-center space-y-2 xms:space-x-2 xms:space-y-0">
        <button
          className="button"
          onClick={editAnnouncement}
          disabled={isDeleting}
        >
          <FiEdit3 size={20} />
          <span className="text-sm font-bold uppercase">Edit</span>
        </button>
        <button
          className="button"
          onClick={handleDeleteAnnouncement}
          disabled={isDeleting}
        >
          {!isDeleting ? (
            <AiFillDelete size={20} />
          ) : (
            <CgSpinner className="animate-spin" size={20} />
          )}
          <span className="text-sm font-bold uppercase">Delete</span>
        </button>
      </div>
    </div>
  );
};

const AnnouncementLoading = () => {
  return (
    <div className="flex flex-col sm:flex-row sm:justify-between items-center space-y-4 sm:space-x-28 sm:space-y-0 px-5 py-4 rounded-md shadow-card-1">
      <div className="flex flex-col w-full">
        <div className="w-[80%] h-[24px] bg-grey-300 rounded-sm animate-pulse" />
        <div className="w-full h-[20px] mt-1 bg-grey-300 rounded-sm animate-pulse" />
        <div className="flex items-center space-x-2 mt-1">
          <div className="w-[55px] h-[18px] bg-grey-300 rounded-sm animate-pulse" />
          <div className="w-[65px] h-[18px] bg-grey-300 rounded-sm animate-pulse" />
        </div>
      </div>
      <div className="flex flex-col xms:flex-row items-center space-y-2 xms:space-x-2 xms:space-y-0">
        <div className="w-[93px] h-[36px] bg-grey-300 rounded-full animate-pulse" />
        <div className="w-[115px] h-[36px] bg-grey-300 rounded-full animate-pulse" />
      </div>
    </div>
  );
};

const Announcements = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isRouterReady = router.isReady;
  const { search } = router.query;
  const [isLoading, setLoading] = useState(true);
  const [announcements, setAnnouncements] = useState([]);
  const [page, setPage] = useState(0);
  const [isHoveringMobilePanelMenuButton, setHoveringMobilePanelMenuButton] =
    useState(false);
  const [
    isHoveringCreateAnnouncementButton,
    setHoveringCreateAnnouncementButton,
  ] = useState(false);
  const [isHoveringSearchButton, setHoveringSearchButton] = useState(false);
  const isMobileBreakpoint = useBreakpoint(879, true);

  useEffect(() => {
    router.prefetch("/panel/admin/announcements/create");
  }, []);

  useEffect(() => {
    if (isRouterReady) {
      (async () => {
        setLoading(true);
        setAnnouncements([]);
        if (!search) {
          const data = await getAnnouncements(page + 1);
          const success = data.success;
          const error = data.error;
          if (success) {
            const announcements = data.announcements;
            if (announcements.length !== 0) {
              setPage((page) => page + 1);
              setAnnouncements(announcements);
            } else {
              setPage(0);
            }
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
        } else {
          const data = await searchAnnouncements(search);
          const success = data.success;
          const error = data.error;
          if (success) {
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
        }
      })();
    }
  }, [isRouterReady, search]);

  useEffect(() => {
    if (!isLoading && isRouterReady && !search) {
      window.addEventListener("scroll", handleScroll);
      return () => {
        window.removeEventListener("scroll", handleScroll);
      };
    }
  }, [isLoading, isRouterReady, search]);

  const handleScroll = () => {
    const scroll =
      (document.scrollTop / (document.scrollHeight - document.clientHeight)) *
      100;
    if (scroll <= -85 && page !== 0) {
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

  const updateMobilePanelMenuOpen = () => {
    updateMobilePanelMenu(dispatch);
  };

  const openCreateAnnouncement = () => {
    router.push("/panel/admin/announcements/create");
  };

  const openSearch = () => {
    updateFloating(dispatch, "SEARCH", { type: "ANNOUNCEMENTS" });
  };

  return (
    <div className="flex flex-col h-screen select-none">
      <div className="flex justify-between items-center space-x-4 px-4 py-2 bg-white shadow-md">
        <div className="flex items-center space-x-2">
          {isMobileBreakpoint ? (
            <div className="flex flex-col items-center relative">
              <button
                className="p-1.5 hover:bg-grey-300 rounded-full duration-300"
                onClick={updateMobilePanelMenuOpen}
                onMouseEnter={() => setHoveringMobilePanelMenuButton(true)}
                onMouseLeave={() => setHoveringMobilePanelMenuButton(false)}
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
          ) : null}
          <div className="flex flex-col items-center relative">
            <button
              className="p-1.5 hover:bg-grey-300 rounded-full duration-300"
              onClick={openCreateAnnouncement}
              onMouseEnter={() => setHoveringCreateAnnouncementButton(true)}
              onMouseLeave={() => setHoveringCreateAnnouncementButton(false)}
            >
              <IoMdAddCircle size={24} />
            </button>
            <AnimatePresence>
              {isHoveringCreateAnnouncementButton && !isMobileBreakpoint ? (
                <motion.span
                  className="absolute z-30 min-w-max text-xs font-bold uppercase px-2 py-1 bg-default rounded-md shadow-md"
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 43, opacity: 1 }}
                  exit={{ y: 40, opacity: 0 }}
                  transition={{ type: "easeInOut" }}
                >
                  Create announcement
                </motion.span>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className="flex flex-col items-center relative">
            <button
              className="p-1.5 hover:bg-grey-300 rounded-full duration-300"
              onClick={openSearch}
              onMouseEnter={() => setHoveringSearchButton(true)}
              onMouseLeave={() => setHoveringSearchButton(false)}
              disabled={isLoading}
            >
              <HiDocumentSearch size={24} />
            </button>
            <AnimatePresence>
              {isHoveringSearchButton && !isMobileBreakpoint ? (
                <motion.span
                  className="absolute -right-3 z-30 min-w-max text-xs font-bold uppercase px-2 py-1 bg-default rounded-md shadow-md"
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 43, opacity: 1 }}
                  exit={{ y: 40, opacity: 0 }}
                  transition={{ type: "easeInOut" }}
                >
                  Search
                </motion.span>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>
      <div className="flex flex-col h-full px-5 pt-6 pb-5 tm:px-10 tm:pb-10 overflow-y-auto">
        {(isLoading && search) ||
        (!isLoading && search && announcements.length !== 0) ? (
          <div className="flex items-center space-x-2 mb-6">
            <BiSearchAlt size={30} />
            <h1 className="text-[1.3rem] font-bold uppercase line-clamp-1 break-all">
              Search results for{" "}
              <span className="normal-case">&apos;{search}&apos;</span>
            </h1>
          </div>
        ) : null}
        <div className="flex flex-col space-y-4 h-full">
          {!isLoading ? (
            !search || announcements.length !== 0 ? (
              announcements.map((announcement) => (
                <Announcement
                  details={announcement}
                  router={router}
                  setAnnouncements={setAnnouncements}
                  key={announcement.uuid}
                />
              ))
            ) : (
              <div className="flex flex-col justify-center items-center h-full">
                <h1 className="text-[1.3rem] font-bold text-center uppercase">
                  There are no results for{" "}
                  <span className="normal-case">&apos;{search}&apos;</span>
                </h1>
              </div>
            )
          ) : (
            <>
              <AnnouncementLoading />
              <AnnouncementLoading />
              <AnnouncementLoading />
              <AnnouncementLoading />
              <AnnouncementLoading />
              <AnnouncementLoading />
              <AnnouncementLoading />
              <AnnouncementLoading />
              <AnnouncementLoading />
              <AnnouncementLoading />
              <AnnouncementLoading />
              <AnnouncementLoading />
              <AnnouncementLoading />
              <AnnouncementLoading />
              <AnnouncementLoading />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Announcements;
