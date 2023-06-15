import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateSearching, sendAlert, updateSearch } from "../../store/actions";
import { useRouter } from "next/router";
import Error404 from "../../pages/404";
import { checkAccess } from "../../api/auth";
import { getErrors, searchErrors, deleteError } from "../../api/errors";
import { formatNumber, formatDate } from "../../utils/utils";
import { MdOutlineWifiTetheringErrorRounded } from "react-icons/md";
import { AiOutlineFileSearch, AiOutlineDelete } from "react-icons/ai";
import { CgSpinner } from "react-icons/cg";

const ErrorLoading = () => {
  return (
    <div className="flex flex-col space-y-2 p-4 rounded-md shadow-card-2">
      <div className="flex flex-col justify-center items-center">
        <div className="w-full h-[95px] bg-grey-400 rounded-md animate-pulse" />
        <div className="w-[95px] smx:w-[125px] h-[16px] mt-2 bg-grey-400 rounded-sm animate-pulse" />
      </div>
      <div className="flex flex-col tm:items-center">
        <div className="w-full tm:w-[124px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
      </div>
    </div>
  );
};

const Error = ({ error, setErrors, setErrorsCount }) => {
  const dispatch = useDispatch();
  const { uuid, detail, createdAt } = error;
  const [date, setDate] = useState();
  const [isDeleting, setDeleting] = useState(false);

  useEffect(() => {
    setDate(formatDate(Date.parse(createdAt)));
  }, []);

  const handleDelete = async () => {
    setDeleting(true);
    const authToken = localStorage.getItem("authToken");
    const data = await deleteError(uuid, authToken);
    const success = data.success;
    const error = data.error;
    if (success) {
      setErrors((errors) => errors.filter((error) => error.uuid !== uuid));
      setErrorsCount((errorsCount) => errorsCount - 1);
      setDeleting(false);
      sendAlert(dispatch, "success", "¡Error eliminado correctamente!", 3);
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "Error not found") {
        setErrors((errors) => errors.filter((error) => error.uuid !== uuid));
        setErrorsCount((errorsCount) => errorsCount - 1);
        setDeleting(false);
        sendAlert(dispatch, "success", "¡Error eliminado correctamente!", 3);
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
    <div className="flex flex-col space-y-4 p-4 rounded-md shadow-card-2">
      <div className="flex flex-col justify-center items-center">
        <code className="text-sm bg-grey-200 p-3 rounded-md select-text break-all">
          {detail}
        </code>
        <span className="text-xs font-semibold uppercase text-center mt-2 line-clamp-1 break-all">
          {date}
        </span>
      </div>
      <div className="flex flex-col tm:items-center">
        <button className="button" onClick={handleDelete} disabled={isDeleting}>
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

const Errors = () => {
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
  const [errors, setErrors] = useState([]);
  const [errorsCount, setErrorsCount] = useState(0);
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
          const data = await getErrors(page, authToken);
          const success = data.success;
          const error = data.error;
          if (success) {
            const errors = data.errors;
            const errorsCount = data.errorsCount;
            setErrors(errors);
            setErrorsCount(formatNumber(errorsCount));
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
          const data = await searchErrors(search, authToken);
          const success = data.success;
          const error = data.error;
          if (success) {
            const errors = data.errors;
            const errorsCount = data.errorsCount;
            setErrors(errors);
            setErrorsCount(formatNumber(errorsCount));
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
    if (isAuthorized && searchingMode === "errors" && searchingSearch) {
      (async () => {
        if (searchingSearch !== search) {
          router.push(`/admin/errors?search=${searchingSearch}`);
        }
        const authToken = localStorage.getItem("authToken");
        const data = await searchErrors(searchingSearch, authToken);
        const success = data.success;
        const error = data.error;
        if (success) {
          const errors = data.errors;
          const errorsCount = data.errorsCount;
          setErrors(errors);
          setErrorsCount(formatNumber(errorsCount));
        }
        if (error) {
          setErrors([]);
          setErrorsCount(0);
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
          const data = await getErrors(page + 1, authToken);
          const success = data.success;
          if (success) {
            const newErrors = data.errors.filter(
              (newError) =>
                !errors.some((error) => error.uuid === newError.uuid)
            );
            if (newErrors.length !== 0) {
              setPage((page) => page + 1);
              const errorsCount = data.errorsCount;
              setErrors((errors) => errors.concat(newErrors));
              setErrorsCount(formatNumber(errorsCount));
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
    updateSearch(dispatch, "errors");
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
              <MdOutlineWifiTetheringErrorRounded size={34} />
              <h1 className="text-2xl font-bold uppercase line-clamp-1 break-all">
                Errores{" "}
                {!search ? (
                  `(${errorsCount})`
                ) : (
                  <span className="normal-case">&apos;{search}&apos;</span>
                )}
              </h1>
            </>
          ) : (
            <div className="w-[173px] h-[34px] bg-grey-400 rounded-sm animate-pulse" />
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
          errors.length !== 0 ? (
            errors.map((error) => (
              <Error
                error={error}
                setErrors={setErrors}
                setErrorsCount={setErrorsCount}
                key={error.uuid}
              />
            ))
          ) : (
            <div className="flex flex-col flex-grow justify-center items-center">
              <h6 className="text-lg font-bold text-center">
                No hemos encontrado errores
                {search ? ` relacionados con '${search}'` : ""}
              </h6>
            </div>
          )
        ) : (
          <>
            <ErrorLoading />
            <ErrorLoading />
            <ErrorLoading />
            <ErrorLoading />
            <ErrorLoading />
            <ErrorLoading />
            <ErrorLoading />
            <ErrorLoading />
            <ErrorLoading />
            <ErrorLoading />
          </>
        )}
      </div>
    </div>
  );
};

export default Errors;
