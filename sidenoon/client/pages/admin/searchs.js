import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateSearching, sendAlert, updateSearch } from "../../store/actions";
import { useRouter } from "next/router";
import Error404 from "../../pages/404";
import { checkAccess } from "../../api/auth";
import { getSearchs, searchSearchs, deleteSearch } from "../../api/searchs";
import { formatNumber, formatDate } from "../../utils/utils";
import { MdOutlineScreenSearchDesktop } from "react-icons/md";
import { AiOutlineFileSearch, AiOutlineDelete } from "react-icons/ai";
import { CgSpinner } from "react-icons/cg";

const SearchLoading = () => {
  return (
    <div className="flex flex-col space-y-2 p-4 rounded-md shadow-card-2">
      <div className="flex flex-col justify-center items-center">
        <div className="w-full max-w-[300px] h-[25px] bg-grey-400 rounded-md animate-pulse" />
        <div className="w-[100px] smx:w-[150px] h-[16px] mt-2 bg-grey-400 rounded-sm animate-pulse" />
        <div className="w-[95px] smx:w-[125px] h-[16px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
      </div>
      <div className="flex flex-col tm:items-center">
        <div className="w-full tm:w-[124px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
      </div>
    </div>
  );
};

const Search = ({ search, setSearchs, setSearchsCount }) => {
  const dispatch = useDispatch();
  const { uuid, detail, count, updatedAt } = search;
  const [date, setDate] = useState();
  const [isDeleting, setDeleting] = useState(false);
  const formattedCount = formatNumber(count);

  useEffect(() => {
    setDate(formatDate(Date.parse(updatedAt)));
  }, []);

  const handleDelete = async () => {
    setDeleting(true);
    const authToken = localStorage.getItem("authToken");
    const data = await deleteSearch(uuid, authToken);
    const success = data.success;
    const error = data.error;
    if (success) {
      setSearchs((searchs) => searchs.filter((search) => search.uuid !== uuid));
      setSearchsCount((searchsCount) => searchsCount - 1);
      setDeleting(false);
      sendAlert(dispatch, "success", "¡Busqueda eliminada correctamente!", 3);
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "Error not found") {
        setSearchs((searchs) =>
          searchs.filter((search) => search.uuid !== uuid)
        );
        setSearchsCount((searchsCount) => searchsCount - 1);
        setDeleting(false);
        sendAlert(dispatch, "success", "¡Busqueda eliminada correctamente!", 3);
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
        <code className="text-sm bg-grey-200 px-2 py-1 rounded-md select-text break-all">
          {detail}
        </code>
        <span className="text-xs font-semibold uppercase text-center mt-2 line-clamp-1 break-all">
          {formattedCount} {count === 1 ? "vez" : "veces"} buscado
        </span>
        <span className="text-xs font-semibold uppercase text-center mt-1 line-clamp-1 break-all">
          Ultima vez buscado {date}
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

const Searchs = () => {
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
  const [searchs, setSearchs] = useState([]);
  const [searchsCount, setSearchsCount] = useState(0);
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
          const data = await getSearchs(page, authToken);
          const success = data.success;
          const error = data.error;
          if (success) {
            const searchs = data.searchs;
            const searchsCount = data.searchsCount;
            setSearchs(searchs);
            setSearchsCount(formatNumber(searchsCount));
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
          const data = await searchSearchs(search, authToken);
          const success = data.success;
          const error = data.error;
          if (success) {
            const searchs = data.searchs;
            const searchsCount = data.searchsCount;
            setSearchs(searchs);
            setSearchsCount(formatNumber(searchsCount));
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
    if (isAuthorized && searchingMode === "searchs" && searchingSearch) {
      (async () => {
        if (searchingSearch !== search) {
          router.push(`/admin/searchs?search=${searchingSearch}`);
        }
        const authToken = localStorage.getItem("authToken");
        const data = await searchSearchs(searchingSearch, authToken);
        const success = data.success;
        const error = data.error;
        if (success) {
          const searchs = data.searchs;
          const searchsCount = data.searchsCount;
          setSearchs(searchs);
          setSearchsCount(formatNumber(searchsCount));
        }
        if (error) {
          setSearchs([]);
          setSearchsCount(0);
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
          const data = await getSearchs(page + 1, authToken);
          const success = data.success;
          if (success) {
            const newSearchs = data.searchs.filter(
              (newSearch) =>
                !searchs.some((search) => search.uuid === newSearch.uuid)
            );
            if (newSearchs.length !== 0) {
              setPage((page) => page + 1);
              const searchsCount = data.searchsCount;
              setErrors((searchs) => searchs.concat(newSearchs));
              setSearchsCount(formatNumber(searchsCount));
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
    updateSearch(dispatch, "searchs");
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
              <MdOutlineScreenSearchDesktop size={34} />
              <h1 className="text-2xl font-bold uppercase line-clamp-1 break-all">
                Busquedas{" "}
                {!search ? (
                  `(${searchsCount})`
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
          searchs.length !== 0 ? (
            searchs.map((search) => (
              <Search
                search={search}
                setSearchs={setSearchs}
                setSearchsCount={setSearchsCount}
                key={search.uuid}
              />
            ))
          ) : (
            <div className="flex flex-col flex-grow justify-center items-center">
              <h6 className="text-lg font-bold text-center">
                No hemos encontrado busquedas
                {search ? ` relacionados con '${search}'` : ""}
              </h6>
            </div>
          )
        ) : (
          <>
            <SearchLoading />
            <SearchLoading />
            <SearchLoading />
            <SearchLoading />
            <SearchLoading />
            <SearchLoading />
            <SearchLoading />
            <SearchLoading />
            <SearchLoading />
            <SearchLoading />
          </>
        )}
      </div>
    </div>
  );
};

export default Searchs;
