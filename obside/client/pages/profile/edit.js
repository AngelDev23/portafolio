import { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { sendAlert } from "../../store/actions";
import Image from "next/image";
import { useRouter } from "next/router";
import { Formik, Form, Field, getIn } from "formik";
import * as yup from "yup";
import { getUser, getUserAvatar, editUser } from "../../api/users";
import { sleep } from "../../utils/utils";
import { AiOutlineUser } from "react-icons/ai";
import { BsCamera } from "react-icons/bs";
import { FaUserEdit } from "react-icons/fa";
import { MdEmail, MdPassword } from "react-icons/md";
import { FiEdit3 } from "react-icons/fi";
import { CgSpinner } from "react-icons/cg";

const Edit = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isLogged = state.profile.logged;
  const [isLoading, setLoading] = useState(true);
  const [user, setUser] = useState();
  const [avatar, setAvatar] = useState("/");
  const formRef = useRef();
  const [avatarFile, setAvatarFile] = useState();
  const [avatarFileName, setAvatarFileName] = useState();
  const avatarInputRef = useRef();

  useEffect(() => {
    if (!isLogged) {
      router.push("/join");
    }
  }, []);

  useEffect(() => {
    if (isLogged) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const data = await getUser(authToken);
        const success = data.success;
        const error = data.error;
        if (success) {
          const user = data.user;
          const avatar = await getUserAvatar(user.uuid);
          setUser(user);
          setAvatar(avatar);
          setLoading(false);
        }
        if (error) {
          sendAlert(
            dispatch,
            "ERROR",
            "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
            5
          );
        }
      })();
    }
  }, []);

  const handleEdit = async (details, status, setStatus, setSubmitting) => {
    const authToken = localStorage.getItem("authToken");
    const formData = new FormData();
    formData.append("uuid", user.uuid);
    if (avatarFile) {
      formData.append("avatar", avatarFile, avatarFileName);
    }
    if (details.username) {
      formData.append("username", details.username);
    }
    if (!user.isTemp) {
      if (details.email) {
        formData.append("email", details.email);
      }
      if (details.password) {
        formData.append("password", details.password);
      }
    }
    const data = await editUser(authToken, formData);
    const success = data.success;
    const error = data.error;
    if (success) {
      setStatus({});
      router.push("/profile");
      sendAlert(
        dispatch,
        "SUCCESS",
        "¡Has editado tu perfil correctamente!",
        5
      );
    }
    if (error) {
      const errorMessage = data.message;
      setSubmitting(false);
      if (errorMessage === "Repeated username") {
        setStatus({
          ...status,
          username: "Repeated username",
        });
        sendAlert(
          dispatch,
          "ERROR",
          "¡Este nombre de usuario ya esta siendo usado!",
          5
        );
        return;
      }
      if (errorMessage === "Repeated email") {
        setStatus({
          ...status,
          email: "Repeated email",
        });
        sendAlert(dispatch, "ERROR", "¡Este correo ya esta siendo usado!", 5);
        return;
      }
      if (errorMessage === "Repeated information") {
        setStatus({
          ...status,
          username: "Repeated username",
          email: "Repeated email",
        });
        sendAlert(
          dispatch,
          "ERROR",
          "¡Este nombre de usario y correo ya esta siendo usado!",
          5
        );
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

  if (!isLogged || isLoading) {
    return null;
  }

  return (
    <div className="flex flex-col grow justify-center items-center">
      <Formik
        initialValues={{
          avatar: "",
          username: user.username,
          ...(!user.isTemp && { email: user.email, password: "" }),
        }}
        validationSchema={yup.object().shape({
          avatar: yup.string().typeError("¡Tu foto es invalida!"),
          username: yup
            .string()
            .typeError("¡Tu nombre de usuario es invalido!")
            .required("¡Debes introducir tu nombre de usuario!")
            .test(
              "no-spaces",
              "¡Debes introducir tu nombre de usuario!",
              (value) => value && !value.includes(" ")
            )
            .min(4, "¡Tu nombre de usuario debe contener 4 caracteres o mas!")
            .max(
              16,
              "¡Tu nombre de usuario debe contener 16 caracteres o menos!"
            ),
          ...(!user.isTemp && {
            email: yup
              .string()
              .typeError("¡Tu correo es invalido!")
              .email("¡Tu correo es invalido!"),
            password: yup
              .string()
              .typeError("¡Tu contraseña es invalida!")
              .required("¡Debes introducir tu contraseña!")
              .test(
                "no-spaces",
                "¡Debes introducir tu contraseña!",
                (value) => value && value.replaceAll(" ", "")
              )
              .min(6, "¡Tu contraseña debe contener 6 caracteres o mas!"),
          }),
        })}
        onSubmit={(values, { status, setStatus, setSubmitting }) => {
          handleEdit(values, status, setStatus, setSubmitting);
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
          <Form className="flex flex-col space-y-4 p-6 rounded-md bg-white shadow-card-1 select-none">
            <div className="flex justify-center items-center space-x-3">
              <AiOutlineUser size={30} />
              <h1 className="text-2xl font-bold uppercase">Editar perfil</h1>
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
                      Selecciona tu foto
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
              <label className="text-sm font-bold" htmlFor="username">
                Escribe tu usuario
              </label>
              <div className="flex p-2 space-x-2 rounded-md shadow-card-2">
                <FaUserEdit
                  className={`${
                    touched.username
                      ? errors.username || (status && status.username)
                        ? "text-red-500"
                        : "text-green-500"
                      : ""
                  } duration-300`}
                  size={24}
                />
                <Field
                  className="w-[150px] xm:w-[220px] msx:w-[250px] tm:w-[280px] sm:w-[340px] bg-transparent outline-none"
                  name="username"
                  type="username"
                  onChange={(event) => {
                    handleChange(event);
                    if (status?.username) {
                      const statusCopy = { ...status };
                      delete statusCopy.username;
                      setStatus(statusCopy);
                    }
                  }}
                  onBlur={(event) => {
                    handleBlur(event);
                    handleErrorAlerts("username");
                  }}
                />
              </div>
            </div>
            {!user.isTemp ? (
              <>
                <div className="flex flex-col space-y-1">
                  <label className="text-sm font-bold" htmlFor="email">
                    Escribe tu correo
                  </label>
                  <div className="flex p-2 space-x-2 rounded-md shadow-card-2">
                    <MdEmail
                      className={`${
                        touched.email
                          ? errors.email || (status && status.email)
                            ? "text-red-500"
                            : "text-green-500"
                          : ""
                      } duration-300`}
                      size={24}
                    />
                    <Field
                      className="w-[150px] xm:w-[220px] msx:w-[250px] tm:w-[280px] sm:w-[340px] bg-transparent outline-none"
                      name="email"
                      type="email"
                      onChange={(event) => {
                        handleChange(event);
                        if (status?.email) {
                          const statusCopy = { ...status };
                          delete statusCopy.email;
                          setStatus(statusCopy);
                        }
                      }}
                      onBlur={(event) => {
                        handleBlur(event);
                        handleErrorAlerts("email");
                      }}
                    />
                  </div>
                </div>
                <div className="flex flex-col space-y-1">
                  <label className="text-sm font-bold" htmlFor="password">
                    Escribe tu contraseña
                  </label>
                  <div className="flex p-2 space-x-2 rounded-md shadow-card-2">
                    <MdPassword
                      className={`${
                        touched.password
                          ? errors.password || (status && status.password)
                            ? "text-red-500"
                            : "text-green-500"
                          : ""
                      } duration-300`}
                      size={24}
                    />
                    <Field
                      className="w-[150px] xm:w-[220px] msx:w-[250px] tm:w-[280px] sm:w-[340px] bg-transparent outline-none"
                      name="password"
                      type="passwordEdit"
                      onChange={(event) => {
                        handleChange(event);
                        if (status?.password) {
                          const statusCopy = { ...status };
                          delete statusCopy.password;
                          setStatus(statusCopy);
                        }
                      }}
                      onBlur={(event) => {
                        handleBlur(event);
                        handleErrorAlerts("password");
                      }}
                    />
                  </div>
                </div>
              </>
            ) : null}
            <div className="flex flex-col">
              <button className="button" type="submit" disabled={isSubmitting}>
                {!isSubmitting ? (
                  <FiEdit3 size={22} />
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

export default Edit;
