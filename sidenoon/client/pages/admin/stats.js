import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { sendAlert } from "../../store/actions";
import { useRouter } from "next/router";
import Error404 from "../../pages/404";
import { getStats } from "../../api/admin";
import { checkAccess } from "../../api/auth";
import { formatNumber } from "../../utils/utils";
import { BiStats } from "react-icons/bi";
import { ImUsers } from "react-icons/im";
import { IoTelescope, IoTelescopeOutline } from "react-icons/io5";
import { RiMovie2Fill, RiMovie2Line } from "react-icons/ri";
import { MdMovie, MdOutlineMovie } from "react-icons/md";
import { FiUsers } from "react-icons/fi";
import { VscTriangleUp, VscTriangleDown } from "react-icons/vsc";

const Stats = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const path = router.pathname;
  const [isAuthing, setAuthing] = useState(true);
  const [isAuthorized, setAuthorized] = useState(false);
  const [isLoading, setLoading] = useState(true);
  const [usersCount, setUsersCount] = useState(0);
  const [visitsCount, setVisitsCount] = useState(0);
  const [moviesCount, setMoviesCount] = useState(0);
  const [seriesCount, setSeriesCount] = useState(0);
  const [usersLastMonth, setUsersLastMonth] = useState(0);
  const [usersLastMothGrowing, setUsersLastMonthGrowing] = useState(true);
  const [usersLastWeek, setUsersLastWeek] = useState(0);
  const [usersLastWeekGrowing, setUsersLastWeekGrowing] = useState(true);
  const [usersYesterday, setUsersYesterday] = useState(0);
  const [usersYesterdayGrowing, setUsersYesterdayGrowing] = useState(true);
  const [usersToday, setUsersToday] = useState(0);
  const [usersTodayGrowing, setUsersTodayGrowing] = useState(true);
  const [visitsLastMonth, setVisitsLastMonth] = useState(0);
  const [visitsLastMothGrowing, setVisitsLastMonthGrowing] = useState(true);
  const [visitsLastWeek, setVisitsLastWeek] = useState(0);
  const [visitsLastWeekGrowing, setVisitsLastWeekGrowing] = useState(true);
  const [visitsYesterday, setVisitsYesterday] = useState(0);
  const [visitsYesterdayGrowing, setVisitsYesterdayGrowing] = useState(true);
  const [visitsToday, setVisitsToday] = useState(0);
  const [visitsTodayGrowing, setVisitsTodayGrowing] = useState(true);
  const [moviesLastMonth, setMoviesLastMonth] = useState(0);
  const [moviesLastMothGrowing, setMoviesLastMonthGrowing] = useState(true);
  const [moviesLastWeek, setMoviesLastWeek] = useState(0);
  const [moviesLastWeekGrowing, setMoviesLastWeekGrowing] = useState(true);
  const [moviesYesterday, setMoviesYesterday] = useState(0);
  const [moviesYesterdayGrowing, setMoviesYesterdayGrowing] = useState(true);
  const [moviesToday, setMoviesToday] = useState(0);
  const [moviesTodayGrowing, setMoviesTodayGrowing] = useState(true);
  const [seriesLastMonth, setSeriesLastMonth] = useState(0);
  const [seriesLastMothGrowing, setSeriesLastMonthGrowing] = useState(true);
  const [seriesLastWeek, setSeriesLastWeek] = useState(0);
  const [seriesLastWeekGrowing, setSeriesLastWeekGrowing] = useState(true);
  const [seriesYesterday, setSeriesYesterday] = useState(0);
  const [seriesYesterdayGrowing, setSeriesYesterdayGrowing] = useState(true);
  const [seriesToday, setSeriesToday] = useState(0);
  const [seriesTodayGrowing, setSeriesTodayGrowing] = useState(true);

  useEffect(() => {
    (async () => {
      const authToken = localStorage.getItem("authToken");
      const canAccess = await checkAccess(path, authToken);
      setAuthorized(canAccess);
      setAuthing(false);
    })();
  }, []);

  useEffect(() => {
    if (isAuthorized) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const data = await getStats(authToken);
        const success = data.success;
        const error = data.error;
        if (success) {
          const stats = data.stats;
          const {
            users,
            visits,
            movies,
            series,
            lastMonth,
            lastWeek,
            yesterday,
            today,
          } = stats;
          const usersLastMonth = lastMonth.users.count;
          const usersLastMonthGrowing = lastMonth.users.growing;
          const usersLastWeek = lastWeek.users.count;
          const usersLastWeekGrowing = lastMonth.users.growing;
          const usersYesterday = yesterday.users.count;
          const usersYesterdayGrowing = yesterday.users.growing;
          const usersToday = today.users.count;
          const usersTodayGrowing = today.users.growing;
          const visitsLastMonth = lastMonth.visits.count;
          const visitsLastMonthGrowing = lastMonth.visits.growing;
          const visitsLastWeek = lastWeek.visits.count;
          const visitsLastWeekGrowing = lastWeek.visits.growing;
          const visitsYesterday = yesterday.visits.count;
          const visitsYesterdayGrowing = yesterday.visits.growing;
          const visitsToday = today.visits.count;
          const visitsTodayGrowing = today.visits.growing;
          const moviesLastMonth = lastMonth.movies.count;
          const moviesLastMonthGrowing = lastMonth.movies.growing;
          const moviesLastWeek = lastWeek.movies.count;
          const moviesLastWeekGrowing = lastWeek.movies.growing;
          const moviesYesterday = yesterday.movies.count;
          const moviesYesterdayGrowing = yesterday.movies.growing;
          const moviesToday = today.movies.count;
          const moviesTodayGrowing = today.movies.growing;
          const seriesLastMonth = lastMonth.series.count;
          const seriesLastMonthGrowing = lastMonth.series.growing;
          const seriesLastWeek = lastWeek.series.count;
          const seriesLastWeekGrowing = lastWeek.series.growing;
          const seriesYesterday = yesterday.series.count;
          const seriesYesterdayGrowing = yesterday.series.growing;
          const seriesToday = today.series.count;
          const seriesTodayGrowing = today.series.growing;
          setUsersCount(formatNumber(users));
          setVisitsCount(formatNumber(visits));
          setMoviesCount(formatNumber(movies));
          setSeriesCount(formatNumber(series));
          setUsersLastMonth(formatNumber(usersLastMonth));
          setUsersLastMonthGrowing(usersLastMonthGrowing);
          setUsersLastWeek(formatNumber(usersLastWeek));
          setUsersLastWeekGrowing(usersLastWeekGrowing);
          setUsersYesterday(formatNumber(usersYesterday));
          setUsersYesterdayGrowing(usersYesterdayGrowing);
          setUsersToday(formatNumber(usersToday));
          setUsersTodayGrowing(usersTodayGrowing);
          setVisitsLastMonth(formatNumber(visitsLastMonth));
          setVisitsLastMonthGrowing(visitsLastMonthGrowing);
          setVisitsLastWeek(formatNumber(visitsLastWeek));
          setVisitsLastWeekGrowing(visitsLastWeekGrowing);
          setVisitsYesterday(formatNumber(visitsYesterday));
          setVisitsYesterdayGrowing(visitsYesterdayGrowing);
          setVisitsToday(formatNumber(visitsToday));
          setVisitsTodayGrowing(visitsTodayGrowing);
          setMoviesLastMonth(formatNumber(moviesLastMonth));
          setMoviesLastMonthGrowing(moviesLastMonthGrowing);
          setMoviesLastWeek(formatNumber(moviesLastWeek));
          setMoviesLastWeekGrowing(moviesLastWeekGrowing);
          setMoviesYesterday(formatNumber(moviesYesterday));
          setMoviesYesterdayGrowing(moviesYesterdayGrowing);
          setMoviesToday(formatNumber(moviesToday));
          setMoviesTodayGrowing(moviesTodayGrowing);
          setSeriesLastMonth(formatNumber(seriesLastMonth));
          setSeriesLastMonthGrowing(seriesLastMonthGrowing);
          setSeriesLastWeek(formatNumber(seriesLastWeek));
          setSeriesLastWeekGrowing(seriesLastWeekGrowing);
          setSeriesYesterday(formatNumber(seriesYesterday));
          setSeriesYesterdayGrowing(seriesYesterdayGrowing);
          setSeriesToday(formatNumber(seriesToday));
          setSeriesTodayGrowing(seriesTodayGrowing);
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
    }
  }, [isAuthorized]);

  if (isAuthing) {
    return null;
  }

  if (!isAuthorized) {
    return <Error404 />;
  }

  return (
    <div className="flex flex-col space-y-10 m-4 xms:m-6 select-none">
      <div className="flex justify-center items-center space-x-2 mt-4">
        {!isLoading ? (
          <>
            <BiStats size={34} />
            <h1 className="text-2xl font-bold uppercase">Estadisticas</h1>
          </>
        ) : (
          <div className="w-[190px] h-[34px] bg-grey-400 rounded-sm animate-pulse" />
        )}
      </div>
      <div className="flex flex-col md:flex-row md:justify-center md:items-center space-y-4 md:space-x-4 md:space-y-0">
        {!isLoading ? (
          <div className="flex flex-col items-center md:w-[155px] px-6 py-3 bg-default-400 rounded-md shadow-xl">
            <div className="flex items-center space-x-2">
              <ImUsers size={22} />
              <h3 className="font-bold uppercase">Usuarios</h3>
            </div>
            <span className="text-[0.95rem] font-semibold">{usersCount}</span>
          </div>
        ) : (
          <div className="md:w-[155px] h-[70px] bg-grey-400 rounded-md animate-pulse" />
        )}
        {!isLoading ? (
          <div className="flex flex-col items-center md:w-[155px] px-6 py-3 bg-default-400 rounded-md shadow-xl">
            <div className="flex items-center space-x-2">
              <IoTelescope size={22} />
              <h3 className="font-bold uppercase">Visitas</h3>
            </div>
            <span className="text-[0.95rem] font-semibold">{visitsCount}</span>
          </div>
        ) : (
          <div className="md:w-[155px] h-[70px] bg-grey-400 rounded-md animate-pulse" />
        )}
        {!isLoading ? (
          <div className="flex flex-col items-center md:w-[155px] px-6 py-3 bg-default-400 rounded-md shadow-xl">
            <div className="flex items-center space-x-2">
              <RiMovie2Fill size={22} />
              <h3 className="font-bold uppercase">Peliculas</h3>
            </div>
            <span className="text-[0.95rem] font-semibold">{moviesCount}</span>
          </div>
        ) : (
          <div className="md:w-[155px] h-[70px] bg-grey-400 rounded-md animate-pulse" />
        )}
        {!isLoading ? (
          <div className="flex flex-col items-center md:w-[155px] px-6 py-3 bg-default-400 rounded-md shadow-xl">
            <div className="flex items-center space-x-2">
              <MdMovie size={22} />
              <h3 className="font-bold uppercase">Series</h3>
            </div>
            <span className="text-[0.95rem] font-semibold">{seriesCount}</span>
          </div>
        ) : (
          <div className="md:w-[155px] h-[70px] bg-grey-400 rounded-md animate-pulse" />
        )}
      </div>
      <div className="flex flex-col space-y-14">
        <div className="flex flex-col space-y-4">
          <div className="flex items-center space-x-2 ml-1">
            {!isLoading ? (
              <>
                <FiUsers size={32} />
                <h2 className="text-2xl font-bold uppercase">Usuarios</h2>
              </>
            ) : (
              <div className="w-[147px] h-[32px] bg-grey-400 rounded-sm animate-pulse" />
            )}
          </div>
          <div className="flex flex-col md:flex-row items-stretch space-y-4 md:space-x-4 md:space-y-0">
            {!isLoading ? (
              <div className="flex flex-col justify-center items-center w-full px-8 py-6 rounded-md shadow-card-2">
                <h3 className="text-xl font-bold text-center">El ultimo mes</h3>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{usersLastMonth}</span>
                  {usersLastMothGrowing ? (
                    <VscTriangleUp
                      className="text-light-green-700-accent"
                      size={20}
                    />
                  ) : (
                    <VscTriangleDown className="text-red-600" size={20} />
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full h-[104px] bg-grey-400 rounded-md animate-pulse" />
            )}
            {!isLoading ? (
              <div className="flex flex-col justify-center items-center w-full px-8 py-6 rounded-md shadow-card-2">
                <h3 className="text-xl font-bold text-center">
                  La ultima semana
                </h3>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{usersLastWeek}</span>
                  {usersLastWeekGrowing ? (
                    <VscTriangleUp
                      className="text-light-green-700-accent"
                      size={20}
                    />
                  ) : (
                    <VscTriangleDown className="text-red-600" size={20} />
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full h-[104px] bg-grey-400 rounded-md animate-pulse" />
            )}
            {!isLoading ? (
              <div className="flex flex-col justify-center items-center w-full px-8 py-6 rounded-md shadow-card-2">
                <h3 className="text-xl font-bold text-center">Ayer</h3>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{usersYesterday}</span>
                  {usersYesterdayGrowing ? (
                    <VscTriangleUp
                      className="text-light-green-700-accent"
                      size={20}
                    />
                  ) : (
                    <VscTriangleDown className="text-red-600" size={20} />
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full h-[104px] bg-grey-400 rounded-md animate-pulse" />
            )}
            {!isLoading ? (
              <div className="flex flex-col justify-center items-center w-full px-8 py-6 rounded-md shadow-card-2">
                <h3 className="text-xl font-bold text-center">Hoy</h3>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{usersToday}</span>
                  {usersTodayGrowing ? (
                    <VscTriangleUp
                      className="text-light-green-700-accent"
                      size={20}
                    />
                  ) : (
                    <VscTriangleDown className="text-red-600" size={20} />
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full h-[104px] bg-grey-400 rounded-md animate-pulse" />
            )}
          </div>
        </div>
        <div className="flex flex-col space-y-4">
          <div className="flex items-center space-x-2 ml-1">
            {!isLoading ? (
              <>
                <IoTelescopeOutline size={32} />
                <h2 className="text-2xl font-bold uppercase">Visitas</h2>
              </>
            ) : (
              <div className="w-[109px] h-[32px] bg-grey-400 rounded-sm animate-pulse" />
            )}
          </div>
          <div className="flex flex-col md:flex-row items-stretch space-y-4 md:space-x-4 md:space-y-0">
            {!isLoading ? (
              <div className="flex flex-col justify-center items-center w-full px-8 py-6 rounded-md shadow-card-2">
                <h3 className="text-xl font-bold text-center">El ultimo mes</h3>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{visitsLastMonth}</span>
                  {visitsLastMothGrowing ? (
                    <VscTriangleUp
                      className="text-light-green-700-accent"
                      size={20}
                    />
                  ) : (
                    <VscTriangleDown className="text-red-600" size={20} />
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full h-[104px] bg-grey-400 rounded-md animate-pulse" />
            )}
            {!isLoading ? (
              <div className="flex flex-col justify-center items-center w-full px-8 py-6 rounded-md shadow-card-2">
                <h3 className="text-xl font-bold text-center">
                  La ultima semana
                </h3>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{visitsLastWeek}</span>
                  {visitsLastWeekGrowing ? (
                    <VscTriangleUp
                      className="text-light-green-700-accent"
                      size={20}
                    />
                  ) : (
                    <VscTriangleDown className="text-red-600" size={20} />
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full h-[104px] bg-grey-400 rounded-md animate-pulse" />
            )}
            {!isLoading ? (
              <div className="flex flex-col justify-center items-center w-full px-8 py-6 rounded-md shadow-card-2">
                <h3 className="text-xl font-bold text-center">Ayer</h3>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{visitsYesterday}</span>
                  {visitsYesterdayGrowing ? (
                    <VscTriangleUp
                      className="text-light-green-700-accent"
                      size={20}
                    />
                  ) : (
                    <VscTriangleDown className="text-red-600" size={20} />
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full h-[104px] bg-grey-400 rounded-md animate-pulse" />
            )}
            {!isLoading ? (
              <div className="flex flex-col justify-center items-center w-full px-8 py-6 rounded-md shadow-card-2">
                <h3 className="text-xl font-bold text-center">Hoy</h3>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{visitsToday}</span>
                  {visitsTodayGrowing ? (
                    <VscTriangleUp
                      className="text-light-green-700-accent"
                      size={20}
                    />
                  ) : (
                    <VscTriangleDown className="text-red-600" size={20} />
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full h-[104px] bg-grey-400 rounded-md animate-pulse" />
            )}
          </div>
        </div>
        <div className="flex flex-col space-y-4">
          <div className="flex items-center space-x-2 ml-1">
            {!isLoading ? (
              <>
                <RiMovie2Line size={32} />
                <h2 className="text-2xl font-bold uppercase">Peliculas</h2>
              </>
            ) : (
              <div className="w-[153px] h-[32px] bg-grey-400 rounded-sm animate-pulse" />
            )}
          </div>
          <div className="flex flex-col md:flex-row items-stretch space-y-4 md:space-x-4 md:space-y-0">
            {!isLoading ? (
              <div className="flex flex-col justify-center items-center w-full px-8 py-6 rounded-md shadow-card-2">
                <h3 className="text-xl font-bold text-center">El ultimo mes</h3>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{moviesLastMonth}</span>
                  {moviesLastMothGrowing ? (
                    <VscTriangleUp
                      className="text-light-green-700-accent"
                      size={20}
                    />
                  ) : (
                    <VscTriangleDown className="text-red-600" size={20} />
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full h-[104px] bg-grey-400 rounded-md animate-pulse" />
            )}
            {!isLoading ? (
              <div className="flex flex-col justify-center items-center w-full px-8 py-6 rounded-md shadow-card-2">
                <h3 className="text-xl font-bold text-center">
                  La ultima semana
                </h3>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{moviesLastWeek}</span>
                  {moviesLastWeekGrowing ? (
                    <VscTriangleUp
                      className="text-light-green-700-accent"
                      size={20}
                    />
                  ) : (
                    <VscTriangleDown className="text-red-600" size={20} />
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full h-[104px] bg-grey-400 rounded-md animate-pulse" />
            )}
            {!isLoading ? (
              <div className="flex flex-col justify-center items-center w-full px-8 py-6 rounded-md shadow-card-2">
                <h3 className="text-xl font-bold text-center">Ayer</h3>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{moviesYesterday}</span>
                  {moviesYesterdayGrowing ? (
                    <VscTriangleUp
                      className="text-light-green-700-accent"
                      size={20}
                    />
                  ) : (
                    <VscTriangleDown className="text-red-600" size={20} />
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full h-[104px] bg-grey-400 rounded-md animate-pulse" />
            )}
            {!isLoading ? (
              <div className="flex flex-col justify-center items-center w-full px-8 py-6 rounded-md shadow-card-2">
                <h3 className="text-xl font-bold text-center">Hoy</h3>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{moviesToday}</span>
                  {moviesTodayGrowing ? (
                    <VscTriangleUp
                      className="text-light-green-700-accent"
                      size={20}
                    />
                  ) : (
                    <VscTriangleDown className="text-red-600" size={20} />
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full h-[104px] bg-grey-400 rounded-md animate-pulse" />
            )}
          </div>
        </div>
        <div className="flex flex-col space-y-4">
          <div className="flex items-center space-x-2 ml-1">
            {!isLoading ? (
              <>
                <MdOutlineMovie size={32} />
                <h2 className="text-2xl font-bold uppercase">Series</h2>
              </>
            ) : (
              <div className="w-[107px] h-[32px] bg-grey-400 rounded-sm animate-pulse" />
            )}
          </div>
          <div className="flex flex-col md:flex-row items-stretch space-y-4 md:space-x-4 md:space-y-0">
            {!isLoading ? (
              <div className="flex flex-col justify-center items-center w-full px-8 py-6 rounded-md shadow-card-2">
                <h3 className="text-xl font-bold text-center">El ultimo mes</h3>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{seriesLastMonth}</span>
                  {seriesLastMothGrowing ? (
                    <VscTriangleUp
                      className="text-light-green-700-accent"
                      size={20}
                    />
                  ) : (
                    <VscTriangleDown className="text-red-600" size={20} />
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full h-[104px] bg-grey-400 rounded-md animate-pulse" />
            )}
            {!isLoading ? (
              <div className="flex flex-col justify-center items-center w-full px-8 py-6 rounded-md shadow-card-2">
                <h3 className="text-xl font-bold text-center">
                  La ultima semana
                </h3>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{seriesLastWeek}</span>
                  {seriesLastWeekGrowing ? (
                    <VscTriangleUp
                      className="text-light-green-700-accent"
                      size={20}
                    />
                  ) : (
                    <VscTriangleDown className="text-red-600" size={20} />
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full h-[104px] bg-grey-400 rounded-md animate-pulse" />
            )}
            {!isLoading ? (
              <div className="flex flex-col justify-center items-center w-full px-8 py-6 rounded-md shadow-card-2">
                <h3 className="text-xl font-bold text-center">Ayer</h3>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{seriesYesterday}</span>
                  {seriesYesterdayGrowing ? (
                    <VscTriangleUp
                      className="text-light-green-700-accent"
                      size={20}
                    />
                  ) : (
                    <VscTriangleDown className="text-red-600" size={20} />
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full h-[104px] bg-grey-400 rounded-md animate-pulse" />
            )}
            {!isLoading ? (
              <div className="flex flex-col justify-center items-center w-full px-8 py-6 rounded-md shadow-card-2">
                <h3 className="text-xl font-bold text-center">Hoy</h3>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{seriesToday}</span>
                  {seriesTodayGrowing ? (
                    <VscTriangleUp
                      className="text-light-green-700-accent"
                      size={20}
                    />
                  ) : (
                    <VscTriangleDown className="text-red-600" size={20} />
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full h-[104px] bg-grey-400 rounded-md animate-pulse" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stats;
