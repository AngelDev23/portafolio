import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { sendAlert } from "../../../store/actions";
import Image from "next/image";
import { useRouter } from "next/router";
import { Formik, Form, Field, getIn } from "formik";
import * as yup from "yup";
import Error404 from "../../404.js";
import { getRoom, getRoomAvatar, editRoom } from "../../../api/rooms";
import { checkAccess } from "../../../api/auth";
import { sleep } from "../../../utils/utils";
import { BsFillDoorOpenFill, BsCamera } from "react-icons/bs";
import { BiRename } from "react-icons/bi";
import { IoDocumentTextOutline } from "react-icons/io5";
import { CgSpinner } from "react-icons/cg";

const EditRoom = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isRouterReady = router.isReady;
  const path = router.asPath;
  const { room: roomUUID } = router.query;
  const [isLoading, setLoading] = useState(true);
  const [canAccess, setCanAccess] = useState(false);
  const [room, setRoom] = useState();
  const [avatar, setAvatar] = useState("/");
  const formRef = useRef();
  const [avatarFile, setAvatarFile] = useState();
  const [avatarFileName, setAvatarFileName] = useState();
  const avatarInputRef = useRef();
  const descriptionInputRef = useRef();

  useEffect(() => {
    if (isRouterReady) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const canAccess = await checkAccess(authToken, path);
        setCanAccess(canAccess);
      })();
    }
  }, [isRouterReady]);

  useEffect(() => {
    if (canAccess) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const data = await getRoom(authToken, roomUUID);
        const success = data.success;
        if (success) {
          const room = data.room;
          const avatar = await getRoomAvatar(roomUUID);
          setRoom(room);
          setAvatar(avatar);
        }
        setLoading(false);
        const descriptionInput = descriptionInputRef.current;
        descriptionInput.style.height = "auto";
        descriptionInput.style.height = `${descriptionInput.scrollHeight}px`;
      })();
    }
  }, [canAccess]);

  const handleEditRoom = async (details, status, setStatus, setSubmitting) => {
    const authToken = localStorage.getItem("authToken");
    const formData = new FormData();
    formData.append("uuid", room.uuid);
    if (avatarFile) {
      formData.append("avatar", avatarFile, avatarFileName);
    }
    formData.append("name", details.name);
    formData.append("description", details.description);
    const data = await editRoom(authToken, formData);
    const success = data.success;
    const error = data.error;
    if (success) {
      setStatus({});
      router.push("/chat");
      sendAlert(
        dispatch,
        "SUCCESS",
        "¡La sala ha sido editada correctamente!",
        5
      );
    }
    if (error) {
      const errorMessage = data.message;
      setSubmitting(false);
      if (errorMessage === "Repeated name") {
        setStatus({
          ...status,
          name: "Repeated name",
        });
        sendAlert(dispatch, "ERROR", "¡Este nombre ya esta siendo usado!", 5);
        return;
      }
      sendAlert(
        dispatch,
        "ERROR",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  const handleErrorAlerts = async (field) => {
    await sleep(1);
    const touch = getIn(formRef.current.touched, field);
    const error = getIn(formRef.current.errors, field);
    if (touch && error) {
      sendAlert(dispatch, "ERROR", error, 3);
    }
  };

  if (isLoading) {
    return null;
  }

  if (!canAccess || !room) {
    return <Error404 />;
  }

  return (
    <div className="flex flex-col grow justify-center items-center">
      <Formik
        initialValues={{
          avatar: "",
          name: room.name,
          description: room.description,
        }}
        validationSchema={yup.object().shape({
          avatar: yup.string().typeError("¡La foto de la sala es invalida!"),
          name: yup
            .string()
            .typeError("¡El nombre es invalido!")
            .required("¡Debes introducir el nombre!")
            .min(3, "¡El nombre debe contener 3 caracteres o mas!")
            .max(20, "¡El nombre debe contener 20 caracteres o menos!"),
          description: yup
            .string()
            .typeError("¡La descripcion es invalida!")
            .required("¡Debes introducir la descripcion!")
            .max(100, "¡La descripcion debe contener 100 caracteres o menos!"),
        })}
        onSubmit={(values, { status, setStatus, setSubmitting }) => {
          handleEditRoom(values, status, setStatus, setSubmitting);
        }}
        innerRef={formRef}
        enableReinitialize
      >
        {({
          handleChange,
          handleBlur,
          setFieldValue,
          setStatus,
          status,
          touched,
          errors,
          isSubmitting,
        }) => (
          <Form className="flex flex-col space-y-6 px-14 py-6 rounded-md bg-white shadow-card-1 select-none">
            <div className="flex justify-center items-center space-x-3">
              <BsFillDoorOpenFill size={30} />
              <h1 className="text-2xl font-bold uppercase">Editar sala</h1>
            </div>
            <div className="flex flex-col space-y-4">
              <div className="flex flex-col items-center space-y-4">
                <div className="relative shrink-0 w-[100px] h-[100px] bg-gray-300 rounded-full shadow-image-1">
                  {avatar !== "/" ? (
                    <Image
                      className="rounded-full"
                      src={avatar}
                      alt=""
                      layout="fill"
                      objectFit="cover"
                    />
                  ) : null}
                </div>
                <div className="flex flex-col space-y-1">
                  <button
                    className="button"
                    type="button"
                    onClick={() => avatarInputRef.current.click()}
                  >
                    <BsCamera className="shrink-0" size={20} />
                    <span className="text-sm font-bold uppercase">
                      Selecciona la foto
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
                            avatarType !== "image/webp" &&
                            avatarType !== "image/gif"
                          ) {
                            avatarInputRef.current.value =
                              avatarInputRef.current.defaultValue;
                            sendAlert(
                              dispatch,
                              "ERROR",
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
                              "ERROR",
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
                        setFieldValue(
                          "avatar",
                          avatarFile ? avatarFile.name : ""
                        );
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
            <div className="flex flex-col space-y-1">
              <label className="text-sm font-bold" htmlFor="name">
                Escribe el nombre
              </label>
              <div className="flex p-2 space-x-2 rounded-md shadow-card-2">
                <BiRename
                  className={`${
                    touched.name
                      ? errors.name || (status && status.name)
                        ? "text-red-500"
                        : "text-green-500"
                      : ""
                  } duration-300`}
                  size={24}
                />
                <Field
                  className="w-[150px] xm:w-full bg-transparent outline-none"
                  name="name"
                  type="name"
                  onChange={(event) => {
                    handleChange(event);
                    if (status?.name) {
                      const statusCopy = { ...status };
                      delete statusCopy.name;
                      setStatus(statusCopy);
                    }
                  }}
                  onBlur={(event) => {
                    handleBlur(event);
                    handleErrorAlerts("name");
                  }}
                />
              </div>
            </div>
            <div className="flex flex-col space-y-1">
              <label className="text-sm font-bold" htmlFor="description">
                Escribe la descripcion
              </label>
              <div className="flex items-center space-x-2 p-2 rounded-md shadow-card-2">
                <IoDocumentTextOutline
                  className={`${
                    touched.description
                      ? errors.description || (status && status.description)
                        ? "text-red-500"
                        : "text-green-500"
                      : ""
                  } duration-300`}
                  size={24}
                />
                <Field
                  className="w-[150px] xm:w-full bg-transparent outline-none resize-none"
                  name="description"
                  type="description"
                  as="textarea"
                  maxlength="100"
                  rows={3}
                  onChange={(event) => {
                    handleChange(event);
                    if (status?.description) {
                      const statusCopy = { ...status };
                      delete statusCopy.description;
                      setStatus(statusCopy);
                    }
                    const descriptionInput = event.target;
                    descriptionInput.style.height = "auto";
                    descriptionInput.style.height = `${descriptionInput.scrollHeight}px`;
                  }}
                  onBlur={(event) => {
                    handleBlur(event);
                    handleErrorAlerts("description");
                  }}
                  innerRef={descriptionInputRef}
                />
              </div>
            </div>
            <div className="flex flex-col">
              <button className="button" type="submit" disabled={isSubmitting}>
                {!isSubmitting ? (
                  <BsFillDoorOpenFill size={22} />
                ) : (
                  <CgSpinner className="animate-spin" size={22} />
                )}
                <span className="font-bold text-sm uppercase">Editar</span>
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default EditRoom;
