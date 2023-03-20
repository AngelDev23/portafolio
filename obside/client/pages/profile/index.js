import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateLogged, sendAlert } from "../../store/actions";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import { getUser, getUserAvatar } from "../../api/users";
import { formatTime } from "../../utils/utils";
import { CgBoy, CgGirl, CgSmileNoMouth } from "react-icons/cg";
import { AiOutlineUsergroupAdd, AiOutlineUserDelete } from "react-icons/ai";
import { GrConfigure } from "react-icons/gr";

const Profile = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isLogged = state.profile.logged;
  const [isLoading, setLoading] = useState(true);
  const [user, setUser] = useState();
  const [avatar, setAvatar] = useState("/");
  const [remaining, setRemaining] = useState();

  useEffect(() => {
    if (!isLogged) {
      router.push("/join");
    }
  }, []);

  useEffect(() => {
    if (isLogged) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const data = await getUser(authToken);
        const success = data.success;
        const error = data.error;
        if (success) {
          const user = data.user;
          const avatar = await getUserAvatar(user.uuid);
          setUser(user);
          setAvatar(avatar);
          setRemaining(formatTime(user.remaining));
          setLoading(false);
        }
        if (error) {
          sendAlert(
            dispatch,
            "ERROR",
            "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
            5
          );
        }
      })();
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    updateLogged(dispatch);
    router.push("/join");
  };

  if (!isLogged || isLoading) {
    return null;
  }

  return (
    <div className="flex flex-col grow justify-center items-center">
      <div className="flex flex-col items-center m-3 px-6 xms:px-9 tm:px-16 py-8 bg-white shadow-card-1 rounded-md select-none">
        <div className="flex flex-col items-center">
          <div className="relative shrink-0 w-[115px] h-[115px] rounded-full bg-gray-300 shadow-image-1">
            {avatar !== "/" ? (
              <Image
                className="rounded-full"
                src={avatar}
                alt=""
                layout="fill"
                objectFit="cover"
              />
            ) : null}
            <div
              className={`flex flex-col justify-center items-center absolute bottom-0 right-0 w-[35px] h-[35px] ${
                user.gender === "MALE"
                  ? "bg-sky-500"
                  : user.gender === "FEMALE"
                  ? "bg-pink-500"
                  : user.gender === "OTHER"
                  ? "bg-red-500"
                  : ""
              } rounded-full`}
            >
              {
                {
                  MALE: <CgBoy size={22} />,
                  FEMALE: <CgGirl size={22} />,
                  OTHER: <CgSmileNoMouth size={22} />,
                }[user.gender]
              }
            </div>
          </div>
          <h3 className="font-bold mt-3">{user.username}</h3>
          {!user.isTemp ? <span>{user.email}</span> : null}
          {user.isTemp ? (
            <span className="text-[0.9rem] font-semibold text-red-500 text-center">
              ¡Tu cuenta expirara en {remaining}!
            </span>
          ) : null}
        </div>
        <div className="flex flex-col tm:flex-row items-center space-y-2 tm:space-x-2 tm:space-y-0 mt-4 mb-3">
          {user.isTemp ? (
            <Link className="button" href="/register">
              <AiOutlineUsergroupAdd size={20} />
              <span className="font-bold text-sm uppercase">Registrate</span>
            </Link>
          ) : null}
          <Link className="button" href="/profile/edit">
            <GrConfigure size={20} />
            <span className="font-bold text-sm uppercase">Configuracion</span>
          </Link>
        </div>
        <button
          className="button bg-red-500 hover:bg-red-400"
          onClick={handleLogout}
        >
          <AiOutlineUserDelete size={20} />
          <span className="font-bold text-sm uppercase">Cerrar sesion</span>
        </button>
      </div>
    </div>
  );
};

export default Profile;
