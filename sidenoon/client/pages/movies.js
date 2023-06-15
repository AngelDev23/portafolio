import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { sendAlert } from "../store/actions";
import useNavigatorLanguage from "../hooks/useNavigatorLanguage";
import { useRouter } from "next/router";
import Image from "next/image";
import Slider from "../components/complements/Slider";
import Rating from "../components/complements/Rating";
import {
  getHotMovies,
  getRecentMovies,
  getRecommendedMovies,
} from "../api/data";
import { formatNumber } from "../utils/utils";
import { BsThermometerSun } from "react-icons/bs";
import { MdOutlineCreateNewFolder } from "react-icons/md";
import { BiCameraMovie } from "react-icons/bi";
import { AiFillEye } from "react-icons/ai";

const MovieSliderLoading = () => {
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

const MovieLoading = () => {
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

const MovieSlider = ({ movie, router }) => {
  const { uuid, id, title, producer, views, viewed, rating } = movie;
  const [poster] = useState(
    `${process.env.MEDIA_API_URL}/uploads/movies/${uuid}/${uuid}_poster`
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

const Movie = ({ movie, router }) => {
  const { uuid, id, title, producer, views, viewed, rating } = movie;
  const [poster] = useState(
    `${process.env.MEDIA_API_URL}/uploads/movies/${uuid}/${uuid}_poster`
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

const Movies = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [isLoading, setLoading] = useState(true);
  const [hotMovies, setHotMovies] = useState([]);
  const [recentMovies, setRecentMovies] = useState([]);
  const [recommendedsMovies, setRecommendedsMovies] = useState([]);
  const [canHandleScroll, setCanHandleScroll] = useState(true);

  useEffect(() => {
    (async () => {
      const authToken = localStorage.getItem("authToken");
      const hotMoviesData = await getHotMovies(authToken);
      const recentMoviesData = await getRecentMovies(authToken);
      const recommendedsMoviesData = await getRecommendedMovies(authToken);
      const success =
        hotMoviesData.success &&
        recentMoviesData.success &&
        recommendedsMoviesData.success;
      const error =
        hotMoviesData.error ||
        recentMoviesData.error ||
        recommendedsMoviesData.error;
      if (success) {
        const hotMovies = hotMoviesData.hotMovies;
        const recentMovies = recentMoviesData.recentMovies;
        const recommendedsMovies = recommendedsMoviesData.recommendedMovies;
        setHotMovies(hotMovies);
        setRecentMovies(recentMovies);
        setRecommendedsMovies(recommendedsMovies);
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
          const data = await getRecommendedMovies(authToken);
          const success = data.success;
          if (success) {
            const newRecommendedsMovies = data.recommendedMovies;
            setRecommendedsMovies((recommendedsMovies) =>
              recommendedsMovies.concat(
                newRecommendedsMovies.filter(
                  (newRecommended) =>
                    !recommendedsMovies.some(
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
            {hotMovies.map((movie) => (
              <MovieSlider movie={movie} router={router} key={movie.uuid} />
            ))}
          </Slider>
        ) : (
          <Slider disabled>
            <MovieSliderLoading />
            <MovieSliderLoading />
            <MovieSliderLoading />
            <MovieSliderLoading />
            <MovieSliderLoading />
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
            {recentMovies.map((movie) => (
              <MovieSlider movie={movie} router={router} key={movie.uuid} />
            ))}
          </Slider>
        ) : (
          <Slider disabled>
            <MovieSliderLoading />
            <MovieSliderLoading />
            <MovieSliderLoading />
            <MovieSliderLoading />
            <MovieSliderLoading />
          </Slider>
        )}
      </div>
      <div className="flex flex-col space-y-6">
        <div className="flex items-center space-x-2 ml-2">
          {!isLoading ? (
            <>
              <BiCameraMovie size={34} />
              <h1 className="text-2xl font-bold uppercase">Recomendado</h1>
            </>
          ) : (
            <div className="w-[173px] h-[34px] bg-grey-400 rounded-sm animate-pulse" />
          )}
        </div>
        <div className="grid grid-cols-1 tm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {!isLoading ? (
            recommendedsMovies.map((movie) => (
              <Movie movie={movie} router={router} key={movie.uuid} />
            ))
          ) : (
            <>
              <MovieLoading />
              <MovieLoading />
              <MovieLoading />
              <MovieLoading />
              <MovieLoading />
              <MovieLoading />
              <MovieLoading />
              <MovieLoading />
              <MovieLoading />
              <MovieLoading />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Movies;
