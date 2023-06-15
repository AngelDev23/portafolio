import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { sendAlert } from "../store/actions";
import { useRouter } from "next/router";
import Script from "next/script";
import Image from "next/image";
import Slider from "../components/complements/Slider";
import Rating from "../components/complements/Rating";
import { getContinueWatching } from "../api/users";
import { getTrending, getHot, getRecent, getRecommendeds } from "../api/data";
import useNavigatorLanguage from "../hooks/useNavigatorLanguage";
import { formatNumber, formatTimeToString } from "../utils/utils";
import { HiOutlineTrendingUp } from "react-icons/hi";
import { AiOutlineHistory, AiFillEye } from "react-icons/ai";
import { BsThermometerSun } from "react-icons/bs";
import { MdOutlineCreateNewFolder, MdOutlinePermMedia } from "react-icons/md";

const TrendingLoading = () => {
  return (
    <div className="flex flex-col space-y-3 shrink-0 w-[250px] p-2 rounded-md">
      <div className="relative h-[130px] shrink-0 bg-grey-400 rounded-md animate-pulse" />
      <div className="flex flex-col items-center">
        <div className="w-[155px] h-[20px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
        <div className="w-[38px] h-[16px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
        <div className="w-[86px] h-[14px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
        <div className="w-[115px] h-[16px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
      </div>
    </div>
  );
};

const MediaHistoryLoading = () => {
  return (
    <div className="flex flex-col space-y-3 shrink-0 w-[250px] p-2 rounded-md">
      <div className="relative h-[130px] shrink-0 bg-grey-400 rounded-md animate-pulse" />
      <div className="flex flex-col items-center">
        <div className="w-[150px] h-[20px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
        <div className="w-[38px] h-[16px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
        <div className="w-[103px] h-[16px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
      </div>
    </div>
  );
};

const MediaSliderLoading = () => {
  return (
    <div className="flex flex-col space-y-3 shrink-0 w-[250px] p-2 rounded-md">
      <div className="relative h-[130px] shrink-0 bg-grey-400 rounded-md animate-pulse" />
      <div className="flex flex-col items-center">
        <div className="w-[155px] h-[20px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
        <div className="w-[38px] h-[16px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
        <div className="w-[86px] h-[14px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
        <div className="w-[75px] h-[16px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
      </div>
    </div>
  );
};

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

const Trending = ({ trending, router }) => {
  const { uuid, id, title, producer, rating, type, position } = trending;
  const [poster] = useState(
    type === "movie"
      ? `${process.env.MEDIA_API_URL}/uploads/movies/${uuid}/${uuid}_poster`
      : type === "serie"
      ? `${process.env.MEDIA_API_URL}/uploads/series/${uuid}/${uuid}_poster`
      : null
  );
  const language = useNavigatorLanguage();
  const formattedTitle = title[language] ? title[language] : title["default"];

  return (
    <div
      className="flex flex-col space-y-3 shrink-0 w-[250px] p-2 rounded-md hover:bg-grey-300 hover:shadow-inner cursor-pointer duration-300"
      title={formattedTitle}
      onClick={() => router.push(`/watch?id=${id}`)}
    >
      <div className="relative h-[130px] shrink-0 bg-grey-500 rounded-md">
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
          {formattedTitle}
        </h3>
        <span className="text-xs font-bold text-grey-600 text-center line-clamp-1 break-all">
          {producer}
        </span>
        <Rating className="mt-1" rating={rating} size={14} readOnly />
        <span className="mt-1 text-default text-xs font-bold text-center uppercase">
          #{position} en tendencias
        </span>
      </div>
    </div>
  );
};

const MediaHistory = ({ media, router }) => {
  const {
    uuid,
    id,
    seasonUUID,
    serieUUID,
    title,
    seasonTitle,
    serieTitle,
    producer,
    time,
    type,
  } = media;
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
  const formattedTime = formatTimeToString(time);

  return (
    <div
      className="flex flex-col space-y-3 shrink-0 w-[250px] p-2 rounded-md hover:bg-grey-300 hover:shadow-inner cursor-pointer duration-300"
      title={
        type === "movie"
          ? formattedTitle
          : `${formattedSerieTitle}: ${formattedTitle} (${formattedSeasonTitle})`
      }
      onClick={() => router.push(`/watch?id=${id}`)}
    >
      <div className="relative h-[130px] shrink-0 bg-grey-500 rounded-md">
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
        <span className="text-default text-xs font-bold text-center">
          {time ? `${formattedTime} por ver` : "Capitulo completo por ver"}
        </span>
      </div>
    </div>
  );
};

const MediaSlider = ({ media, router }) => {
  const { uuid, id, title, producer, views, viewed, rating, type } = media;
  const [poster] = useState(
    type === "movie"
      ? `${process.env.MEDIA_API_URL}/uploads/movies/${uuid}/${uuid}_poster`
      : type === "serie"
      ? `${process.env.MEDIA_API_URL}/uploads/series/${uuid}/${uuid}_poster`
      : null
  );
  const language = useNavigatorLanguage();
  const formattedTitle = title[language] ? title[language] : title["default"];
  const formattedViews = formatNumber(views);

  return (
    <div
      className="flex flex-col space-y-3 shrink-0 w-[250px] p-2 rounded-md hover:bg-grey-300 hover:shadow-inner cursor-pointer duration-300"
      title={formattedTitle}
      onClick={() => router.push(`/watch?id=${id}`)}
    >
      <div className="relative h-[130px] shrink-0 bg-grey-500 rounded-md">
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
          {formattedTitle}
        </h3>
        <span className="text-xs font-bold text-grey-600 text-center line-clamp-1 break-all">
          {producer}
        </span>
        <Rating className="mt-1" rating={rating} size={14} readOnly />
        <div
          className={`flex items-center space-x-1 mt-1 ${
            viewed === true
              ? "text-light-green-400-accent"
              : viewed === "seeing"
              ? "text-yellow-700"
              : ""
          }`}
        >
          <AiFillEye size={16} />
          <span className="text-xs font-semibold">{formattedViews} vistas</span>
        </div>
      </div>
    </div>
  );
};

const Media = ({ media, router }) => {
  const { uuid, id, title, producer, views, viewed, rating, type } = media;
  const [poster] = useState(
    type === "movie"
      ? `${process.env.MEDIA_API_URL}/uploads/movies/${uuid}/${uuid}_poster`
      : type === "serie"
      ? `${process.env.MEDIA_API_URL}/uploads/series/${uuid}/${uuid}_poster`
      : null
  );
  const language = useNavigatorLanguage();
  const formattedTitle = title[language] ? title[language] : title["default"];
  const formattedViews = formatNumber(views);

  return (
    <div
      className="flex flex-col space-y-3 p-2 rounded-md hover:bg-grey-300 hover:shadow-inner cursor-pointer duration-300"
      title={formattedTitle}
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
          {formattedTitle}
        </h3>
        <span className="text-xs font-bold text-grey-600 text-center line-clamp-1 break-all">
          {producer}
        </span>
        <Rating className="mt-1" rating={rating} size={14} readOnly />
        <div
          className={`flex items-center space-x-1 mt-1 ${
            viewed === true
              ? "text-light-green-400-accent"
              : viewed === "seeing"
              ? "text-yellow-700"
              : ""
          }`}
        >
          <AiFillEye size={16} />
          <span className="text-xs font-semibold">{formattedViews} vistas</span>
        </div>
      </div>
    </div>
  );
};

const Home = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isLogged = state.profile.logged;
  const [isLoading, setLoading] = useState(true);
  const [trending, setTrending] = useState([]);
  const [continueWatching, setContinueWatching] = useState([]);
  const [hot, setHot] = useState([]);
  const [recent, setRecent] = useState([]);
  const [recommendeds, setRecommendeds] = useState([]);
  const [canHandleScroll, setCanHandleScroll] = useState(true);

  useEffect(() => {
    (async () => {
      const authToken = localStorage.getItem("authToken");
      const continueWatchingData = authToken
        ? await getContinueWatching(authToken)
        : { success: true, continueWatching: [] };
      const trendingData = await getTrending(authToken);
      const hotData = await getHot(authToken);
      const recentData = await getRecent(authToken);
      const recommendedsData = await getRecommendeds(authToken);
      const success =
        trendingData.success &&
        hotData.success &&
        recentData.success &&
        recommendedsData.success;
      const error =
        trendingData.error ||
        hotData.error ||
        recentData.error ||
        recommendedsData.error;
      if (success) {
        const continueWatching = continueWatchingData.continueWatching;
        const trending = trendingData.trending;
        const hot = hotData.hot;
        const recent = recentData.recent;
        const recommendeds = recommendedsData.recommendeds;
        setContinueWatching(continueWatching);
        setTrending(trending);
        setHot(hot);
        setRecent(recent);
        setRecommendeds(recommendeds);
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
    if (isLogged) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const data = await getContinueWatching(authToken);
        const success = data.success;
        if (success) {
          const continueWatching = data.continueWatching;
          setContinueWatching(continueWatching);
        }
      })();
    }
  }, [isLogged]);

  useEffect(() => {
    router.prefetch("/watch");
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isLoading, canHandleScroll]);

  const handleScroll = () => {
    if (!isLoading && canHandleScroll) {
      const scroll =
        ((document.documentElement.scrollTop || document.body.scrollTop) /
          ((document.documentElement.scrollHeight ||
            document.body.scrollHeight) -
            document.documentElement.clientHeight)) *
        100;
      if (scroll >= 85) {
        (async () => {
          setCanHandleScroll(false);
          const authToken = localStorage.getItem("authToken");
          const data = await getRecommendeds(authToken);
          const success = data.success;
          if (success) {
            const newRecommendeds = data.recommendeds;
            setRecommendeds((recommendeds) =>
              recommendeds.concat(
                newRecommendeds.filter(
                  (newRecommended) =>
                    !recommendeds.some(
                      (recommended) => recommended.uuid === newRecommended.uuid
                    )
                )
              )
            );
          }
          setCanHandleScroll(true);
        })();
      }
    }
  };

  return (
    <div className="flex flex-col space-y-10 m-4 xms:m-6 select-none">
      <div className="flex flex-col space-y-6 mt-4">
        <div className="flex items-center space-x-2 ml-2">
          {!isLoading ? (
            <>
              <HiOutlineTrendingUp size={34} />
              <h1 className="text-2xl font-bold uppercase">Tendencias</h1>
            </>
          ) : (
            <div className="w-[178px] h-[34px] bg-grey-400 rounded-sm animate-pulse" />
          )}
        </div>
        {!isLoading ? (
          <Slider defaultJumpSize={100}>
            {trending.map((trending) => (
              <Trending
                trending={trending}
                router={router}
                key={trending.uuid}
              />
            ))}
          </Slider>
        ) : (
          <Slider disabled>
            <TrendingLoading />
            <TrendingLoading />
            <TrendingLoading />
            <TrendingLoading />
            <TrendingLoading />
          </Slider>
        )}
      </div>
      {isLogged && continueWatching.length !== 0 ? (
        <div className="flex flex-col space-y-6">
          <div className="flex items-center space-x-2 ml-2">
            {!isLoading ? (
              <>
                <AiOutlineHistory size={34} />
                <h1 className="text-2xl font-bold uppercase">
                  Continuar viendo
                </h1>
              </>
            ) : (
              <div className="w-[250px] h-[34px] bg-grey-400 rounded-sm animate-pulse" />
            )}
          </div>
          {!isLoading ? (
            <Slider defaultJumpSize={100}>
              {continueWatching.map((media) => (
                <MediaHistory media={media} router={router} key={media.uuid} />
              ))}
            </Slider>
          ) : (
            <Slider disabled>
              <MediaHistoryLoading />
              <MediaHistoryLoading />
              <MediaHistoryLoading />
              <MediaHistoryLoading />
              <MediaHistoryLoading />
            </Slider>
          )}
        </div>
      ) : null}
      <div className="flex flex-col space-y-6">
        <div className="flex items-center space-x-2 ml-2">
          {!isLoading ? (
            <>
              <BsThermometerSun size={34} />
              <h1 className="text-2xl font-bold uppercase">Destacado</h1>
            </>
          ) : (
            <div className="w-[173px] h-[34px] bg-grey-400 rounded-sm animate-pulse" />
          )}
        </div>
        {!isLoading ? (
          <Slider defaultJumpSize={100}>
            {hot.map((media) => (
              <MediaSlider media={media} router={router} key={media.uuid} />
            ))}
          </Slider>
        ) : (
          <Slider disabled>
            <MediaSliderLoading />
            <MediaSliderLoading />
            <MediaSliderLoading />
            <MediaSliderLoading />
            <MediaSliderLoading />
          </Slider>
        )}
      </div>
      <div className="flex flex-col space-y-6">
        <div className="flex items-center space-x-2 ml-2">
          {!isLoading ? (
            <>
              <MdOutlineCreateNewFolder size={34} />
              <h1 className="text-2xl font-bold uppercase">Recientes</h1>
            </>
          ) : (
            <div className="w-[173px] h-[34px] bg-grey-400 rounded-sm animate-pulse" />
          )}
        </div>
        {!isLoading ? (
          <Slider defaultJumpSize={100}>
            {recent.map((media) => (
              <MediaSlider media={media} router={router} key={media.uuid} />
            ))}
          </Slider>
        ) : (
          <Slider disabled>
            <MediaSliderLoading />
            <MediaSliderLoading />
            <MediaSliderLoading />
            <MediaSliderLoading />
            <MediaSliderLoading />
          </Slider>
        )}
      </div>
      <div className="flex flex-col space-y-6">
        <div className="flex items-center space-x-2 ml-2">
          {!isLoading ? (
            <>
              <MdOutlinePermMedia size={34} />
              <h1 className="text-2xl font-bold uppercase">Recomendado</h1>
            </>
          ) : (
            <div className="w-[173px] h-[34px] bg-grey-400 rounded-sm animate-pulse" />
          )}
        </div>
        <div className="grid grid-cols-1 tm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {!isLoading ? (
            recommendeds.map((media) => (
              <Media media={media} router={router} key={media.uuid} />
            ))
          ) : (
            <>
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
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
