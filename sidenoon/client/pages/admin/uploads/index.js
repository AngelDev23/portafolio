import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  updateSearching,
  updateSearch,
  sendAlert,
} from "../../../store/actions";
import { useRouter } from "next/router";
import useNavigatorLanguage from "../../../hooks/useNavigatorLanguage";
import Image from "next/image";
import Error404 from "../../../pages/404";
import { checkAccess } from "../../../api/auth";
import {
  getUploads,
  searchUploads,
  deleteMovie,
  deleteSerie,
  deleteChapter,
} from "../../../api/uploads";
import { formatNumber, formatDate } from "../../../utils/utils";
import { FiCloudLightning } from "react-icons/fi";
import { AiOutlineFileSearch, AiOutlineDelete } from "react-icons/ai";
import { BiEditAlt } from "react-icons/bi";
import { CgSpinner } from "react-icons/cg";

const UploadLoading = () => {
  return (
    <div className="flex flex-col md:flex-row md:justify-between space-y-4 md:space-x-10 md:space-y-0 p-2 rounded-md shadow-card-2">
      <div className="flex flex-col ms:flex-row items-center ms:space-x-4 space-y-2 ms:space-y-0">
        <div className="shrink-0 w-[150px] h-[95px] bg-grey-400 rounded-md animate-pulse" />
        <div className="flex flex-col items-center ms:items-start">
          <div className="w-[55px] smx:w-[85px] ms:w-[130px] tm:w-[150px] h-[18px] bg-grey-400 rounded-sm animate-pulse" />
          <div className="w-[55px] smx:w-[60px] tm:w-[70px] h-[15px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
          <div className="w-[55px] smx:w-[90px] ms:w-[130px] tm:w-[200px] h-[15px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
          <div className="w-[55px] smx:w-[75px] tm:w-[125px] h-[15px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
        </div>
      </div>
      <div className="flex flex-col tm:flex-row justify-center tm:items-center space-y-2 tm:space-x-2 tm:space-y-0">
        <div className="w-full tm:w-[107px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
        <div className="w-full tm:w-[124px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
      </div>
    </div>
  );
};

const Upload = ({ upload, setUploads, setUploadsCount, router }) => {
  const dispatch = useDispatch();
  const {
    uuid,
    seasonUUID,
    serieUUID,
    title,
    seasonTitle,
    serieTitle,
    producer,
    description,
    type,
    createdAt,
  } = upload;
  const [poster] = useState(
    type === "movie"
      ? `${process.env.MEDIA_API_URL}/uploads/movies/${uuid}/${uuid}_poster`
      : type === "serie"
      ? `${process.env.MEDIA_API_URL}/uploads/series/${uuid}/${uuid}_poster`
      : type === "chapter"
      ? `${process.env.MEDIA_API_URL}/uploads/series/${serieUUID}/seasons/${seasonUUID}/${uuid}/${uuid}_poster`
      : null
  );
  const [date, setDate] = useState();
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
  const formattedDescription = description[language]
    ? description[language]
    : description["default"];
  const [isDeleting, setDeleting] = useState(false);

  useEffect(() => {
    setDate(formatDate(Date.parse(createdAt)));
  }, []);

  const handleDelete = async () => {
    setDeleting(true);
    const authToken = localStorage.getItem("authToken");
    const data =
      type === "movie"
        ? await deleteMovie(uuid, authToken)
        : type === "serie"
        ? await deleteSerie(uuid, authToken)
        : type === "chapter"
        ? await deleteChapter(uuid, seasonUUID, serieUUID, authToken)
        : null;
    const success = data.success;
    const error = data.error;
    if (success) {
      setUploads((uploads) => uploads.filter((upload) => upload.uuid !== uuid));
      setUploadsCount((uploadsCount) => uploadsCount - 1);
      setDeleting(false);
      sendAlert(
        dispatch,
        "success",
        `¡${
          type === "movie"
            ? "Pelicula eliminada"
            : type === "serie"
            ? "Serie eliminada"
            : type === "chapter"
            ? "Capitulo eliminado"
            : null
        } correctamente!`,
        3
      );
    }
    if (error) {
      const errorMessage = data.message;
      if (
        errorMessage ===
        `${
          type === "movie"
            ? "Movie"
            : type === "serie"
            ? "Serie"
            : type === "chapter"
            ? "Chapter"
            : null
        } not found`
      ) {
        setUploads((uploads) =>
          uploads.filter((upload) => upload.uuid !== uuid)
        );
        setUploadsCount((uploadsCount) => uploadsCount - 1);
        setDeleting(false);
        sendAlert(
          dispatch,
          "success",
          `¡${
            type === "movie"
              ? "Pelicula eliminada"
              : type === "serie"
              ? "Serie eliminada"
              : type === "chapter"
              ? "Capitulo eliminado"
              : null
          } correctamente!`,
          3
        );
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
    <div className="flex flex-col md:flex-row md:justify-between space-y-4 md:space-x-10 md:space-y-0 p-2 rounded-md shadow-card-2">
      <div className="flex flex-col ms:flex-row items-center ms:space-x-4 space-y-2 ms:space-y-0">
        <div className="relative shrink-0 w-[150px] h-[95px] bg-grey-500 rounded-md">
          <Image
            className="rounded-md"
            src={poster}
            alt=""
            layout="fill"
            priority
          />
        </div>
        <div className="flex flex-col items-center ms:items-start">
          <h3 className="font-bold line-clamp-1 break-all">
            {type === "movie" || type === "serie"
              ? formattedTitle
              : `${formattedSerieTitle}: ${formattedTitle} (${formattedSeasonTitle})`}
          </h3>
          <span className="text-grey-600 text-xs font-semibold ms:text-center line-clamp-1 break-all">
            {producer}
          </span>
          <p className="text-xs text-center ms:text-left line-clamp-1 break-all">
            {formattedDescription}
          </p>
          <span className="text-xs font-semibold text-center ms:text-left uppercase mt-1 line-clamp-1 break-all">
            {date}
          </span>
        </div>
      </div>
      <div className="flex flex-col tm:flex-row justify-center tm:items-center space-y-2 tm:space-x-2 tm:space-y-0">
        <button
          className="button"
          onClick={() =>
            router.push(
              `/admin/uploads/edit/${
                type === "movie"
                  ? "movie"
                  : type === "serie"
                  ? "serie"
                  : type === "chapter"
                  ? `serie/${serieUUID}/season/${seasonUUID}/chapter`
                  : null
              }/${uuid}`
            )
          }
        >
          <BiEditAlt size={20} />
          <span className="text-sm font-bold uppercase">Editar</span>
        </button>
        <button className="button" onClick={handleDelete}>
          {!isDeleting ? (
            <AiOutlineDelete size={20} />
          ) : (
            <CgSpinner className="animate-spin" size={20} />
          )}
          <span className="text-sm font-bold uppercase">Eliminar</span>
        </button>
      </div>
    </div>
  );
};

const Uploads = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const routerReady = router.isReady;
  const path = router.pathname;
  const { search } = router.query;
  const searchingMode = state.app.search.mode;
  const searchingSearch = state.app.search.search;
  const [isAuthing, setAuthing] = useState(true);
  const [isAuthorized, setAuthorized] = useState(false);
  const [isLoading, setLoading] = useState(true);
  const [uploads, setUploads] = useState([]);
  const [uploadsCount, setUploadsCount] = useState(0);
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
          const data = await getUploads(page, authToken);
          const success = data.success;
          const error = data.error;
          if (success) {
            const uploads = data.uploads;
            const uploadsCount = data.uploadsCount;
            setUploads(uploads);
            setUploadsCount(formatNumber(uploadsCount));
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
          const data = await searchUploads(search, authToken);
          const success = data.success;
          const error = data.error;
          if (success) {
            const uploads = data.uploads;
            const uploadsCount = data.uploadsCount;
            setUploads(uploads);
            setUploadsCount(formatNumber(uploadsCount));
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
    if (isAuthorized && searchingMode === "uploads" && searchingSearch) {
      (async () => {
        if (searchingSearch !== search) {
          router.push(`/admin/uploads?search=${searchingSearch}`);
        }
        const authToken = localStorage.getItem("authToken");
        const data = await searchUploads(searchingSearch, authToken);
        const success = data.success;
        const error = data.error;
        if (success) {
          const uploads = data.uploads;
          const uploadsCount = data.uploadsCount;
          setUploads(uploads);
          setUploadsCount(formatNumber(uploadsCount));
        }
        if (error) {
          setUploads([]);
          setUploadsCount(0);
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
    router.prefetch("/admin/uploads/edit/movie/[uuid]");
    router.prefetch("/admin/uploads/edit/serie/[uuid]");
    router.prefetch("/admin/uploads/edit/serie/[uuid]/season/[seasonUUID]");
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
          const data = await getUploads(page + 1, authToken);
          const success = data.success;
          if (success) {
            const newUploads = data.uploads.filter(
              (newUpload) =>
                !uploads.some((upload) => upload.uuid === newUpload.uuid)
            );
            if (newUploads.length !== 0) {
              setPage((page) => page + 1);
              const uploadsCount = data.uploadsCount;
              setUploads((uploads) => uploads.concat(newUploads));
              setUploadsCount(formatNumber(uploadsCount));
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
    updateSearch(dispatch, "uploads");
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
              <FiCloudLightning size={34} />
              <h1 className="text-2xl font-bold uppercase line-clamp-1 break-all">
                Subidas{" "}
                {!search ? (
                  `(${uploadsCount})`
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
            <AiOutlineFileSearch size={20} />
            <span className="text-sm font-bold uppercase">Buscar</span>
          </button>
        ) : (
          <div className="w-[114px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
        )}
      </div>
      <div className="flex flex-col flex-grow space-y-6">
        {!isLoading ? (
          uploads.length !== 0 ? (
            uploads.map((upload) => (
              <Upload
                upload={upload}
                setUploads={setUploads}
                setUploadsCount={setUploadsCount}
                router={router}
                key={upload.uuid}
              />
            ))
          ) : (
            <div className="flex flex-col flex-grow justify-center items-center">
              <h6 className="text-lg font-bold text-center">
                No hemos encontrado subidas
                {search ? ` relacionados con '${search}'` : ""}
              </h6>
            </div>
          )
        ) : (
          <>
            <UploadLoading />
            <UploadLoading />
            <UploadLoading />
            <UploadLoading />
            <UploadLoading />
            <UploadLoading />
            <UploadLoading />
            <UploadLoading />
            <UploadLoading />
            <UploadLoading />
          </>
        )}
      </div>
    </div>
  );
};

export default Uploads;
