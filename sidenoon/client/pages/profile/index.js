import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateLogged, updateLogging, sendAlert } from "../../store/actions";
import useNavigatorLanguage from "../../hooks/useNavigatorLanguage";
import { useRouter } from "next/router";
import Image from "next/image";
import Rating from "../../components/complements/Rating";
import { getProfile } from "../../api/users";
import { formatNumber } from "../../utils/utils";
import { FiEdit3 } from "react-icons/fi";
import {
  AiOutlineUserDelete,
  AiOutlineHistory,
  AiFillEye,
} from "react-icons/ai";

const MediaLoading = () => {
  return (
    <div className="flex flex-col space-y-3 p-2 rounded-md">
      <div className="relative aspect-video shrink-0 bg-grey-400 rounded-md animate-pulse" />
      <div className="flex flex-col items-center">
        <div className="w-[155px] h-[20px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
        <div className="w-[38px] h-[16px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
        <div className="w-[86px] h-[14px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
        <div className="w-[75px] h-[16px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
      </div>
    </div>
  );
};

const Media = ({ details, router }) => {
  const {
    uuid,
    id,
    seasonUUID,
    serieUUID,
    title,
    seasonTitle,
    serieTitle,
    producer,
    views,
    rating,
    type,
  } = details;
  const [poster] = useState(
    type === "movie"
      ? `${process.env.MEDIA_API_URL}/uploads/movies/${uuid}/${uuid}_poster`
      : type === "chapter"
      ? `${process.env.MEDIA_API_URL}/uploads/series/${serieUUID}/seasons/${seasonUUID}/${uuid}/${uuid}_poster`
      : null
  );
  const language = useNavigatorLanguage();
  const formattedTitle = title[language] ? title[language] : title["default"];
  const formattedSeasonTitle = seasonTitle
    ? seasonTitle[language]
      ? seasonTitle[language]
      : seasonTitle["default"]
    : "";
  const formattedSerieTitle = serieTitle
    ? serieTitle[language]
      ? serieTitle[language]
      : serieTitle["default"]
    : "";
  const formattedViews = formatNumber(views);

  return (
    <div
      className="flex flex-col space-y-3 p-2 rounded-md hover:bg-grey-300 hover:shadow-inner cursor-pointer duration-300"
      title={
        type === "movie"
          ? formattedTitle
          : `${formattedSerieTitle}: ${formattedTitle} (${formattedSeasonTitle})`
      }
      onClick={() => router.push(`/watch?id=${id}`)}
    >
      <div className="relative aspect-video shrink-0 bg-grey-500 rounded-md">
        <Image
          className="rounded-md"
          src={poster}
          alt=""
          layout="fill"
          priority
        />
      </div>
      <div className="flex flex-col items-center">
        <h3 className="text-sm font-bold text-center line-clamp-1 break-all">
          {type === "movie"
            ? formattedTitle
            : `${formattedSerieTitle}: ${formattedTitle} (${formattedSeasonTitle})`}
        </h3>
        <span className="text-xs font-bold text-grey-600 text-center line-clamp-1 break-all">
          {producer}
        </span>
        <Rating className="mt-1" rating={rating} size={14} readOnly />
        <div className="flex items-center space-x-1 mt-1">
          <AiFillEye size={16} />
          <span className="text-xs font-semibold">{formattedViews} vistas</span>
        </div>
      </div>
    </div>
  );
};

const Profile = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isAppError = state.app.error;
  const isLogged = state.profile.logged;
  const avatarImageCache = state.profile.avatarImageCache;
  const [isAuthing, setAuthing] = useState(true);
  const [isLoading, setLoading] = useState(true);
  const [username, setUsername] = useState();
  const [email, setEmail] = useState();
  const [avatar, setAvatar] = useState("/");
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!isLogged) {
      router.push("/");
      if (!isAppError) {
        updateLogging(dispatch);
      }
      return;
    }
    setAuthing(false);
    (async () => {
      const authToken = localStorage.getItem("authToken");
      const data = await getProfile(authToken);
      const success = data.success;
      const error = data.error;
      if (success) {
        const user = data.user;
        const { uuid, username, email, history } = user;
        const avatar = `${process.env.MEDIA_API_URL}/avatars/${uuid}?random=${avatarImageCache}`;
        setUsername(username);
        setEmail(email);
        setAvatar(avatar);
        setHistory(history);
        setLoading(false);
      }
      if (error) {
        sendAlert(
          dispatch,
          "error",
          "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
          5
        );
      }
    })();
  }, []);

  useEffect(() => {
    router.prefetch("/");
    router.prefetch("/profile/configuration");
    router.prefetch("/watch");
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    updateLogged(dispatch);
    router.push("/");
  };

  if (isAuthing) {
    return null;
  }

  return (
    <div className="flex flex-col space-y-8 m-4 xms:m-6 select-none">
      <div className="flex flex-col space-y-4 mt-4 p-6 rounded-md shadow-card-2">
        <div className="flex flex-col items-center">
          {!isLoading ? (
            <div className="relative shrink-0 w-[130px] h-[130px] bg-grey-500 rounded-full">
              <Image
                className="rounded-full"
                src={avatar}
                alt=""
                layout="fill"
                objectFit="cover"
                priority
              />
            </div>
          ) : (
            <div className="w-[130px] h-[130px] shrink-0 bg-grey-400 rounded-full animate-pulse" />
          )}
          <div className="flex flex-col items-center mt-3">
            {!isLoading ? (
              <h1 className="text-xl font-bold text-center line-clamp-1 break-all">
                {username}
              </h1>
            ) : (
              <div className="w-[115px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
            )}
            {!isLoading ? (
              <span className="text-center line-clamp-1 break-all">
                {email}
              </span>
            ) : (
              <div className="w-[170px] h-[24px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
            )}
          </div>
        </div>
        <div className="flex flex-col space-y-2 tm:items-center">
          <div className="flex flex-col tm:flex-row tm:items-center space-y-2 tm:space-x-2 tm:space-y-0">
            {!isLoading ? (
              <button
                className="button"
                onClick={() => router.push("/profile/configuration")}
              >
                <FiEdit3 size={18} />
                <span className="text-sm font-bold uppercase">Editar</span>
              </button>
            ) : (
              <div className="tm:w-[105px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
            )}
            {!isLoading ? (
              <button className="button" onClick={handleLogout}>
                <AiOutlineUserDelete size={18} />
                <span className="text-sm font-bold uppercase">
                  Cerrar sesion
                </span>
              </button>
            ) : (
              <div className="tm:w-[162px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
            )}
          </div>
        </div>
      </div>
      <div className="flex flex-col space-y-10">
        <div className="flex flex-col space-y-6 mt-4">
          <div className="flex items-center space-x-2 ml-2">
            {!isLoading ? (
              <>
                <AiOutlineHistory size={34} />
                <h1 className="text-2xl font-bold uppercase">Historial</h1>
              </>
            ) : (
              <div className="w-[200px] h-[34px] bg-grey-400 rounded-sm animate-pulse" />
            )}
          </div>
          {history.length !== 0 ? (
            <div className="grid grid-cols-1 tm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {history.map((media) => (
                <Media details={media} router={router} key={media.uuid} />
              ))}
            </div>
          ) : !isLoading ? (
            <div className="flex flex-col h-96 justify-center items-center">
              <h6 className="text-lg font-bold text-center">
                No has visto ningun contenido
              </h6>
            </div>
          ) : (
            <div className="grid grid-cols-1 tm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              <MediaLoading />
              <MediaLoading />
              <MediaLoading />
              <MediaLoading />
              <MediaLoading />
              <MediaLoading />
              <MediaLoading />
              <MediaLoading />
              <MediaLoading />
              <MediaLoading />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
