import { useRef } from "react";
import { useDispatch } from "react-redux";
import {
  updateLogged,
  updateRegistering,
  updateLogging,
  updateVerificating,
  updateRecoveringPassword,
  sendAlert,
} from "../../store/actions";
import { useRouter } from "next/router";
import { Formik, Form, Field, getIn } from "formik";
import * as yup from "yup";
import { login } from "../../api/auth";
import { sleep } from "../../utils/utils";
import { AiOutlineUser, AiOutlineUserAdd } from "react-icons/ai";
import { HiUser } from "react-icons/hi";
import { MdPassword } from "react-icons/md";
import { CgSpinner } from "react-icons/cg";

const Login = ({ style }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const formRef = useRef();

  const handleLogin = async (userDetails, status, setStatus, setSubmitting) => {
    const data = await login(userDetails);
    const success = data.success;
    const error = data.error;
    if (success) {
      setStatus({});
      const authToken = data.authToken;
      localStorage.setItem("authToken", authToken);
      updateLogged(dispatch);
      updateLogging(dispatch);
      sendAlert(dispatch, "success", "¡Te has logeado correctamente!", 3);
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "User not found") {
        setStatus({
          ...status,
          usernameOrEmail: "User not found",
          password: "User not found",
        });
        setSubmitting(false);
        sendAlert(
          dispatch,
          "error",
          "¡Este nombre de usuario o correo no existen!",
          5
        );
        return;
      }
      if (errorMessage === "Invalid password") {
        setStatus({
          ...status,
          password: "Incorrect password",
        });
        setSubmitting(false);
        sendAlert(dispatch, "error", "¡Esta contraseña es incorrecta!", 5);
        return;
      }
      if (errorMessage === "User is verificating") {
        const email = data.email;
        updateLogging(dispatch);
        updateVerificating(dispatch, "register", email);
        sendAlert(
          dispatch,
          "warning",
          "¡Debes terminar de verificar tu correo!",
          5
        );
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

  const handleErrorAlerts = async (field) => {
    await sleep(1);
    const touch = getIn(formRef.current.touched, field);
    const error = getIn(formRef.current.errors, field);
    if (touch && error) {
      sendAlert(dispatch, "error", error, 3);
    }
  };

  const openRegister = () => {
    updateLogging(dispatch);
    updateRegistering(dispatch);
  };

  const openRecoverPassword = () => {
    updateLogging(dispatch);
    updateRecoveringPassword(dispatch);
  };

  return (
    <div
      className="flex flex-col absolute m-2 bg-default-500 bg-opacity-25 shadow-glassmorphism rounded-lg backdrop-blur-md border border-solid border-white border-opacity-20 text-xs smx:text-sm xm:text-base duration-300 select-none"
      style={style}
    >
      <Formik
        initialValues={{ usernameOrEmail: "", password: "" }}
        validationSchema={yup.object().shape({
          usernameOrEmail: yup
            .string()
            .typeError("¡Tu nombre de usuario o correo es invalido!")
            .test(
              "no-spaces",
              "¡Tu nombre de usuario o correo es invalido!",
              (value) => value && !value.includes(" ")
            )
            .required("¡Debes introducir tu nombre de usuario o correo!"),
          password: yup
            .string()
            .typeError("¡Tu contraseña es invalida!")
            .test(
              "no-spaces",
              "¡Tu contraseña es invalida!",
              (value) => value && value.replaceAll(" ", "")
            )
            .required("¡Debes introducir tu contraseña!"),
        })}
        onSubmit={(values, { status, setStatus, setSubmitting }) => {
          handleLogin(values, status, setStatus, setSubmitting);
        }}
        innerRef={formRef}
      >
        {({ handleBlur, status, touched, errors, isSubmitting }) => (
          <Form className="flex flex-col space-y-6 px-6 py-8 xm:p-8">
            <div className="flex justify-center items-center space-x-2">
              <AiOutlineUser size={30} />
              <h3 className="text-2xl font-bold uppercase">Logeate</h3>
            </div>
            <div className="flex flex-col space-y-4">
              <div className="flex flex-col space-y-1">
                <label className="font-semibold" htmlFor="username">
                  Usuario
                </label>
                <div className="flex items-center space-x-2 px-2 py-1 bg-white rounded-md">
                  <HiUser
                    className={`${
                      touched.usernameOrEmail
                        ? errors.usernameOrEmail ||
                          (status && status.usernameOrEmail)
                          ? "text-red-600"
                          : "text-green-700-accent"
                        : ""
                    } duration-300`}
                    size={22}
                  />
                  <Field
                    className="w-full outline-none rounded-none bg-transparent"
                    type="username"
                    name="usernameOrEmail"
                    onBlur={(event) => {
                      handleBlur(event);
                      handleErrorAlerts("usernameOrEmail");
                    }}
                  />
                </div>
              </div>
              <div className="flex flex-col space-y-1">
                <label className="font-semibold" htmlFor="password">
                  Contraseña
                </label>
                <div className="flex items-center space-x-2 px-2 py-1 bg-white rounded-md">
                  <MdPassword
                    className={`${
                      touched.password
                        ? errors.password || (status && status.password)
                          ? "text-red-600"
                          : "text-green-700-accent"
                        : ""
                    } duration-300`}
                    size={22}
                  />
                  <Field
                    className="w-full outline-none rounded-none bg-transparent"
                    type="password"
                    name="password"
                    onBlur={(event) => {
                      handleBlur(event);
                      handleErrorAlerts("password");
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="flex flex-col ms:flex-row justify-center space-y-4 ms:space-x-4 ms:space-y-0">
              <button className="button" type="button" onClick={openRegister}>
                <AiOutlineUserAdd size={20} />
                <span className="text-sm font-bold uppercase">Registrate</span>
              </button>
              <button className="button" type="submit" disabled={isSubmitting}>
                {!isSubmitting ? (
                  <AiOutlineUser size={20} />
                ) : (
                  <CgSpinner className="animate-spin" size={20} />
                )}
                <span className="text-sm font-bold uppercase">Logeate</span>
              </button>
            </div>
            <div className="flex flex-col items-center">
              <span
                className="text-center font-semibold cursor-pointer"
                onClick={openRecoverPassword}
              >
                Olvide mi contraseña
              </span>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default Login;
