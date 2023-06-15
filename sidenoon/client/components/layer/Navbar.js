import { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  updateSearching,
  updateSearch,
  updateRegistering,
  updateLogging,
} from "../../store/actions";
import { useRouter } from "next/router";
import {
  AiOutlineHome,
  AiOutlineUserAdd,
  AiOutlineUser,
  AiOutlineMenu,
} from "react-icons/ai";
import { MdOutlineExplore } from "react-icons/md";
import { BiCameraMovie, BiMovie } from "react-icons/bi";

const Navbar = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isLoading = state.app.loading;
  const isLogged = state.profile.logged;
  const [isMobileMenu, setMobileMenu] = useState(false);
  const [mobileMenuSize, setMobileMenuSize] = useState(0);
  const mobileMenu1Ref = useRef();
  const mobileMenu2Ref = useRef();

  useEffect(() => {
    router.prefetch("/");
    router.prefetch("/movies");
    router.prefetch("/series");
    router.prefetch("/profile");
  }, []);

  const updateMobileMenu = () => {
    setMobileMenu((isMobileMenu) => {
      setMobileMenuSize(
        mobileMenu1Ref.current.clientHeight +
          mobileMenu2Ref.current.clientHeight
      );
      return !isMobileMenu;
    });
  };

  useEffect(() => {
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleResize = () => {
    setMobileMenuSize(
      mobileMenu1Ref.current.clientHeight + mobileMenu2Ref.current.clientHeight
    );
  };

  const openSearch = () => {
    updateSearching(dispatch);
    updateSearch(dispatch, "general");
  };

  const openRegister = () => {
    updateRegistering(dispatch);
  };

  const openLogin = () => {
    updateLogging(dispatch);
  };

  return (
    <nav className="relative select-none">
      <div className="flex relative md:justify-between justify-end z-30 mt-2 xms:mt-6 bg-default rounded-md shadow-xl">
        <ul className="hidden lg:flex">
          <li>
            <button
              className="flex items-center space-x-2 px-6 py-4 rounded-md hover:bg-default-300 duration-300"
              onClick={() => router.push("/")}
            >
              <AiOutlineHome size={20} />
              <span className="text-sm font-bold uppercase">Inicio</span>
            </button>
          </li>
          <li>
            <button
              className="flex items-center space-x-2 px-6 py-4 rounded-md hover:bg-default-300 duration-300"
              onClick={openSearch}
            >
              <MdOutlineExplore size={20} />
              <span className="text-sm font-bold uppercase">Buscar</span>
            </button>
          </li>
          <li>
            <button
              className="flex items-center space-x-2 px-6 py-4 rounded-md hover:bg-default-300 duration-300"
              onClick={() => router.push("/movies")}
            >
              <BiCameraMovie size={20} />
              <span className="text-sm font-bold uppercase">Peliculas</span>
            </button>
          </li>
          <li>
            <button
              className="flex items-center space-x-2 px-6 py-4 rounded-md hover:bg-default-300 duration-300"
              onClick={() => router.push("/series")}
            >
              <BiMovie size={20} />
              <span className="text-sm font-bold uppercase">Series</span>
            </button>
          </li>
        </ul>
        <button
          className="lg:hidden flex items-center space-x-2 px-6 py-4 rounded-md hover:bg-default-300 duration-300"
          onClick={updateMobileMenu}
        >
          <AiOutlineMenu
            className={`${isMobileMenu ? "rotate-180" : ""} duration-300`}
            size={20}
          />
        </button>
        <ul className={`${!isLoading ? "hidden md:flex" : "hidden"}`}>
          {isLogged ? (
            <li>
              <button
                className="flex items-center space-x-2 px-6 py-4 rounded-md hover:bg-default-300 duration-300"
                onClick={() => router.push("/profile")}
              >
                <AiOutlineUser size={20} />
                <span className="text-sm font-bold uppercase">Perfil</span>
              </button>
            </li>
          ) : (
            <>
              <li>
                <button
                  className="flex items-center space-x-2 px-6 py-4 rounded-md hover:bg-default-300 duration-300"
                  onClick={openRegister}
                >
                  <AiOutlineUserAdd size={20} />
                  <span className="text-sm font-bold uppercase">
                    Registrate
                  </span>
                </button>
              </li>
              <li>
                <button
                  className="flex items-center space-x-2 px-6 py-4 rounded-md hover:bg-default-300 duration-300"
                  onClick={openLogin}
                >
                  <AiOutlineUser size={20} />
                  <span className="text-sm font-bold uppercase">Logeate</span>
                </button>
              </li>
            </>
          )}
        </ul>
      </div>
      <div
        className="lg:hidden flex flex-col absolute w-full z-20 -mt-3 pt-3 bg-default-400 rounded-b-md shadow-xl duration-300 overflow-hidden"
        style={{
          maxHeight: !isMobileMenu ? 0 : `calc(0.75rem + ${mobileMenuSize}px)`,
        }}
      >
        <ul className="lg:hidden flex-col" ref={mobileMenu1Ref}>
          <li>
            <button
              className="flex items-center space-x-2 px-6 py-4 rounded-md hover:bg-default-300 duration-300 w-full"
              onClick={() => router.push("/")}
            >
              <AiOutlineHome size={20} />
              <span className="text-sm font-bold uppercase">Inicio</span>
            </button>
          </li>
          <li>
            <button
              className="flex items-center space-x-2 px-6 py-4 rounded-md hover:bg-default-300 duration-300 w-full"
              onClick={openSearch}
            >
              <MdOutlineExplore size={20} />
              <span className="text-sm font-bold uppercase">Buscar</span>
            </button>
          </li>
          <li>
            <button
              className="flex items-center space-x-2 px-6 py-4 rounded-md hover:bg-default-300 duration-300 w-full"
              onClick={() => router.push("/movies")}
            >
              <BiCameraMovie size={20} />
              <span className="text-sm font-bold uppercase">Peliculas</span>
            </button>
          </li>
          <li>
            <button
              className="flex items-center space-x-2 px-6 py-4 rounded-md hover:bg-default-300 duration-300 w-full"
              onClick={() => router.push("/series")}
            >
              <BiMovie size={20} />
              <span className="text-sm font-bold uppercase">Series</span>
            </button>
          </li>
        </ul>
        <ul
          className={`${!isLoading ? "md:hidden flex-col" : "hidden"}`}
          ref={mobileMenu2Ref}
        >
          {isLogged ? (
            <li>
              <button
                className="flex items-center space-x-2 px-6 py-4 rounded-md hover:bg-default-300 duration-300 w-full"
                onClick={() => router.push("/profile")}
              >
                <AiOutlineUser size={20} />
                <span className="text-sm font-bold uppercase">Perfil</span>
              </button>
            </li>
          ) : (
            <>
              <li>
                <button
                  className="flex items-center space-x-2 px-6 py-4 rounded-md hover:bg-default-300 duration-300 w-full"
                  onClick={openRegister}
                >
                  <AiOutlineUserAdd size={20} />
                  <span className="text-sm font-bold uppercase">
                    Registrate
                  </span>
                </button>
              </li>
              <li>
                <button
                  className="flex items-center space-x-2 px-6 py-4 rounded-md hover:bg-default-300 duration-300 w-full"
                  onClick={openLogin}
                >
                  <AiOutlineUser size={20} />
                  <span className="text-sm font-bold uppercase">Logeate</span>
                </button>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
