import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Transition } from "react-transition-group";
import { RiAdminLine } from "react-icons/ri";
import { BiStats } from "react-icons/bi";
import {
  MdOutlineScreenSearchDesktop,
  MdOutlineWifiTetheringErrorRounded,
} from "react-icons/md";
import { FiUsers, FiUploadCloud, FiCloudLightning } from "react-icons/fi";

const AdminMenu = ({ className, isAdmin }) => {
  const router = useRouter();
  const [isAdminMenu, setAdminMenu] = useState(false);
  const [isHovering, setHovering] = useState(false);

  useEffect(() => {
    router.prefetch("/admin/stats");
    router.prefetch("/admin/searchs");
    router.prefetch("/admin/errors");
    router.prefetch("/admin/users");
    router.prefetch("/admin/upload");
    router.prefetch("/admin/uploads");
  }, []);

  const updateAdminMenu = () => {
    setAdminMenu((isAdminMenu) => !isAdminMenu);
  };

  return (
    <div
      className={`flex fixed flex-col-reverse items-end z-30 space-y-reverse space-y-6 bottom-0 right-0 m-6 xms:m-10 select-none ${className}`}
    >
      <button
        className="bg-default p-4 rounded-full shadow-spread hover:bg-default-300 duration-300"
        onClick={updateAdminMenu}
      >
        <RiAdminLine size={20} />
      </button>
      <Transition
        in={isAdminMenu}
        timeout={{
          appear: 0,
          enter: 0,
          exit: 300,
        }}
        appear
        mountOnEnter
        unmountOnExit
      >
        {(state) => (
          <div
            className="flex flex-col-reverse items-end space-y-reverse space-y-2 duration-300"
            style={
              state === "entered"
                ? { transform: "translateY(0)", opacity: 1 }
                : { transform: "translateY(1rem)", opacity: 0 }
            }
          >
            {isAdmin ? (
              <div className="flex items-center">
                <Transition
                  in={isHovering === 1}
                  timeout={{
                    appear: 0,
                    enter: 0,
                    exit: 300,
                  }}
                  appear
                  mountOnEnter
                  unmountOnExit
                >
                  {(state) => (
                    <span
                      className={`${
                        state === "entered" ? "opacity-100" : "opacity-0"
                      } text-xs font-bold uppercase mr-2 px-2 py-1 bg-grey-400 rounded-md shadow-2xl duration-300`}
                    >
                      Estadisticas
                    </span>
                  )}
                </Transition>
                <button
                  className="bg-default-400 p-4 rounded-full shadow-spread hover:bg-default-300 duration-300"
                  onClick={() => router.push("/admin/stats")}
                  onMouseEnter={() => setHovering(1)}
                  onMouseLeave={() => setHovering(false)}
                >
                  <BiStats size={20} />
                </button>
              </div>
            ) : null}
            {isAdmin ? (
              <div className="flex items-center">
                <Transition
                  in={isHovering === 2}
                  timeout={{
                    appear: 0,
                    enter: 0,
                    exit: 300,
                  }}
                  appear
                  mountOnEnter
                  unmountOnExit
                >
                  {(state) => (
                    <span
                      className={`${
                        state === "entered" ? "opacity-100" : "opacity-0"
                      } text-xs font-bold uppercase mr-2 px-2 py-1 bg-grey-400 rounded-md shadow-2xl duration-300`}
                    >
                      Busquedas
                    </span>
                  )}
                </Transition>
                <button
                  className="bg-default-400 p-4 rounded-full shadow-spread hover:bg-default-300 duration-300"
                  onClick={() => router.push("/admin/searchs")}
                  onMouseEnter={() => setHovering(2)}
                  onMouseLeave={() => setHovering(false)}
                >
                  <MdOutlineScreenSearchDesktop size={20} />
                </button>
              </div>
            ) : null}
            {isAdmin ? (
              <div className="flex items-center">
                <Transition
                  in={isHovering === 3}
                  timeout={{
                    appear: 0,
                    enter: 0,
                    exit: 300,
                  }}
                  appear
                  mountOnEnter
                  unmountOnExit
                >
                  {(state) => (
                    <span
                      className={`${
                        state === "entered" ? "opacity-100" : "opacity-0"
                      } text-xs font-bold uppercase mr-2 px-2 py-1 bg-grey-400 rounded-md shadow-2xl duration-300`}
                    >
                      Errores
                    </span>
                  )}
                </Transition>
                <button
                  className="bg-default-400 p-4 rounded-full shadow-spread hover:bg-default-300 duration-300"
                  onClick={() => router.push("/admin/errors")}
                  onMouseEnter={() => setHovering(3)}
                  onMouseLeave={() => setHovering(false)}
                >
                  <MdOutlineWifiTetheringErrorRounded size={20} />
                </button>
              </div>
            ) : null}
            {isAdmin ? (
              <div className="flex items-center">
                <Transition
                  in={isHovering === 4}
                  timeout={{
                    appear: 0,
                    enter: 0,
                    exit: 300,
                  }}
                  appear
                  mountOnEnter
                  unmountOnExit
                >
                  {(state) => (
                    <span
                      className={`${
                        state === "entered" ? "opacity-100" : "opacity-0"
                      } text-xs font-bold uppercase mr-2 px-2 py-1 bg-grey-400 rounded-md shadow-2xl duration-300`}
                    >
                      Usuarios
                    </span>
                  )}
                </Transition>
                <button
                  className="bg-default-400 p-4 rounded-full shadow-spread hover:bg-default-300 duration-300"
                  onClick={() => router.push("/admin/users")}
                  onMouseEnter={() => setHovering(4)}
                  onMouseLeave={() => setHovering(false)}
                >
                  <FiUsers size={20} />
                </button>
              </div>
            ) : null}
            <div className="flex items-center">
              <Transition
                in={isHovering === 5}
                timeout={{
                  appear: 0,
                  enter: 0,
                  exit: 300,
                }}
                appear
                mountOnEnter
                unmountOnExit
              >
                {(state) => (
                  <span
                    className={`${
                      state === "entered" ? "opacity-100" : "opacity-0"
                    } text-xs font-bold uppercase mr-2 px-2 py-1 bg-grey-400 rounded-md shadow-2xl duration-300`}
                  >
                    Subir
                  </span>
                )}
              </Transition>
              <button
                className="bg-default-400 p-4 rounded-full shadow-spread hover:bg-default-300 duration-300"
                onClick={() => router.push("/admin/upload")}
                onMouseEnter={() => setHovering(5)}
                onMouseLeave={() => setHovering(false)}
              >
                <FiUploadCloud size={20} />
              </button>
            </div>
            <div className="flex items-center">
              <Transition
                in={isHovering === 6}
                timeout={{
                  appear: 0,
                  enter: 0,
                  exit: 300,
                }}
                appear
                mountOnEnter
                unmountOnExit
              >
                {(state) => (
                  <span
                    className={`${
                      state === "entered" ? "opacity-100" : "opacity-0"
                    } text-xs font-bold uppercase mr-2 px-2 py-1 bg-grey-400 rounded-md shadow-2xl duration-300`}
                  >
                    Subidas
                  </span>
                )}
              </Transition>
              <button
                className="bg-default-400 p-4 rounded-full shadow-spread hover:bg-default-300 duration-300"
                onClick={() => router.push("/admin/uploads")}
                onMouseEnter={() => setHovering(6)}
                onMouseLeave={() => setHovering(false)}
              >
                <FiCloudLightning size={20} />
              </button>
            </div>
          </div>
        )}
      </Transition>
    </div>
  );
};

export default AdminMenu;
