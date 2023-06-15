import { useSelector, useDispatch } from "react-redux";
import { updateSearching, updateSearch, sendAlert } from "../store/actions";
import { useState, useEffect } from "react";
import useNavigatorLanguage from "../hooks/useNavigatorLanguage";
import { useRouter } from "next/router";
import Image from "next/image";
import Rating from "../components/complements/Rating";
import Error404 from "../pages/404";
import { searchData } from "../api/data";
import { formatNumber } from "../utils/utils";
import { MdOutlineExplore } from "react-icons/md";
import { AiFillEye } from "react-icons/ai";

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

const Search = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const routerReady = router.isReady;
  const { search } = router.query;
  const isSearching = state.app.searching;
  const searchingSearch = state.app.search.search;
  const [isLoading, setLoading] = useState(true);
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (routerReady) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const data = await searchData(search, authToken);
        const success = data.success;
        const error = data.error;
        if (success) {
          const results = data.results;
          setResults(results);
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
      })();
    }
  }, [routerReady]);

  useEffect(() => {
    if (routerReady && searchingSearch) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const data = await searchData(searchingSearch, authToken);
        const success = data.success;
        const error = data.error;
        if (success) {
          const results = data.results;
          setResults(results);
          if (isLoading) {
            setLoading(false);
          }
        }
        if (error) {
          setResults([]);
          sendAlert(
            dispatch,
            "error",
            "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
            5
          );
        }
        if (isSearching) {
          updateSearch(dispatch);
          updateSearching(dispatch);
        }
      })();
    }
  }, [routerReady, searchingSearch]);

  useEffect(() => {
    router.prefetch("/watch");
  }, []);

  if (!routerReady) {
    return null;
  }

  if (!search) {
    return <Error404 />;
  }

  return (
    <div className="flex flex-col flex-grow space-y-10 m-4 xms:m-6 select-none">
      <div className="flex flex-col flex-grow space-y-6 mt-2">
        <div className="flex items-center space-x-2 ml-2">
          {!isLoading ? (
            <>
              <MdOutlineExplore size={34} />
              <h1 className="text-2xl font-bold uppercase line-clamp-1 break-all">
                Resultados para{" "}
                <span className="normal-case">&apos;{search}&apos;</span>
              </h1>
            </>
          ) : (
            <div className="w-[200px] h-[34px] bg-grey-400 rounded-sm animate-pulse" />
          )}
        </div>
        {!isLoading ? (
          results.length !== 0 ? (
            <div className="grid grid-cols-1 tm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {results.map((media) => (
                <Media media={media} router={router} key={media.uuid} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col flex-grow justify-center items-center">
              <h6 className="text-lg font-bold text-center">
                No hemos encontrado nada relacionado con &apos;{search}&apos;
              </h6>
              <span className="text-lg font-bold text-center">
                Vuelve a buscarlo en unos dias y ya lo tendremos listo para ti
              </span>
            </div>
          )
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
  );
};

export default Search;
