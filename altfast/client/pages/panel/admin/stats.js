import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { updateMobilePanelMenu, sendAlert } from "../../../store/actions";
import { motion, AnimatePresence } from "framer-motion";
import useBreakpoint from "../../../hooks/useBreakpoint";
import { getStats } from "../../../api/admin";
import { HiMenuAlt1 } from "react-icons/hi";
import { BsFillEyeFill, BsFillFolderFill } from "react-icons/bs";
import { FaUsers, FaFileInvoiceDollar } from "react-icons/fa";
import { FiLink2 } from "react-icons/fi";
import { ImDownload3 } from "react-icons/im";
import { MdReportProblem } from "react-icons/md";
import { GoTriangleUp, GoTriangleDown } from "react-icons/go";

const Stats = () => {
  const dispatch = useDispatch();
  const [isLoading, setLoading] = useState(true);
  const [isHoveringMobilePanelMenuButton, setHoveringMobilePanelMenuButton] =
    useState(false);
  const [todayVisits, setTodayVisits] = useState();
  const [todayVisitsGrowing, setTodayVisitsGrowing] = useState();
  const [yesterdayVisits, setYesterdayVisits] = useState();
  const [yesterdayVisitsGrowing, setYesterdayVisitsGrowing] = useState();
  const [lastWeekVisits, setLastWeekVisits] = useState();
  const [lastWeekVisitsGrowing, setLastWeekVisitsGrowing] = useState();
  const [lastMonthVisits, setLastMonthVisits] = useState();
  const [lastMonthVisitsGrowing, setLastMonthVisitsGrowing] = useState();
  const [todayUsers, setTodayUsers] = useState();
  const [todayUsersGrowing, setTodayUsersGrowing] = useState();
  const [yesterdayUsers, setYesterdayUsers] = useState();
  const [yesterdayUsersGrowing, setYesterdayUsersGrowing] = useState();
  const [lastWeekUsers, setLastWeekUsers] = useState();
  const [lastWeekUsersGrowing, setLastWeekUsersGrowing] = useState();
  const [lastMonthUsers, setLastMonthUsers] = useState();
  const [lastMonthUsersGrowing, setLastMonthUsersGrowing] = useState();
  const [todayPayments, setTodayPayments] = useState();
  const [todayPaymentsGrowing, setTodayPaymentsGrowing] = useState();
  const [yesterdayPayments, setYesterdayPayments] = useState();
  const [yesterdayPaymentsGrowing, setYesterdayPaymentsGrowing] = useState();
  const [lastWeekPayments, setLastWeekPayments] = useState();
  const [lastWeekPaymentsGrowing, setLastWeekPaymentsGrowing] = useState();
  const [lastMonthPayments, setLastMonthPayments] = useState();
  const [lastMonthPaymentsGrowing, setLastMonthPaymentsGrowing] = useState();
  const [todayFiles, setTodayFiles] = useState();
  const [todayFilesGrowing, setTodayFilesGrowing] = useState();
  const [yesterdayFiles, setYesterdayFiles] = useState();
  const [yesterdayFilesGrowing, setYesterdayFilesGrowing] = useState();
  const [lastWeekFiles, setLastWeekFiles] = useState();
  const [lastWeekFilesGrowing, setLastWeekFilesGrowing] = useState();
  const [lastMonthFiles, setLastMonthFiles] = useState();
  const [lastMonthFilesGrowing, setLastMonthFilesGrowing] = useState();
  const [todayLinks, setTodayLinks] = useState();
  const [todayLinksGrowing, setTodayLinksGrowing] = useState();
  const [yesterdayLinks, setYesterdayLinks] = useState();
  const [yesterdayLinksGrowing, setYesterdayLinksGrowing] = useState();
  const [lastWeekLinks, setLastWeekLinks] = useState();
  const [lastWeekLinksGrowing, setLastWeekLinksGrowing] = useState();
  const [lastMonthLinks, setLastMonthLinks] = useState();
  const [lastMonthLinksGrowing, setLastMonthLinksGrowing] = useState();
  const [todayDownloads, setTodayDownloads] = useState();
  const [todayDownloadsGrowing, setTodayDownloadsGrowing] = useState();
  const [yesterdayDownloads, setYesterdayDownloads] = useState();
  const [yesterdayDownloadsGrowing, setYesterdayDownloadsGrowing] = useState();
  const [lastWeekDownloads, setLastWeekDownloads] = useState();
  const [lastWeekDownloadsGrowing, setLastWeekDownloadsGrowing] = useState();
  const [lastMonthDownloads, setLastMonthDownloads] = useState();
  const [lastMonthDownloadsGrowing, setLastMonthDownloadsGrowing] = useState();
  const [todayReports, setTodayReports] = useState();
  const [todayReportsGrowing, setTodayReportsGrowing] = useState();
  const [yesterdayReports, setYesterdayReports] = useState();
  const [yesterdayReportsGrowing, setYesterdayReportsGrowing] = useState();
  const [lastWeekReports, setLastWeekReports] = useState();
  const [lastWeekReportsGrowing, setLastWeekReportsGrowing] = useState();
  const [lastMonthReports, setLastMonthReports] = useState();
  const [lastMonthReportsGrowing, setLastMonthReportsGrowing] = useState();
  const isMobileBreakpoint = useBreakpoint(879, true);

  useEffect(() => {
    (async () => {
      const authToken = localStorage.getItem("authToken");
      const data = await getStats(authToken);
      const success = data.success;
      const error = data.error;
      if (success) {
        const stats = data.stats;
        const visits = stats.visits;
        const users = stats.users;
        const payments = stats.payments;
        const files = stats.files;
        const links = stats.links;
        const downloads = stats.downloads;
        const reports = stats.reports;
        const todayVisits = visits.todayVisits;
        const todayVisitsGrowing = visits.todayVisitsGrowing;
        const yesterdayVisits = visits.yesterdayVisits;
        const yesterdayVisitsGrowing = visits.yesterdayVisitsGrowing;
        const lastWeekVisits = visits.lastWeekVisits;
        const lastWeekVisitsGrowing = visits.lastWeekVisitsGrowing;
        const lastMonthVisits = visits.lastMonthVisits;
        const lastMonthVisitsGrowing = visits.lastMonthVisitsGrowing;
        const todayUsers = users.todayUsers;
        const todayUsersGrowing = users.todayUsersGrowing;
        const yesterdayUsers = users.yesterdayUsers;
        const yesterdayUsersGrowing = users.yesterdayUsersGrowing;
        const lastWeekUsers = users.lastWeekUsers;
        const lastWeekUsersGrowing = users.lastWeekUsersGrowing;
        const lastMonthUsers = users.lastMonthUsers;
        const lastMonthUsersGrowing = users.lastMonthUsersGrowing;
        const todayPayments = payments.todayPayments;
        const todayPaymentsGrowing = payments.todayPaymentsGrowing;
        const yesterdayPayments = payments.yesterdayPayments;
        const yesterdayPaymentsGrowing = payments.yesterdayPaymentsGrowing;
        const lastWeekPayments = payments.lastWeekPayments;
        const lastWeekPaymentsGrowing = payments.lastWeekPaymentsGrowing;
        const lastMonthPayments = payments.lastMonthPayments;
        const lastMonthPaymentsGrowing = payments.lastMonthPaymentsGrowing;
        const todayFiles = files.todayFiles;
        const todayFilesGrowing = files.todayFilesGrowing;
        const yesterdayFiles = files.yesterdayFiles;
        const yesterdayFilesGrowing = files.yesterdayFilesGrowing;
        const lastWeekFiles = files.lastWeekFiles;
        const lastWeekFilesGrowing = files.lastWeekFilesGrowing;
        const lastMonthFiles = files.lastMonthFiles;
        const lastMonthFilesGrowing = files.lastMonthFilesGrowing;
        const todayLinks = links.todayLinks;
        const todayLinksGrowing = links.todayLinksGrowing;
        const yesterdayLinks = links.yesterdayLinks;
        const yesterdayLinksGrowing = links.yesterdayLinksGrowing;
        const lastWeekLinks = links.lastWeekLinks;
        const lastWeekLinksGrowing = links.lastWeekLinksGrowing;
        const lastMonthLinks = links.lastMonthLinks;
        const lastMonthLinksGrowing = links.lastMonthLinksGrowing;
        const todayDownloads = downloads.todayDownloads;
        const todayDownloadsGrowing = downloads.todayDownloadGrowing;
        const yesterdayDownloads = downloads.yesterdayDownloads;
        const yesterdayDownloadsGrowing = downloads.yesterdayDownloadGrowing;
        const lastWeekDownloads = downloads.lastWeekDownloads;
        const lastWeekDownloadsGrowing = downloads.lastWeekDownloadGrowing;
        const lastMonthDownloads = downloads.lastMonthDownloads;
        const lastMonthDownloadsGrowing = downloads.lastMonthDownloadsGrowing;
        const todayReports = reports.todayReports;
        const todayReportsGrowing = reports.todayReportsGrowing;
        const yesterdayReports = reports.yesterdayReports;
        const yesterdayReportsGrowing = reports.yestedayReportsGrowing;
        const lastWeekReports = reports.lastWeekReports;
        const lastWeekReportsGrowing = reports.lastWeekReportsGrowing;
        const lastMonthReports = reports.lastMonthReports;
        const lastMonthReportsGrowing = reports.lastMonthReportsGrowing;
        setTodayVisits(todayVisits);
        setTodayVisitsGrowing(todayVisitsGrowing);
        setYesterdayVisits(yesterdayVisits);
        setYesterdayVisitsGrowing(yesterdayVisitsGrowing);
        setLastWeekVisits(lastWeekVisits);
        setLastWeekVisitsGrowing(lastWeekVisitsGrowing);
        setLastMonthVisits(lastMonthVisits);
        setLastMonthVisitsGrowing(lastMonthVisitsGrowing);
        setTodayUsers(todayUsers);
        setTodayUsersGrowing(todayUsersGrowing);
        setYesterdayUsers(yesterdayUsers);
        setYesterdayUsersGrowing(yesterdayUsersGrowing);
        setLastWeekUsers(lastWeekUsers);
        setLastWeekUsersGrowing(lastWeekUsersGrowing);
        setLastMonthUsers(lastMonthUsers);
        setLastMonthUsersGrowing(lastMonthUsersGrowing);
        setTodayPayments(todayPayments);
        setTodayPaymentsGrowing(todayPaymentsGrowing);
        setYesterdayPayments(yesterdayPayments);
        setYesterdayPaymentsGrowing(yesterdayPaymentsGrowing);
        setLastWeekPayments(lastWeekPayments);
        setLastWeekPaymentsGrowing(lastWeekPaymentsGrowing);
        setLastMonthPayments(lastMonthPayments);
        setLastMonthPaymentsGrowing(lastMonthPaymentsGrowing);
        setTodayFiles(todayFiles);
        setTodayFilesGrowing(todayFilesGrowing);
        setYesterdayFiles(yesterdayFiles);
        setYesterdayFilesGrowing(yesterdayFilesGrowing);
        setLastWeekFiles(lastWeekFiles);
        setLastWeekFilesGrowing(lastWeekFilesGrowing);
        setLastMonthFiles(lastMonthFiles);
        setLastMonthFilesGrowing(lastMonthFilesGrowing);
        setTodayLinks(todayLinks);
        setTodayLinksGrowing(todayLinksGrowing);
        setYesterdayLinks(yesterdayLinks);
        setYesterdayLinksGrowing(yesterdayLinksGrowing);
        setLastWeekLinks(lastWeekLinks);
        setLastWeekLinksGrowing(lastWeekLinksGrowing);
        setLastMonthLinks(lastMonthLinks);
        setLastMonthLinksGrowing(lastMonthLinksGrowing);
        setTodayDownloads(todayDownloads);
        setTodayDownloadsGrowing(todayDownloadsGrowing);
        setYesterdayDownloads(yesterdayDownloads);
        setYesterdayDownloadsGrowing(yesterdayDownloadsGrowing);
        setLastWeekDownloads(lastWeekDownloads);
        setLastWeekDownloadsGrowing(lastWeekDownloadsGrowing);
        setLastMonthDownloads(lastMonthDownloads);
        setLastMonthDownloadsGrowing(lastMonthDownloadsGrowing);
        setTodayReports(todayReports);
        setTodayReportsGrowing(todayReportsGrowing);
        setYesterdayReports(yesterdayReports);
        setYesterdayReportsGrowing(yesterdayReportsGrowing);
        setLastWeekReports(lastWeekReports);
        setLastWeekReportsGrowing(lastWeekReportsGrowing);
        setLastMonthReports(lastMonthReports);
        setLastMonthReportsGrowing(lastMonthReportsGrowing);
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
      <div className="flex flex-col h-full p-5 tm:p-10 overflow-y-auto">
        <div className="flex flex-col space-y-12">
          <div className="flex flex-col space-y-4">
            {!isLoading ? (
              <div className="flex items-center space-x-2">
                <BsFillEyeFill size={28} />
                <span className="text-xl font-bold uppercase">Visits</span>
              </div>
            ) : (
              <div className="w-[95px] h-[28px] bg-grey-300 rounded-sm animate-pulse" />
            )}
            <div className="flex flex-col lgx:flex-row items-center space-y-2 lgx:space-x-2 lgx:space-y-0">
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Today</h3>
                  <div className="flex items-center space-x-2">
                    {todayVisitsGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {todayVisits}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Yesterday</h3>
                  <div className="flex items-center space-x-2">
                    {yesterdayVisitsGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {yesterdayVisits}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Last Week</h3>
                  <div className="flex items-center space-x-2">
                    {lastWeekVisitsGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {lastWeekVisits}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Last Month</h3>
                  <div className="flex items-center space-x-2">
                    {lastMonthVisitsGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {lastMonthVisits}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
            </div>
          </div>
          <div className="flex flex-col space-y-4">
            {!isLoading ? (
              <div className="flex items-center space-x-2">
                <FaUsers size={28} />
                <span className="text-xl font-bold uppercase">Users</span>
              </div>
            ) : (
              <div className="w-[95px] h-[28px] bg-grey-300 rounded-sm animate-pulse" />
            )}
            <div className="flex flex-col lgx:flex-row items-center space-y-2 lgx:space-x-2 lgx:space-y-0">
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Today</h3>
                  <div className="flex items-center space-x-2">
                    {todayUsersGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">{todayUsers}</span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Yesterday</h3>
                  <div className="flex items-center space-x-2">
                    {yesterdayUsersGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {yesterdayUsers}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Last Week</h3>
                  <div className="flex items-center space-x-2">
                    {lastWeekUsersGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {lastWeekUsers}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Last Month</h3>
                  <div className="flex items-center space-x-2">
                    {lastMonthUsersGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {lastMonthUsers}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
            </div>
          </div>
          <div className="flex flex-col space-y-4">
            {!isLoading ? (
              <div className="flex items-center space-x-2">
                <FaFileInvoiceDollar size={28} />
                <span className="text-xl font-bold uppercase">Payments</span>
              </div>
            ) : (
              <div className="w-[95px] h-[28px] bg-grey-300 rounded-sm animate-pulse" />
            )}
            <div className="flex flex-col lgx:flex-row items-center space-y-2 lgx:space-x-2 lgx:space-y-0">
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Today</h3>
                  <div className="flex items-center space-x-2">
                    {todayPaymentsGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {todayPayments}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Yesterday</h3>
                  <div className="flex items-center space-x-2">
                    {yesterdayPaymentsGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {yesterdayPayments}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Last Week</h3>
                  <div className="flex items-center space-x-2">
                    {lastWeekPaymentsGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {lastWeekPayments}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Last Month</h3>
                  <div className="flex items-center space-x-2">
                    {lastMonthPaymentsGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {lastMonthPayments}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
            </div>
          </div>
          <div className="flex flex-col space-y-4">
            {!isLoading ? (
              <div className="flex items-center space-x-2">
                <BsFillFolderFill size={28} />
                <span className="text-xl font-bold uppercase">Files</span>
              </div>
            ) : (
              <div className="w-[95px] h-[28px] bg-grey-300 rounded-sm animate-pulse" />
            )}
            <div className="flex flex-col lgx:flex-row items-center space-y-2 lgx:space-x-2 lgx:space-y-0">
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Today</h3>
                  <div className="flex items-center space-x-2">
                    {todayFilesGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">{todayFiles}</span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Yesterday</h3>
                  <div className="flex items-center space-x-2">
                    {yesterdayFilesGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {yesterdayFiles}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Last Week</h3>
                  <div className="flex items-center space-x-2">
                    {lastWeekFilesGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {lastWeekFiles}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Last Month</h3>
                  <div className="flex items-center space-x-2">
                    {lastMonthFilesGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {lastMonthFiles}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
            </div>
          </div>
          <div className="flex flex-col space-y-4">
            {!isLoading ? (
              <div className="flex items-center space-x-2">
                <FiLink2 size={28} />
                <span className="text-xl font-bold uppercase">Links</span>
              </div>
            ) : (
              <div className="w-[95px] h-[28px] bg-grey-300 rounded-sm animate-pulse" />
            )}
            <div className="flex flex-col lgx:flex-row items-center space-y-2 lgx:space-x-2 lgx:space-y-0">
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Today</h3>
                  <div className="flex items-center space-x-2">
                    {todayLinksGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">{todayLinks}</span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Yesterday</h3>
                  <div className="flex items-center space-x-2">
                    {yesterdayLinksGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {yesterdayLinks}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Last Week</h3>
                  <div className="flex items-center space-x-2">
                    {lastWeekLinksGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {lastWeekLinks}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Last Month</h3>
                  <div className="flex items-center space-x-2">
                    {lastMonthLinksGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {lastMonthLinks}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
            </div>
          </div>
          <div className="flex flex-col space-y-4">
            {!isLoading ? (
              <div className="flex items-center space-x-2">
                <ImDownload3 size={28} />
                <span className="text-xl font-bold uppercase">Downloads</span>
              </div>
            ) : (
              <div className="w-[95px] h-[28px] bg-grey-300 rounded-sm animate-pulse" />
            )}
            <div className="flex flex-col lgx:flex-row items-center space-y-2 lgx:space-x-2 lgx:space-y-0">
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Today</h3>
                  <div className="flex items-center space-x-2">
                    {todayDownloadsGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {todayDownloads}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Yesterday</h3>
                  <div className="flex items-center space-x-2">
                    {yesterdayDownloadsGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {yesterdayDownloads}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Last Week</h3>
                  <div className="flex items-center space-x-2">
                    {lastWeekDownloadsGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {lastWeekDownloads}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Last Month</h3>
                  <div className="flex items-center space-x-2">
                    {lastMonthDownloadsGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {lastMonthDownloads}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
            </div>
          </div>
          <div className="flex flex-col space-y-4">
            {!isLoading ? (
              <div className="flex items-center space-x-2">
                <MdReportProblem size={28} />
                <span className="text-xl font-bold uppercase">Reports</span>
              </div>
            ) : (
              <div className="w-[95px] h-[28px] bg-grey-300 rounded-sm animate-pulse" />
            )}
            <div className="flex flex-col lgx:flex-row items-center space-y-2 lgx:space-x-2 lgx:space-y-0">
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Today</h3>
                  <div className="flex items-center space-x-2">
                    {todayReportsGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {todayReports}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Yesterday</h3>
                  <div className="flex items-center space-x-2">
                    {yesterdayReportsGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {yesterdayReports}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Last Week</h3>
                  <div className="flex items-center space-x-2">
                    {lastWeekReportsGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {lastWeekReports}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex flex-col items-center w-full p-8 bg-default bg-opacity-50 rounded-md shadow-md">
                  <h3 className="text-lg font-bold uppercase">Last Month</h3>
                  <div className="flex items-center space-x-2">
                    {lastMonthReportsGrowing ? (
                      <GoTriangleUp size={20} />
                    ) : (
                      <GoTriangleDown size={20} />
                    )}
                    <span className="line-clamp-1 break-all">
                      {lastMonthReports}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[116px] bg-grey-300 rounded-md animate-pulse" />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stats;
