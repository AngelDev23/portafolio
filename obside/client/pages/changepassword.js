import { useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  updateLogged,
  updateChangingPassword,
  sendAlert,
} from "../store/actions";
import { useRouter } from "next/router";
import { Formik, Form, Field, getIn } from "formik";
import * as yup from "yup";
import Error404 from "./404";
import { changePassword } from "../api/auth";
import { sleep } from "../utils/utils";
import { RiLockPasswordFill } from "react-icons/ri";
import { MdPassword } from "react-icons/md";
import { CgSpinner } from "react-icons/cg";

const ChangePassword = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isLogged = state.profile.logged;
  const isChangingPassword = state.profile.changingPassword;
  const email = state.profile.verificating.email;
  const code = state.profile.verificating.code;
  const formRef = useRef();

  useEffect(() => {
    if (isLogged) {
      router.push("/chat");
    }
  }, []);

  const handleChangePassword = async (details, setSubmitting) => {
    const password = details.password;
    const data = await changePassword({
      email: email,
      code: code,
      password: password,
    });
    const success = data.success;
    const error = data.error;
    if (success) {
      const authToken = data.authToken;
      localStorage.setItem("authToken", authToken);
      updateLogged(dispatch);
      router.push("/chat");
      updateChangingPassword(dispatch);
      sendAlert(dispatch, "SUCCESS", "¡Te has logeado correctamente!", 3);
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "User not found") {
        router.push("/");
        updateChangingPassword(dispatch);
        sendAlert(dispatch, "ERROR", "¡Este usuario ya no existe!", 5);
        return;
      }
      if (errorMessage === "User not changing password") {
        router.push("/");
        updateChangingPassword(dispatch);
        sendAlert(dispatch, "ERROR", "¡No estas cambiando tu contraseña!", 5);
        return;
      }
      setSubmitting(false);
      if (errorMessage === "Invalid code") {
        router.push("/");
        updateChangingPassword(dispatch);
        sendAlert(
          dispatch,
          "ERROR",
          "¡El codigo ha expirado, vuelve a intentarlo!",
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

  if (isLogged) {
    return null;
  }

  if (!isChangingPassword) {
    return <Error404 />;
  }

  return (
    <div className="flex flex-col grow justify-center items-center">
      <Formik
        initialValues={{
          password: "",
        }}
        validationSchema={yup.object().shape({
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
        })}
        onSubmit={(values, { setSubmitting }) => {
          handleChangePassword(values, setSubmitting);
        }}
        innerRef={formRef}
      >
        {({ handleBlur, status, touched, errors, isSubmitting }) => (
          <Form className="flex flex-col space-y-4 p-6 rounded-md bg-white shadow-card-1 select-none">
            <div className="flex justify-center items-center space-x-3">
              <RiLockPasswordFill size={30} />
              <h1 className="text-2xl font-bold uppercase">Contraseña</h1>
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
                  onBlur={(event) => {
                    handleBlur(event);
                    handleErrorAlerts("password");
                  }}
                />
              </div>
            </div>
            <div className="flex flex-col">
              <button className="button" type="submit" disabled={isSubmitting}>
                {!isSubmitting ? (
                  <RiLockPasswordFill size={22} />
                ) : (
                  <CgSpinner className="animate-spin" size={22} />
                )}
                <span className="font-bold text-sm uppercase">Confirmar</span>
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default ChangePassword;
