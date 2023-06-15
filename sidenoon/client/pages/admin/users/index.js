import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  updateSearching,
  sendAlert,
  updateSearch,
} from "../../../store/actions";
import { useRouter } from "next/router";
import Image from "next/image";
import Error404 from "../../../pages/404";
import { checkAccess } from "../../../api/auth";
import { getUsers, searchUsers, deleteUser } from "../../../api/users";
import { formatNumber, formatDate } from "../../../utils/utils";
import { FiUsers } from "react-icons/fi";
import { RiUserSearchLine } from "react-icons/ri";
import { BiEditAlt } from "react-icons/bi";
import { AiOutlineDelete } from "react-icons/ai";
import { CgSpinner } from "react-icons/cg";

const UserLoading = () => {
  return (
    <div className="flex flex-col md:flex-row md:justify-between space-y-4 md:space-y-0 p-4 rounded-md shadow-card-2">
      <div className="flex justify-center items-center space-x-4">
        <div className="shrink-0 w-[50px] h-[50px] bg-grey-400 rounded-full animate-pulse" />
        <div className="flex flex-col">
          <div className="w-[110px] smx:w-[140px] h-[24px] bg-grey-400 rounded-sm animate-pulse" />
          <div className="w-[130px] smx:w-[160px] h-[20px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
          <div className="w-[95px] smx:w-[125px] h-[16px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
        </div>
      </div>
      <div className="flex flex-col tm:flex-row tm:justify-center tm:items-center space-y-2 tm:space-x-2 tm:space-y-0">
        <div className="w-full tm:w-[107px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
        <div className="w-full tm:w-[124px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
      </div>
    </div>
  );
};

const User = ({
  user,
  setUsers,
  setUsersCount,
  selfUUID,
  avatarImageCache,
  router,
}) => {
  const dispatch = useDispatch();
  const { uuid, username, email, createdAt } = user;
  const self = uuid === selfUUID;
  const [avatar] = useState(
    `${process.env.MEDIA_API_URL}/avatars/${uuid}${
      self ? `?random=${avatarImageCache}` : ""
    }`
  );
  const [date, setDate] = useState();
  const [isDeleting, setDeleting] = useState(false);

  useEffect(() => {
    setDate(formatDate(Date.parse(createdAt)));
  }, []);

  const handleDelete = async () => {
    setDeleting(true);
    const authToken = localStorage.getItem("authToken");
    const data = await deleteUser(uuid, authToken);
    const success = data.success;
    const error = data.error;
    if (success) {
      setUsers((users) => users.filter((user) => user.uuid !== uuid));
      setUsersCount((usersCount) => usersCount - 1);
      setDeleting(false);
      sendAlert(dispatch, "success", "¡Usuario eliminado correctamente!", 3);
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "User not found") {
        setUsers((users) => users.filter((user) => user.uuid !== uuid));
        setUsersCount((usersCount) => usersCount - 1);
        setDeleting(false);
        sendAlert(dispatch, "success", "¡Usuario eliminado correctamente!", 3);
        return;
      }
      setDeleting(false);
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  return (
    <div className="flex flex-col md:flex-row md:justify-between space-y-4 md:space-y-0 p-4 rounded-md shadow-card-2">
      <div className="flex justify-center items-center space-x-4">
        <div className="relative shrink-0 w-[50px] h-[50px] bg-grey-500 rounded-full">
          <Image
            className="rounded-full"
            src={avatar}
            alt=""
            layout="fill"
            objectFit="cover"
            priority
          />
        </div>
        <div className="flex flex-col">
          <h3 className="font-bold line-clamp-1 break-all">{username}</h3>
          <span className="text-sm line-clamp-1 break-all">{email}</span>
          <span className="text-xs font-semibold uppercase mt-1 line-clamp-1 break-all">
            {date}
          </span>
        </div>
      </div>
      <div className="flex flex-col tm:flex-row tm:justify-center tm:items-center space-y-2 tm:space-x-2 tm:space-y-0">
        <button
          className="button"
          onClick={() => router.push(`/admin/users/edit/${uuid}`)}
        >
          <BiEditAlt size={20} />
          <span className="text-sm font-bold uppercase">Editar</span>
        </button>
        <button className="button" onClick={handleDelete} disabled={isDeleting}>
          {!isDeleting ? (
            <AiOutlineDelete size={20} />
          ) : (
            <CgSpinner size={20} />
          )}
          <span className="text-sm font-bold uppercase">Eliminar</span>
        </button>
      </div>
    </div>
  );
};

const Users = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const selfUUID = state.profile.uuid;
  const avatarImageCache = state.profile.avatarImageCache;
  const routerReady = router.isReady;
  const path = router.pathname;
  const { search } = router.query;
  const searchingMode = state.app.search.mode;
  const searchingSearch = state.app.search.search;
  const [isAuthing, setAuthing] = useState(true);
  const [isAuthorized, setAuthorized] = useState(false);
  const [isLoading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [usersCount, setUsersCount] = useState(0);
  const [page, setPage] = useState(1);
  const [canHandleScroll, setCanHandleScroll] = useState(true);

  useEffect(() => {
    (async () => {
      const authToken = localStorage.getItem("authToken");
      const canAccess = await checkAccess(path, authToken);
      setAuthorized(canAccess);
      setAuthing(false);
    })();
  }, []);

  useEffect(() => {
    if (isAuthorized && routerReady) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        if (!search) {
          const data = await getUsers(page, authToken);
          const success = data.success;
          const error = data.error;
          if (success) {
            const users = data.users;
            const usersCount = data.usersCount;
            setUsers(users);
            setUsersCount(formatNumber(usersCount));
            if (isLoading) {
              setLoading(false);
            }
          }
          if (error) {
            sendAlert(
              dispatch,
              "error",
              "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
              5
            );
          }
        } else {
          const data = await searchUsers(search, authToken);
          const success = data.success;
          const error = data.error;
          if (success) {
            const users = data.users;
            const usersCount = data.usersCount;
            setUsers(users);
            setUsersCount(formatNumber(usersCount));
            if (isLoading) {
              setLoading(false);
            }
          }
          if (error) {
            sendAlert(
              dispatch,
              "error",
              "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
              5
            );
          }
        }
      })();
    }
  }, [isAuthorized, routerReady, search]);

  useEffect(() => {
    if (isAuthorized && searchingMode === "users" && searchingSearch) {
      (async () => {
        if (searchingSearch !== search) {
          router.push(`/admin/users?search=${searchingSearch}`);
        }
        const authToken = localStorage.getItem("authToken");
        const data = await searchUsers(searchingSearch, authToken);
        const success = data.success;
        const error = data.error;
        if (success) {
          const users = data.users;
          const usersCount = data.usersCount;
          setUsers(users);
          setUsersCount(formatNumber(usersCount));
        }
        if (error) {
          setUsers([]);
          setUsersCount(0);
          sendAlert(
            dispatch,
            "error",
            "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
            5
          );
        }
        updateSearch(dispatch);
        updateSearching(dispatch);
      })();
    }
  }, [searchingSearch]);

  useEffect(() => {
    router.prefetch("/admin/users/edit/[uuid]");
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handlePage);
    return () => {
      window.removeEventListener("scroll", handlePage);
    };
  }, [isLoading, search, page, canHandleScroll]);

  const handlePage = () => {
    if (!isLoading && !search && canHandleScroll) {
      const scroll =
        ((document.documentElement.scrollTop || document.body.scrollTop) /
          ((document.documentElement.scrollHeight ||
            document.body.scrollHeight) -
            document.documentElement.clientHeight)) *
        100;
      if (scroll >= 85 && page !== 0) {
        (async () => {
          setCanHandleScroll(false);
          const authToken = localStorage.getItem("authToken");
          const data = await getUsers(page + 1, authToken);
          const success = data.success;
          if (success) {
            const newUsers = data.users.filter(
              (newUser) => !users.some((user) => user.uuid === newUser.uuid)
            );
            if (newUsers.length !== 0) {
              setPage((page) => page + 1);
              const usersCount = data.usersCount;
              setUsers((users) => users.concat(newUsers));
              setUsersCount(formatNumber(usersCount));
            } else {
              setPage(0);
            }
          }
          setCanHandleScroll(true);
        })();
      }
    }
  };

  const openSearch = () => {
    updateSearching(dispatch);
    updateSearch(dispatch, "users");
  };

  if (isAuthing) {
    return null;
  }

  if (!isAuthorized) {
    return <Error404 />;
  }

  return (
    <div className="flex flex-col flex-grow space-y-8 m-4 xms:m-6 select-none">
      <div className="flex flex-col tm:flex-row justify-between items-center space-y-2 tm:space-x-4 tm:space-y-0 mt-2 ml-2">
        <div className="flex items-center space-x-2">
          {!isLoading ? (
            <>
              <FiUsers size={34} />
              <h1 className="text-2xl font-bold uppercase line-clamp-1 break-all">
                Usuarios{" "}
                {!search ? (
                  `(${usersCount})`
                ) : (
                  <span className="normal-case">&apos;{search}&apos;</span>
                )}
              </h1>
            </>
          ) : (
            <div className="w-[175px] h-[34px] bg-grey-400 rounded-sm animate-pulse" />
          )}
        </div>
        {!isLoading ? (
          <button className="button" onClick={openSearch}>
            <RiUserSearchLine size={20} />
            <span className="text-sm font-bold uppercase">Buscar</span>
          </button>
        ) : (
          <div className="w-[114px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
        )}
      </div>
      <div className="flex flex-col flex-grow space-y-6">
        {!isLoading ? (
          users.length !== 0 ? (
            users.map((user) => (
              <User
                user={user}
                setUsers={setUsers}
                setUsersCount={setUsersCount}
                selfUUID={selfUUID}
                avatarImageCache={avatarImageCache}
                router={router}
                key={user.uuid}
              />
            ))
          ) : (
            <div className="flex flex-col flex-grow justify-center items-center">
              <h6 className="text-lg font-bold text-center">
                No hemos encontrado usuarios
                {search ? ` relacionados con '${search}'` : ""}
              </h6>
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
          </>
        )}
      </div>
    </div>
  );
};

export default Users;
