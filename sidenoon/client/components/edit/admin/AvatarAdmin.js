import { useState, useEffect, useRef } from "react";
import { useStore, useDispatch } from "react-redux";
import {
  updateEditing,
  resetAvatarImageCache,
  sendAlert,
} from "../../../store/actions";
import { useRouter } from "next/router";
import Image from "next/image";
import { Formik, Form } from "formik";
import { editUser } from "../../../api/users";
import { BsCamera } from "react-icons/bs";
import { FaSave } from "react-icons/fa";
import { CgSpinner } from "react-icons/cg";

const Avatar = ({ style }) => {
  const state = useStore((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const selfUUID = state.profile.uuid;
  const avatarImageCache = state.profile.avatarImageCache;
  const isRouterReady = router.isReady;
  const { uuid } = router.query;
  const [avatar, setAvatar] = useState("/");
  const [avatarFile, setAvatarFile] = useState();
  const [avatarFileName, setAvatarFileName] = useState();
  const avatarInputRef = useRef();

  useEffect(() => {
    router.prefetch("/admin/users");
  }, []);

  useEffect(() => {
    if (isRouterReady) {
      const self = uuid === selfUUID;
      setAvatar(
        `${process.env.MEDIA_API_URL}/avatars/${uuid}${
          self ? `?random=${avatarImageCache}` : ""
        }`
      );
    }
  }, [isRouterReady]);

  const handleAvatar = async (setSubmitting) => {
    const details = new FormData();
    details.apped("mode", "admin");
    details.append("uuid", uuid);
    details.append("avatar", avatarFile, avatarFileName);
    const authToken = localStorage.getItem("authToken");
    const data = await editUser(details, authToken);
    const success = data.success;
    const error = data.error;
    if (success) {
      resetAvatarImageCache(dispatch);
      updateEditing(dispatch);
      sendAlert(
        dispatch,
        "success",
        "¡La foto de perfil ha sido editada correctamente!",
        3
      );
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "User not found") {
        router.push("/admin/users");
        updateEditing(dispatch);
        sendAlert(dispatch, "error", "¡Este usuario ya no existe!", 5);
        return;
      }
      setSubmitting(false);
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  return (
    <div
      className="flex flex-col absolute m-2 bg-default-500 bg-opacity-25 shadow-glassmorphism rounded-lg backdrop-blur-md border border-solid border-white border-opacity-20 text-xs smx:text-sm xm:text-base duration-300 select-none"
      style={style}
    >
      <Formik
        initialValues={{}}
        onSubmit={(_, { setSubmitting }) => {
          handleAvatar(setSubmitting);
        }}
      >
        {({ isSubmitting }) => (
          <Form className="flex flex-col space-y-6 px-6 py-8 xm:p-8">
            <div className="flex justify-center items-center space-x-2">
              <BsCamera size={30} />
              <h3 className="text-2xl font-bold uppercase">Foto</h3>
            </div>
            <div className="flex flex-col space-y-4">
              <div className="flex flex-col items-center space-y-2">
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
                <div className="flex flex-col space-y-1">
                  <button
                    className="button"
                    type="button"
                    onClick={() => avatarInputRef.current.click()}
                  >
                    <BsCamera size={20} />
                    <span className="text-sm font-bold uppercase">
                      Selecciona la foto de perfil
                    </span>
                    <input
                      className="hidden"
                      type="file"
                      name="avatar"
                      onChange={() => {
                        const avatarFile = avatarInputRef.current.files[0];
                        if (avatarFile) {
                          const avatarType = avatarFile.type;
                          if (
                            avatarType !== "image/jpeg" &&
                            avatarType !== "image/jpg" &&
                            avatarType !== "image/png" &&
                            avatarType !== "image/gif"
                          ) {
                            avatarInputRef.current.value =
                              avatarInputRef.current.defaultValue;
                            sendAlert(
                              dispatch,
                              "error",
                              "¡Este tipo de archivo no esta permitido!",
                              3
                            );
                            return;
                          }
                          const avatarSize = avatarFile.size / 1024 / 1024;
                          if (avatarSize > 10) {
                            avatarInputRef.current.value =
                              avatarInputRef.current.defaultValue;
                            sendAlert(
                              dispatch,
                              "error",
                              "¡Este archivo es demasiado grande!",
                              3
                            );
                            return;
                          }
                          setAvatar(URL.createObjectURL(avatarFile));
                        } else {
                          setAvatar(avatar);
                        }
                        setAvatarFile(avatarFile);
                        setAvatarFileName(avatarFile?.name);
                      }}
                      ref={avatarInputRef}
                    />
                  </button>
                  <span className="text-sm font-bold text-center line-clamp-1 break-all">
                    {avatarFileName
                      ? avatarFileName
                      : "Ningun archivo seleccionado"}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col ms:flex-row justify-center space-y-4 ms:space-x-4 ms:space-y-0">
              <button className="button" type="submit" disabled={isSubmitting}>
                {!isSubmitting ? (
                  <FaSave size={20} />
                ) : (
                  <CgSpinner className="animate-spin" size={20} />
                )}
                <span className="text-sm font-bold uppercase">Guardar</span>
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default Avatar;
