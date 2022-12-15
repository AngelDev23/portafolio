import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateMobilePanelMenu, updateFloating } from "../../../store/actions";
import { useRouter } from "next/router";
import useBreakpoint from "../../../hooks/useBreakpoint";
import { motion, AnimatePresence } from "framer-motion";
import {
  getReports,
  searchReports,
  dismissDownloadReport,
} from "../../../api/reports";
import {
  formatDate,
  checkImageFile,
  checkVideoFile,
  checkAudioFile,
} from "../../../utils/utils";
import { HiMenuAlt1, HiDocumentSearch } from "react-icons/hi";
import { AiFillFilter, AiFillDelete } from "react-icons/ai";
import {
  FcOpenedFolder,
  FcFile,
  FcImageFile,
  FcVideoFile,
  FcAudioFile,
} from "react-icons/fc";
import { CgSpinner } from "react-icons/cg";

const Report = ({ details, dispatch }) => {
  const { report, createdAt } = details;
  const { uuid, type, name, clasification, mimetype } = report;
  const [formattedDate] = useState(formatDate(Date.parse(createdAt), true));
  const isImageFile = checkImageFile(mimetype);
  const isVideoFile = checkVideoFile(mimetype);
  const isAudioFile = checkAudioFile(mimetype);
  const [isDeleting, setDeleting] = useState(false);

  const openReport = () => {
    updateFloating(dispatch, "REPORT", details);
  };

  const handleDeleteReport = async (event) => {
    event.stopPropagation();
    setDeleting(true);
    const data = await dismissDownloadReport(uuid);
    const success = data.success;
    const error = data.error;
    if (success) {
      setReports((reports) => reports.filter((report) => report.uuid !== uuid));
      sendAlert(
        dispatch,
        "SUCCESS",
        "Report has been successfully deleted!",
        3
      );
    }
    if (error) {
      setDeleting(false);
      const errorMessage = data.message;
      if (errorMessage === "User not found") {
        setReports((reports) =>
          reports.filter((report) => report.uuid !== uuid)
        );
        sendAlert(
          dispatch,
          "SUCCESS",
          "Report has been successfully deleted!",
          3
        );
        return;
      }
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
      className="flex flex-col tm:flex-row tm:justify-between items-center space-y-4 tm:space-x-4 tm:space-y-0 p-3 hover:bg-grey-300 rounded-md shadow-card-1 duration-300 cursor-pointer"
      onClick={openReport}
    >
      <div className="flex items-center space-x-2">
        {type === "FOLDER" ? (
          <FcOpenedFolder size={30} />
        ) : type === "FILE" ? (
          isImageFile ? (
            <FcImageFile size={30} />
          ) : isVideoFile ? (
            <FcVideoFile size={30} />
          ) : isAudioFile ? (
            <FcAudioFile size={30} />
          ) : (
            <FcFile size={30} />
          )
        ) : null}
        <div className="flex flex-col">
          <h3 className="text-sm font-bold line-clamp-1 break-all">{name}</h3>
          <span className="text-xs line-clamp-1 break-all">
            {formattedDate}
          </span>
        </div>
      </div>
      <div className="flex items-center">
        <button
          className="button"
          onClick={handleDeleteReport}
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

const Reports = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isRouterReady = router.isReady;
  const { search } = router.query;
  const [isLoading, setLoading] = useState(true);
  const [reports, setReports] = useState([]);
  const [page, setPage] = useState(0);
  const [timeFilter, setTimeFilter] = useState("MOST_RECENT");
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const update = state.app.update;
  const [isHoveringMobilePanelMenuButton, setHoveringMobilePanelMenuButton] =
    useState(false);
  const [isHoveringSearchButton, setHoveringSearchButton] = useState(false);
  const [isHoveringFilterButton, setHoveringFilterButton] = useState(false);
  const isMobileBreakpoint = useBreakpoint(879, true);

  useEffect(() => {
    if (isRouterReady) {
      (async () => {
        setLoading(true);
        setReports([]);
        if (!search) {
          const data = await getReports(page + 1);
          const success = data.success;
          const error = data.error;
          if (success) {
            const reports = data.reports;
            if (reports.length !== 0) {
              setPage((page) => page + 1);
              setReports(reports);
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
          const data = await searchReports(search);
          const success = data.success;
          const error = data.error;
          if (success) {
            const reports = data.reports;
            setReports(reports);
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
        const data = await getReports(page + 1);
        const success = data.success;
        const error = data.error;
        if (success) {
          const reports = data.reports;
          if (reports.length !== 0) {
            setPage(page + 1);
            setReports((currentReports) => [...currentReports, ...reports]);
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

  const openSearch = () => {
    updateFloating(dispatch, "SEARCH", { type: "REPORTS" });
  };

  const updateReportsFilter = () => {
    updateFloating(dispatch, "FILTER", {
      type: "REPORTS",
      filters: { time: timeFilter, status: statusFilter },
    });
  };

  useEffect(() => {
    if (update && update.type === "REPORTS") {
      const filters = update.data.filters;
      setTimeFilter(filters.time);
      setStatusFilter(filters.status);
    }
  }, [update]);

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
                  className="absolute z-30 min-w-max text-xs font-bold uppercase px-2 py-1 bg-default rounded-md shadow-md"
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
          <div className="flex flex-col items-center relative">
            <button
              className="p-1.5 hover:bg-grey-300 rounded-full duration-300"
              onClick={updateReportsFilter}
              onMouseEnter={() => setHoveringFilterButton(true)}
              onMouseLeave={() => setHoveringFilterButton(false)}
            >
              <AiFillFilter size={24} />
            </button>
            <AnimatePresence>
              {isHoveringFilterButton && !isMobileBreakpoint ? (
                <motion.span
                  className="absolute -right-3 z-30 min-w-max text-xs font-bold uppercase px-2 py-1 bg-default rounded-md shadow-md"
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 43, opacity: 1 }}
                  exit={{ y: 40, opacity: 0 }}
                  transition={{ type: "easeInOut" }}
                >
                  Filter
                </motion.span>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>
      <div className="flex flex-col h-full space-y-4 p-5 tm:p-10 overflow-y-auto">
        {reports.map((report) => (
          <Report details={report} dispatch={dispatch} key={report.uuid} />
        ))}
      </div>
    </div>
  );
};

export default Reports;
