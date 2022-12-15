import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateMobilePanelMenu } from "../../store/actions";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import Drawer from "../../components/utils/Drawer";
import {
  BsFillMegaphoneFill,
  BsFillFolderFill,
  BsTrashFill,
  BsFillWalletFill,
  BsFillPieChartFill,
  BsFillGearFill,
  BsFillCreditCard2BackFill,
} from "react-icons/bs";
import {
  FaIdCard,
  FaListAlt,
  FaChartArea,
  FaFileInvoiceDollar,
} from "react-icons/fa";
import { IoMegaphoneSharp } from "react-icons/io5";
import { MdReportProblem } from "react-icons/md";

const MobilePanelMenu = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const path = router.pathname;
  const isMobilePanelMenu = state.app.isMobilePanelMenu;
  const { avatar, username, email, isAdmin, newAnnouncements } =
    state.profile.user;

  const closeMobilePanelMenu = () => {
    if (isMobilePanelMenu) {
      updateMobilePanelMenu(dispatch);
    }
  };

  useEffect(() => {
    router.events.on("routeChangeComplete", handleRouteChange);
    return () => {
      router.events.off("routeChangeComplete", handleRouteChange);
    };
  }, [isMobilePanelMenu]);

  const handleRouteChange = () => {
    closeMobilePanelMenu();
  };

  return (
    <Drawer
      isShow={isMobilePanelMenu}
      translate={350}
      onClose={closeMobilePanelMenu}
    >
      <div className="flex flex-col z-20 shrink-0 w-[210px] xsms:w-[240px] xms:w-[300px] h-screen bg-white shadow-card-1 select-none">
        <div className="flex items-center space-x-3 px-4 py-3 border-b border-black/[0.09] shadow-md">
          <div className="relative shrink-0 w-[45px] h-[45px] bg-grey-300 rounded-full shadow-card-1">
            <Image
              className="rounded-full object-cover"
              src={avatar}
              alt=""
              fill
            />
          </div>
          <div className="flex flex-col">
            <h3 className="text-sm font-bold line-clamp-1 break-all">
              {username}
            </h3>
            <h5 className="text-sm line-clamp-1 break-all">{email}</h5>
          </div>
        </div>
        <div className="flex flex-col space-y-4 h-full pt-4 overflow-y-auto">
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase line-clamp-1 break-all mb-1 ml-3">
              General
            </span>
            <Link
              className={`flex justify-between items-center space-x-4 pl-6 pr-2 py-2 ${
                path.startsWith("/panel/announcements")
                  ? "bg-grey-200"
                  : "hover:bg-grey-300"
              } duration-300`}
              href="/panel/announcements"
            >
              <div className="flex items-center space-x-2">
                <BsFillMegaphoneFill size={22} />
                <span className="text-sm font-bold uppercase line-clamp-1 break-all">
                  Announcements
                </span>
              </div>
              {newAnnouncements !== 0 ? (
                <div className="flex flex-col shrink-0 justify-center items-center w-[22px] h-[22px] bg-red-500 rounded-full">
                  <span className="text-[11px] leading-[11px] font-bold">
                    {newAnnouncements}
                  </span>
                </div>
              ) : null}
            </Link>
            <Link
              className={`flex items-center space-x-2 px-6 py-2 ${
                path === "/panel" ? "bg-grey-200" : "hover:bg-grey-300"
              } duration-300`}
              href="/panel"
            >
              <BsFillFolderFill size={22} />
              <span className="text-sm font-bold uppercase line-clamp-1 break-all">
                Files
              </span>
            </Link>
            <Link
              className={`flex items-center space-x-2 px-6 py-2 ${
                path.startsWith("/panel/trash")
                  ? "bg-grey-200"
                  : "hover:bg-grey-300"
              } duration-300`}
              href="/panel/trash"
            >
              <BsTrashFill size={22} />
              <span className="text-sm font-bold uppercase line-clamp-1 break-all">
                Trash
              </span>
            </Link>
            <Link
              className={`flex items-center space-x-2 px-6 py-2 ${
                path.startsWith("/panel/payments")
                  ? "bg-grey-200"
                  : "hover:bg-grey-300"
              } duration-300`}
              href="/panel/payments"
            >
              <BsFillWalletFill size={22} />
              <span className="text-sm font-bold uppercase line-clamp-1 break-all">
                Payments
              </span>
            </Link>
            <Link
              className={`flex items-center space-x-2 px-6 py-2 ${
                path.startsWith("/panel/stats")
                  ? "bg-grey-200"
                  : "hover:bg-grey-300"
              } duration-300`}
              href="/panel/stats"
            >
              <BsFillPieChartFill size={22} />
              <span className="text-sm font-bold uppercase line-clamp-1 break-all">
                Stats
              </span>
            </Link>
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase line-clamp-1 break-all mb-1 ml-3">
              Personal
            </span>
            <Link
              className={`flex items-center space-x-2 px-6 py-2 ${
                path.startsWith("/panel/profile/plans")
                  ? "bg-grey-200"
                  : "hover:bg-grey-300"
              } duration-300`}
              href="/panel/profile/plans"
            >
              <FaIdCard size={22} />
              <span className="text-sm font-bold uppercase line-clamp-1 break-all">
                Plans
              </span>
            </Link>
            <Link
              className={`flex items-center space-x-2 px-6 py-2 ${
                path.startsWith("/panel/profile/configuration")
                  ? "bg-grey-200"
                  : "hover:bg-grey-300"
              } duration-300`}
              href="/panel/profile/configuration"
            >
              <BsFillGearFill size={22} />
              <span className="text-sm font-bold uppercase line-clamp-1 break-all">
                Configuration
              </span>
            </Link>
            <Link
              className={`flex items-center space-x-2 px-6 py-2 ${
                path.startsWith("/panel/profile/wallet")
                  ? "bg-grey-200"
                  : "hover:bg-grey-300"
              } duration-300`}
              href="/panel/profile/wallet"
            >
              <BsFillCreditCard2BackFill size={22} />
              <span className="text-sm font-bold uppercase line-clamp-1 break-all">
                Wallet
              </span>
            </Link>
          </div>
          {isAdmin ? (
            <div className="flex flex-col">
              <span className="text-xs font-bold uppercase line-clamp-1 break-all mb-1 ml-3">
                Admin
              </span>
              <Link
                className={`flex items-center space-x-2 px-6 py-2 ${
                  path.startsWith("/panel/admin/users")
                    ? "bg-grey-200"
                    : "hover:bg-grey-300"
                } duration-300`}
                href="/panel/admin/users"
              >
                <FaListAlt size={22} />
                <span className="text-sm font-bold uppercase line-clamp-1 break-all">
                  Users
                </span>
              </Link>
              <Link
                className={`flex items-center space-x-2 px-6 py-2 ${
                  path.startsWith("/panel/admin/stats")
                    ? "bg-grey-200"
                    : "hover:bg-grey-300"
                } duration-300`}
                href="/panel/admin/stats"
              >
                <FaChartArea size={22} />
                <span className="text-sm font-bold uppercase line-clamp-1 break-all">
                  Stats
                </span>
              </Link>
              <Link
                className={`flex items-center space-x-2 px-6 py-2 ${
                  path.startsWith("/panel/admin/announcements")
                    ? "bg-grey-200"
                    : "hover:bg-grey-300"
                } duration-300`}
                href="/panel/admin/announcements"
              >
                <IoMegaphoneSharp size={22} />
                <span className="text-sm font-bold uppercase line-clamp-1 break-all">
                  Announcements
                </span>
              </Link>
              <Link
                className={`flex items-center space-x-2 px-6 py-2 ${
                  path.startsWith("/panel/admin/reports")
                    ? "bg-grey-200"
                    : "hover:bg-grey-300"
                } duration-300`}
                href="/panel/admin/reports"
              >
                <MdReportProblem size={22} />
                <span className="text-sm font-bold uppercase line-clamp-1 break-all">
                  Reports
                </span>
              </Link>
              <Link
                className={`flex items-center space-x-2 px-6 py-2 ${
                  path.startsWith("/panel/admin/payments")
                    ? "bg-grey-200"
                    : "hover:bg-grey-300"
                } duration-300`}
                href="/panel/admin/payments"
              >
                <FaFileInvoiceDollar size={22} />
                <span className="text-sm font-bold uppercase line-clamp-1 break-all">
                  Payments
                </span>
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    </Drawer>
  );
};

export default MobilePanelMenu;
