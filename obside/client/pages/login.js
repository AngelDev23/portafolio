import { useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateLogged, updateVerificating, sendAlert } from "../store/actions";
import Link from "next/link";
import { useRouter } from "next/router";
import { Formik, Form, Field, getIn } from "formik";
import * as yup from "yup";
import { login } from "../api/auth";
import { sleep } from "../utils/utils";
import { FaUserCheck, FaUserEdit, FaUserPlus } from "react-icons/fa";
import { MdPassword } from "react-icons/md";
import { CgSpinner } from "react-icons/cg";

const Login = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isLogged = state.profile.logged;
  const formRef = useRef();

  useEffect(() => {
    if (isLogged) {
      router.push("/chat");
    }
  }, []);

  const handleLogin = async (details, status, setStatus, setSubmitting) => {
    const data = await login(details);
    const success = data.success;
    const error = data.error;
    if (success) {
      setStatus({});
      const authToken = data.authToken;
      localStorage.setItem("authToken", authToken);
      updateLogged(dispatch);
      router.push("/chat");
      sendAlert(dispatch, "SUCCESS", "¡Te has logeado correctamente!", 3);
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
          "ERROR",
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
        sendAlert(dispatch, "ERROR", "¡Esta contraseña es incorrecta!", 5);
        return;
      }
      if (errorMessage === "User is verificating") {
        const email = data.email;
        updateVerificating(dispatch, true, "REGISTER", email);
        router.push("/verification");
        sendAlert(
          dispatch,
          "WARNING",
          "¡Debes terminar de verificar tu correo!",
          5
        );
        return;
      }
      setSubmitting(false);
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

  if (isLogged) {
    return null;
  }

  return (
    <div className="flex flex-col grow justify-center items-center">
      <Formik
        initialValues={{
          usernameOrEmail: "",
          password: "",
        }}
        validationSchema={yup.object().shape({
          usernameOrEmail: yup
            .string()
            .typeError("¡Tu nombre de usuario o correo es invalido!")
            .required("¡Debes introducir tu nombre de usuario o correo!")
            .test(
              "no-spaces",
              "¡Debes introducir tu nombre de usuario o correo!",
              (value) => value && !value.includes(" ")
            ),
          password: yup
            .string()
            .typeError("¡Tu contraseña es invalida!")
            .required("¡Debes introducir tu contraseña!")
            .test(
              "no-spaces",
              "¡Debes introducir tu contraseña!",
              (value) => value && value.replaceAll(" ", "")
            ),
        })}
        onSubmit={(values, { status, setStatus, setSubmitting }) => {
          handleLogin(values, status, setStatus, setSubmitting);
        }}
        innerRef={formRef}
      >
        {({
          handleChange,
          handleBlur,
          setStatus,
          status,
          touched,
          errors,
          isSubmitting,
        }) => (
          <Form className="flex flex-col space-y-4 p-6 rounded-md bg-white shadow-card-1 select-none">
            <div className="flex justify-center items-center space-x-3">
              <FaUserCheck size={30} />
              <h1 className="text-2xl font-bold uppercase">Logeate</h1>
            </div>
            <div className="flex flex-col space-y-1">
              <label className="text-sm font-bold" htmlFor="usernameOrEmail">
                Escribe tu usuario o correo
              </label>
              <div className="flex p-2 space-x-2 rounded-md shadow-card-2">
                <FaUserEdit
                  className={`${
                    touched.usernameOrEmail
                      ? errors.usernameOrEmail ||
                        (status && status.usernameOrEmail)
                        ? "text-red-500"
                        : "text-green-500"
                      : ""
                  } duration-300`}
                  size={24}
                />
                <Field
                  className="w-[150px] xm:w-[220px] msx:w-[250px] tm:w-[280px] sm:w-[340px] bg-transparent outline-none"
                  name="usernameOrEmail"
                  type="username"
                  onChange={(event) => {
                    handleChange(event);
                    if (status?.usernameOrEmail) {
                      const statusCopy = { ...status };
                      delete statusCopy.usernameOrEmail;
                      setStatus(statusCopy);
                    }
                  }}
                  onBlur={(event) => {
                    handleBlur(event);
                    handleErrorAlerts("usernameOrEmail");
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
                  type="password"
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
            <div className="flex flex-col space-y-2">
              <Link className="button" href="/register">
                <FaUserPlus size={22} />
                <span className="font-bold text-sm uppercase">Registrate</span>
              </Link>
              <button className="button" type="submit" disabled={isSubmitting}>
                {!isSubmitting ? (
                  <FaUserCheck size={22} />
                ) : (
                  <CgSpinner className="animate-spin" size={22} />
                )}
                <span className="font-bold text-sm uppercase">Logeate</span>
              </button>
            </div>
            <Link
              className="text-sm font-bold text-center hover:text-gray-600 duration-300"
              href="/recoverpassword"
            >
              Olvide mi contraseña
            </Link>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default Login;
