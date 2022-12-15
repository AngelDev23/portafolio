import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import {
  updateMobilePanelMenu,
  updateFloating,
  sendAlert,
} from "../../../../store/actions";
import Image from "next/image";
import { useRouter } from "next/router";
import useBreakpoint from "../../../../hooks/useBreakpoint";
import { motion, AnimatePresence } from "framer-motion";
import { getUsers, searchUsers, deleteUser } from "../../../../api/admin";
import { formatDate } from "../../../../utils/utils";
import { HiMenuAlt1, HiDocumentSearch } from "react-icons/hi";
import { BiSearchAlt } from "react-icons/bi";
import { AiFillDelete } from "react-icons/ai";
import { FiEdit3 } from "react-icons/fi";
import { CgSpinner } from "react-icons/cg";

const User = ({ details, dispatch, router, setUsers }) => {
  const { uuid, avatar, username, email, createdAt } = details;
  const [formattedDate] = useState(formatDate(Date.parse(createdAt), true));
  const [isDeleting, setDeleting] = useState(false);

  useEffect(() => {
    router.prefetch(`/panel/admin/users/edit/${uuid}`);
  }, []);

  const openUser = () => {
    updateFloating(dispatch, "USER", details);
  };

  const editUser = (event) => {
    event.stopPropagation();
    router.push(`/panel/admin/users/edit/${uuid}`);
  };

  const handleDeleteUser = async (event) => {
    event.stopPropagation();
    setDeleting(true);
    const data = await deleteUser(uuid);
    const success = data.success;
    const error = data.error;
    if (success) {
      setUsers((users) => users.filter((user) => user.uuid !== uuid));
      sendAlert(dispatch, "SUCCESS", "User has been successfully deleted!", 3);
    }
    if (error) {
      setDeleting(false);
      const errorMessage = data.message;
      if (errorMessage === "User not found") {
        setUsers((users) => users.filter((user) => user.uuid !== uuid));
        sendAlert(
          dispatch,
          "SUCCESS",
          "User has been successfully deleted!",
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
      className="flex flex-col xdsmtd:flex-row xdsmtd:justify-between items-center space-y-4 xdsmtd:space-x-8 xdsmtd:space-y-0 p-3 hover:bg-grey-300 rounded-md shadow-card-1 duration-300 cursor-pointer"
      onClick={openUser}
    >
      <div className="flex items-center space-x-4">
        <div className="relative shrink-0 w-[50px] h-[50px] bg-grey-300 rounded-full shadow-card-1">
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
          <h6 className="text-sm -mt-0.5 line-clamp-1 break-all">{email}</h6>
          <span className="text-xs line-clamp-1 break-all">
            {formattedDate}
          </span>
        </div>
      </div>
      <div className="flex flex-col xms:flex-row xms:items-center space-y-2 xms:space-x-2 xms:space-y-0 w-full xms:w-auto">
        <button className="button" onClick={editUser}>
          <FiEdit3 size={20} />
          <span className="text-sm font-bold uppercase">Edit</span>
        </button>
        <button
          className="button"
          onClick={handleDeleteUser}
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

const UserLoading = () => {
  return (
    <div className="flex flex-col xdsmtd:flex-row xdsmtd:justify-between items-center space-y-4 xdsmtd:space-x-8 xdsmtd:space-y-0 p-3 rounded-md shadow-card-1">
      <div className="flex items-center space-x-4">
        <div className="w-[50px] h-[50px] bg-grey-300 rounded-full animate-pulse" />
        <div className="flex flex-col">
          <div className="w-[100px] xsmsx:w-[120px] lgxmd:w-[70px] lxmr:w-[100px] lg:w-[120px] h-[20px] bg-grey-300 rounded-sm animate-pulse" />
          <div className="w-[130px] xsmsx:w-[165px] lgxmd:w-[90px] lxuw:w-[115px] lxmr:w-[145px] lg:w-[165px] h-[20px] mt-1 bg-grey-300 rounded-sm animate-pulse" />
          <div className="w-[85px] xsmsx:w-[100px] lgxmd:w-[50px] lxmr:w-[80px] lg:w-[85px] h-[16px] mt-1 bg-grey-300 rounded-sm animate-pulse" />
        </div>
      </div>
      <div className="flex flex-col xms:flex-row xms:items-center space-y-2 xms:space-x-2 xms:space-y-0 w-full xms:w-auto">
        <div className="w-full xms:w-[93px] h-[36px] bg-grey-300 rounded-full animate-pulse" />
        <div className="w-full xms:w-[115px] h-[36px] bg-grey-300 rounded-full animate-pulse" />
      </div>
    </div>
  );
};

const Users = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isRouterReady = router.isReady;
  const { search } = router.query;
  const [isLoading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(0);
  const [isHoveringMobilePanelMenuButton, setHoveringMobilePanelMenuButton] =
    useState(false);
  const [isHoveringSearchButton, setHoveringSearchButton] = useState(false);
  const isMobileBreakpoint = useBreakpoint(879, true);

  useEffect(() => {
    if (isRouterReady) {
      (async () => {
        setLoading(true);
        setUsers([]);
        if (!search) {
          const data = await getUsers(page + 1);
          const success = data.success;
          const error = data.error;
          if (success) {
            const users = data.users;
            if (users.length !== 0) {
              setPage((page) => page + 1);
              setUsers(users);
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
          const data = await searchUsers(search);
          const success = data.success;
          const error = data.error;
          if (success) {
            const users = data.users;
            setUsers(users);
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
        const data = await getUsers(page + 1);
        const success = data.success;
        const error = data.error;
        if (success) {
          const users = data.users;
          if (users.length !== 0) {
            setPage(page + 1);
            setUsers((currentUsers) => [...currentUsers, ...users]);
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
    updateFloating(dispatch, "SEARCH", { type: "USERS" });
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
        (!isLoading && search && users.length !== 0) ? (
          <div className="flex items-center space-x-2 mb-6">
            <BiSearchAlt size={30} />
            <h1 className="text-[1.3rem] font-bold uppercase line-clamp-1 break-all">
              Search results for{" "}
              <span className="normal-case">&apos;{search}&apos;</span>
            </h1>
          </div>
        ) : null}
        {!isLoading ? (
          !search || users.length !== 0 ? (
            users.map((user) => (
              <User
                details={user}
                dispatch={dispatch}
                router={router}
                setUsers={setUsers}
                key={user.uuid}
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
            <UserLoading />
            <UserLoading />
            <UserLoading />
            <UserLoading />
            <UserLoading />
            <UserLoading />
            <UserLoading />
            <UserLoading />
            <UserLoading />
            <UserLoading />
            <UserLoading />
            <UserLoading />
            <UserLoading />
            <UserLoading />
            <UserLoading />
          </>
        )}
      </div>
    </div>
  );
};

export default Users;
