import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { sendAlert } from "../store/actions";
import { useRouter } from "next/router";
import Image from "next/image";
import Slider from "../components/complements/Slider";
import Rating from "../components/complements/Rating";
import useNavigatorLanguage from "../hooks/useNavigatorLanguage";
import {
  getHotSeries,
  getRecentSeries,
  getRecommendedSeries,
} from "../api/data";
import { formatNumber } from "../utils/utils";
import { BsThermometerSun } from "react-icons/bs";
import { MdOutlineCreateNewFolder } from "react-icons/md";
import { BiMovie } from "react-icons/bi";
import { AiFillEye } from "react-icons/ai";

const SerieSliderLoading = () => {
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

const SerieLoading = () => {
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

const SerieSlider = ({ serie, router }) => {
  const { uuid, id, title, producer, views, viewed, rating } = serie;
  const [poster] = useState(
    `${process.env.MEDIA_API_URL}/uploads/series/${uuid}/${uuid}_poster`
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

const Serie = ({ serie, router }) => {
  const { uuid, id, title, producer, views, viewed, rating } = serie;
  const [poster] = useState(
    `${process.env.MEDIA_API_URL}/uploads/series/${uuid}/${uuid}_poster`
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

const Series = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [isLoading, setLoading] = useState(true);
  const [hotSeries, setHotSeries] = useState([]);
  const [recentSeries, setRecentSeries] = useState([]);
  const [recommendedsSeries, setRecommendedsSeries] = useState([]);
  const [canHandleScroll, setCanHandleScroll] = useState(true);

  useEffect(() => {
    (async () => {
      const authToken = localStorage.getItem("authToken");
      const hotSeriesData = await getHotSeries(authToken);
      const recentSeriesData = await getRecentSeries(authToken);
      const recommendedsSeriesData = await getRecommendedSeries(authToken);
      const success =
        hotSeriesData.success &&
        recentSeriesData.success &&
        recommendedsSeriesData.success;
      const error =
        hotSeriesData.error ||
        recentSeriesData.error ||
        recommendedsSeriesData.error;
      if (success) {
        const hotSeries = hotSeriesData.hotSeries;
        const recentSeries = recentSeriesData.recentSeries;
        const recommendedsSeries = recommendedsSeriesData.recommendedSeries;
        setHotSeries(hotSeries);
        setRecentSeries(recentSeries);
        setRecommendedsSeries(recommendedsSeries);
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
          const data = await getRecommendedSeries(authToken);
          const success = data.success;
          if (success) {
            const newRecommendedsSeries = data.recommendedSeries;
            setRecommendedsSeries((recommendedsSeries) =>
              recommendedsSeries.concat(
                newRecommendedsSeries.filter((newRecommended) =>
                  recommendedsSeries.some(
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
              <BsThermometerSun size={34} />
              <h1 className="text-2xl font-bold uppercase">Destacado</h1>
            </>
          ) : (
            <div className="w-[173px] h-[34px] bg-grey-400 rounded-sm animate-pulse" />
          )}
        </div>
        {!isLoading ? (
          <Slider defaultJumpSize={100}>
            {hotSeries.map((serie) => (
              <SerieSlider serie={serie} router={router} key={serie.uuid} />
            ))}
          </Slider>
        ) : (
          <Slider disabled>
            <SerieSliderLoading />
            <SerieSliderLoading />
            <SerieSliderLoading />
            <SerieSliderLoading />
            <SerieSliderLoading />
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
            {recentSeries.map((serie) => (
              <SerieSlider serie={serie} router={router} key={serie.uuid} />
            ))}
          </Slider>
        ) : (
          <Slider disabled>
            <SerieSliderLoading />
            <SerieSliderLoading />
            <SerieSliderLoading />
            <SerieSliderLoading />
            <SerieSliderLoading />
          </Slider>
        )}
      </div>
      <div className="flex flex-col space-y-6">
        <div className="flex items-center space-x-2 ml-2">
          {!isLoading ? (
            <>
              <BiMovie size={34} />
              <h1 className="text-2xl font-bold uppercase">Recomendado</h1>
            </>
          ) : (
            <div className="w-[173px] h-[34px] bg-grey-400 rounded-sm animate-pulse" />
          )}
        </div>
        <div className="grid grid-cols-1 tm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {!isLoading ? (
            recommendedsSeries.map((serie) => (
              <Serie serie={serie} router={router} key={serie.uuid} />
            ))
          ) : (
            <>
              <SerieLoading />
              <SerieLoading />
              <SerieLoading />
              <SerieLoading />
              <SerieLoading />
              <SerieLoading />
              <SerieLoading />
              <SerieLoading />
              <SerieLoading />
              <SerieLoading />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Series;
