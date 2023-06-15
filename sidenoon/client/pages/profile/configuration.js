import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateEditing, updateLogging, sendAlert } from "../../store/actions";
import { useRouter } from "next/router";
import Image from "next/image";
import { getProfile } from "../../api/users";
import { BiEditAlt } from "react-icons/bi";
import { BsCameraFill, BsFillPhoneFill } from "react-icons/bs";
import { HiUser } from "react-icons/hi";
import { MdEmail, MdPassword } from "react-icons/md";

const Configuration = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isAppError = state.app.error;
  const isLogged = state.profile.logged;
  const isEditing = state.app.editing.enabled;
  const isVerificating = state.profile.verificating;
  const avatarImageCache = state.profile.avatarImageCache;
  const [isAuthing, setAuthing] = useState(true);
  const [isLoading, setLoading] = useState(true);
  const [uuid, setUUID] = useState();
  const [username, setUsername] = useState();
  const [email, setEmail] = useState();
  const [phone, setPhone] = useState();
  const [avatar, setAvatar] = useState("/");

  useEffect(() => {
    if (!isLogged) {
      router.push("/");
      if (!isAppError) {
        updateLogging(dispatch);
      }
      return;
    }
    setAuthing(false);
    (async () => {
      const authToken = localStorage.getItem("authToken");
      const data = await getProfile(authToken);
      const success = data.success;
      const error = data.error;
      if (success) {
        const user = data.user;
        const { uuid, username, email, phone } = user;
        const avatar = `${process.env.MEDIA_API_URL}/avatars/${uuid}?random=${avatarImageCache}`;
        setUUID(uuid);
        setUsername(username);
        setEmail(email);
        setPhone(phone);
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
  }, []);

  useEffect(() => {
    setAvatar(
      `${process.env.MEDIA_API_URL}/avatars/${uuid}?random=${avatarImageCache}`
    );
  }, [avatarImageCache]);

  useEffect(() => {
    if (!isEditing && !isVerificating) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const data = await getProfile(authToken);
        const success = data.success;
        if (success) {
          const user = data.user;
          const { username, email, phone } = user;
          setUsername(username);
          setEmail(email);
          setPhone(phone);
          setLoading(false);
        }
      })();
    }
  }, [isEditing, isVerificating]);

  useEffect(() => {
    router.prefetch("/");
  }, []);

  const openEdit = (type) => {
    updateEditing(dispatch, type, "USER", uuid, email);
  };

  if (isAuthing) {
    return null;
  }

  return (
    <div className="flex flex-col space-y-10 m-4 xms:m-6 md:m-10 select-none">
      <div className="flex justify-center items-center space-x-2">
        {!isLoading ? (
          <>
            <BiEditAlt size={34} />
            <h1 className="text-2xl font-bold uppercase">Configuracion</h1>
          </>
        ) : (
          <div className="w-[225px] h-[34px] bg-grey-400 rounded-sm animate-pulse" />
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
              Tu foto de perfil es lo que los demas veran de ti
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
              Tu nombre de usuario sirve para identificarte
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
              Tu correo sirve para mantenerte informado sobre las cosas que
              pasan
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
              Tu telefono sirve para verificar acciones en tu cuenta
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
              Tu contraseña sirve para iniciar sesion, nunca la compartas con
              nadie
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
      </div>
    </div>
  );
};

export default Configuration;
