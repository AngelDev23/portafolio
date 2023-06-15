import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateEditing, sendAlert } from "../../../../store/actions";
import { useRouter } from "next/router";
import Image from "next/image";
import Error404 from "../../../../pages/404";
import { checkAccess } from "../../../../api/auth";
import { checkUser, getUser } from "../../../../api/users";
import { BiEditAlt } from "react-icons/bi";
import { BsCameraFill, BsFillPhoneFill, BsStars } from "react-icons/bs";
import { HiUser } from "react-icons/hi";
import { MdEmail, MdPassword } from "react-icons/md";

const Edit = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const routerReady = router.isReady;
  const path = router.pathname;
  const isEditing = state.app.editing.enabled;
  const selfUUID = state.profile.uuid;
  const avatarImageCache = state.profile.avatarImageCache;
  const { uuid } = router.query;
  const [isAuthing, setAuthing] = useState(true);
  const [isAuthorized, setAuthorized] = useState(false);
  const [userExists, setUserExists] = useState(false);
  const [isLoading, setLoading] = useState(true);
  const [username, setUsername] = useState();
  const [email, setEmail] = useState();
  const [phone, setPhone] = useState();
  const [roles, setRoles] = useState([]);
  const [avatar, setAvatar] = useState("/");

  useEffect(() => {
    if (routerReady) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const canAccess = await checkAccess(path, authToken);
        setAuthorized(canAccess);
        const userExists = await checkUser(uuid, authToken);
        setUserExists(userExists);
        setAuthing(false);
      })();
    }
  }, [routerReady]);

  useEffect(() => {
    if (routerReady && isAuthorized && userExists) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const data = await getUser(uuid, authToken);
        const success = data.success;
        const error = data.error;
        if (success) {
          const user = data.user;
          const { username, email, phone, roles } = user;
          const self = uuid === selfUUID;
          const avatar = `${process.env.MEDIA_API_URL}/avatars/${uuid}${
            self ? `?random=${avatarImageCache}` : ""
          }`;
          setUsername(username);
          setEmail(email);
          setPhone(phone);
          setRoles(roles);
          setAvatar(avatar);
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
  }, [routerReady, isAuthorized, userExists]);

  useEffect(() => {
    const self = uuid === selfUUID;
    if (self) {
      setAvatar(
        `${process.env.MEDIA_API_URL}/avatars/${uuid}?random=${avatarImageCache}`
      );
    }
  }, [avatarImageCache]);

  useEffect(() => {
    if (!isEditing) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const data = await getUser(uuid, authToken);
        const success = data.success;
        if (success) {
          const user = data.user;
          const { username, email, phone, roles } = user;
          setUsername(username);
          setEmail(email);
          setPhone(phone);
          setRoles(roles);
          setLoading(false);
        }
      })();
    }
  }, [isEditing]);

  const openEdit = (type) => {
    updateEditing(dispatch, type, "ADMIN");
  };

  if (isAuthing) {
    return null;
  }

  if (!isAuthorized || !userExists) {
    return <Error404 />;
  }

  return (
    <div className="flex flex-col space-y-10 m-4 xms:m-6 md:m-10 select-none">
      <div className="flex justify-center items-center space-x-2">
        {!isLoading ? (
          <>
            <BiEditAlt size={34} />
            <h1 className="text-2xl font-bold uppercase line-clamp-1 break-all">
              Editando a{" "}
              <span className="normal-case">&apos;{username}&apos;</span>
            </h1>
          </>
        ) : (
          <div className="w-[220px] smx:w-[225px] h-[34px] bg-grey-400 rounded-sm animate-pulse" />
        )}
      </div>
      <div className="flex flex-col space-y-8">
        <div className="flex flex-col items-center p-4 rounded-md shadow-card-2">
          <div className="flex items-center space-x-2">
            {!isLoading ? (
              <>
                <BsCameraFill size={24} />
                <h3 className="text-lg font-bold">Foto</h3>
              </>
            ) : (
              <div className="w-[70px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
            )}
          </div>
          {!isLoading ? (
            <p className="text-sm font-semibold text-center mt-1">
              La foto de perfil es lo que los demas veran de este usuario
            </p>
          ) : (
            <div className="w-[180px] h-[20px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
          )}
          <div className="flex flex-col items-center space-y-2 mt-2">
            {!isLoading ? (
              <div className="relative shrink-0 w-[100px] h-[100px] bg-grey-500 rounded-full">
                <Image
                  className="rounded-full"
                  src={avatar}
                  alt=""
                  layout="fill"
                  objectFit="cover"
                  priority
                />
              </div>
            ) : (
              <div className="w-[100px] h-[100px] bg-grey-400 rounded-full animate-pulse" />
            )}
            {!isLoading ? (
              <button
                className="button text-sm font-bold uppercase"
                onClick={() => openEdit("AVATAR")}
              >
                Cambiar
              </button>
            ) : (
              <div className="w-[93px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
            )}
          </div>
        </div>
        <div className="flex flex-col items-center p-4 rounded-md shadow-card-2">
          <div className="flex items-center space-x-[0.3rem]">
            {!isLoading ? (
              <>
                <HiUser size={24} />
                <h3 className="text-lg font-bold">Usuario</h3>
              </>
            ) : (
              <div className="w-[91px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
            )}
          </div>
          {!isLoading ? (
            <p className="text-sm font-semibold text-center mt-1">
              El nombre de usuario sirve para identificar a este usuario
            </p>
          ) : (
            <div className="w-[180px] h-[20px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
          )}
          <div className="flex flex-col items-center space-y-2 mt-2">
            {!isLoading ? (
              <span className="line-clamp-1 break-all">{username}</span>
            ) : (
              <div className="w-[98px] h-[24px] bg-grey-400 rounded-sm animate-pulse" />
            )}
            {!isLoading ? (
              <button
                className="button text-sm font-bold uppercase"
                onClick={() => openEdit("USERNAME")}
              >
                Cambiar
              </button>
            ) : (
              <div className="w-[93px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
            )}
          </div>
        </div>
        <div className="flex flex-col items-center p-4 rounded-md shadow-card-2">
          <div className="flex items-center space-x-2">
            {!isLoading ? (
              <>
                <MdEmail size={24} />
                <h3 className="text-lg font-bold">Correo</h3>
              </>
            ) : (
              <div className="w-[88px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
            )}
          </div>
          {!isLoading ? (
            <p className="text-sm font-semibold text-center mt-1">
              El correo sirve para mantener al usuario informado sobre las cosas
              que pasan
            </p>
          ) : (
            <div className="w-[180px] h-[20px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
          )}
          <div className="flex flex-col items-center space-y-2 mt-2">
            {!isLoading ? (
              <span className="line-clamp-1 break-all">{email}</span>
            ) : (
              <div className="w-[180px] h-[24px] bg-grey-400 rounded-sm animate-pulse" />
            )}
            {!isLoading ? (
              <button
                className="button text-sm font-bold uppercase"
                onClick={() => openEdit("EMAIL")}
              >
                Cambiar
              </button>
            ) : (
              <div className="w-[93px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
            )}
          </div>
        </div>
        <div className="flex flex-col items-center p-4 rounded-md shadow-card-2">
          <div className="flex items-center space-x-2">
            {!isLoading ? (
              <>
                <BsFillPhoneFill size={24} />
                <h3 className="text-lg font-bold">Telefono</h3>
              </>
            ) : (
              <div className="w-[104px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
            )}
          </div>
          {!isLoading ? (
            <p className="text-sm font-semibold text-center mt-1">
              El telefono sirve para verificar acciones en la cuenta del usuario
            </p>
          ) : (
            <div className="w-[180px] h-[20px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
          )}
          <div className="flex flex-col items-center space-y-2 mt-2">
            {!isLoading ? (
              <span className="line-clamp-1 break-all">
                {phone ? phone : "No hay telefono"}
              </span>
            ) : (
              <div className="w-[115px] h-[24px] bg-grey-400 rounded-sm animate-pulse" />
            )}
            {!isLoading ? (
              <button
                className="button text-sm font-bold uppercase"
                onClick={() => openEdit("PHONE")}
              >
                Cambiar
              </button>
            ) : (
              <div className="w-[93px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
            )}
          </div>
        </div>
        <div className="flex flex-col items-center p-4 rounded-md shadow-card-2">
          <div className="flex items-center space-x-2">
            {!isLoading ? (
              <>
                <MdPassword size={24} />
                <h3 className="text-lg font-bold">Contraseña</h3>
              </>
            ) : (
              <div className="w-[125px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
            )}
          </div>
          {!isLoading ? (
            <p className="text-sm font-semibold text-center mt-1">
              La contraseña sirve para que el usuario inicie sesion
            </p>
          ) : (
            <div className="w-[180px] h-[20px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
          )}
          <div className="flex flex-col items-center space-y-2 mt-2">
            {!isLoading ? (
              <span className="line-clamp-1 break-all">
                • • • • • • • • • • • •
              </span>
            ) : (
              <div className="w-[140px] h-[24px] bg-grey-400 rounded-sm animate-pulse" />
            )}
            {!isLoading ? (
              <button
                className="button text-sm font-bold uppercase"
                onClick={() => openEdit("PASSWORD")}
              >
                Cambiar
              </button>
            ) : (
              <div className="w-[93px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
            )}
          </div>
        </div>
        <div className="flex flex-col items-center p-4 rounded-md shadow-card-2">
          <div className="flex items-center space-x-2">
            {!isLoading ? (
              <>
                <BsStars size={24} />
                <h3 className="text-lg font-bold">Roles</h3>
              </>
            ) : (
              <div className="w-[125px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
            )}
          </div>
          {!isLoading ? (
            <p className="text-sm font-semibold text-center mt-1">
              Los roles determinan que acciones puede ejecutar un usuario
            </p>
          ) : (
            <div className="w-[180px] h-[20px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
          )}
          <div
            className={`flex flex-col items-center ${
              !isLoading ? "space-y-4" : "space-y-2"
            } mt-2`}
          >
            <div className="flex flex-col tm:flex-row items-center space-y-2 tm:space-x-2 tm:space-y-0">
              {!isLoading ? (
                roles.map((role) => (
                  <span
                    className={`text-sm font-bold uppercase px-2 py-1 rounded-md ${
                      role === "USER"
                        ? "bg-green-400-accent"
                        : role === "STAFF"
                        ? "bg-blue-500"
                        : role === "ADMIN"
                        ? "bg-red-600"
                        : ""
                    }`}
                    key={role}
                  >
                    {role.replace("USER", "USUARIO")}
                  </span>
                ))
              ) : (
                <>
                  <div className="w-[75px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
                  <div className="w-[75px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
                  <div className="w-[75px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
                </>
              )}
            </div>
            {!isLoading ? (
              <button
                className="button text-sm font-bold uppercase"
                onClick={() => openEdit("ROLES")}
              >
                Cambiar
              </button>
            ) : (
              <div className="w-[93px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Edit;
