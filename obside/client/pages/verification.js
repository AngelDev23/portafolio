import { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  updateLogged,
  updateVerificating,
  updateChangingPassword,
  sendAlert,
} from "../store/actions";
import { useRouter } from "next/router";
import { Formik, Form, Field, getIn } from "formik";
import * as yup from "yup";
import Error404 from "./404";
import { verificate, resendVerificationEmail } from "../api/auth";
import { sleep } from "../utils/utils";
import { FaKeycdn } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { BsKeyFill } from "react-icons/bs";
import { CgSpinner } from "react-icons/cg";

const Verification = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isLogged = state.profile.logged;
  const isVerificating = state.profile.verificating.active;
  const mode = state.profile.verificating.mode;
  const email = state.profile.verificating.email;
  const [isResending, setResending] = useState(false);
  const formRef = useRef();

  useEffect(() => {
    if (isLogged) {
      router.push("/chat");
    }
  }, []);

  const handleVerification = async (
    details,
    status,
    setStatus,
    setSubmitting
  ) => {
    const data =
      mode === "REGISTER" || mode === "RECOVER_PASSWORD"
        ? await verificate({
            mode: mode,
            email: email,
            code: details.code,
          })
        : null;
    const success = data.success;
    const error = data.error;
    if (success) {
      setStatus({});
      if (mode === "REGISTER") {
        const authToken = data.authToken;
        localStorage.setItem("authToken", authToken);
        updateLogged(dispatch);
        router.push("/chat");
        updateVerificating(dispatch);
        sendAlert(dispatch, "SUCCESS", "¡Te has logeado correctamente!", 3);
      }
      if (mode === "RECOVER_PASSWORD") {
        updateVerificating(dispatch);
        const code = details.code;
        updateChangingPassword(dispatch, email, code);
        router.push("/changepassword");
        sendAlert(dispatch, "SUCCESS", "¡Introduce tu nueva contraseña!", 5);
      }
    }
    if (error) {
      const errorMessage = data.message;
      if (
        (mode === "REGISTER" || mode === "RECOVER_PASSWORD") &&
        errorMessage === "User not found"
      ) {
        router.push("/");
        updateVerificating(dispatch);
        sendAlert(dispatch, "ERROR", "¡Este usuario ya no existe!", 5);
        return;
      }
      if (mode === "REGISTER" && errorMessage === "User already verificated") {
        router.push("/");
        updateVerificating(dispatch);
        sendAlert(dispatch, "ERROR", "¡Ya estas verificado!", 5);
        return;
      }
      setSubmitting(false);
      if (errorMessage === "Invalid code") {
        setStatus({
          ...status,
          code: "Invalid code",
        });
        sendAlert(dispatch, "ERROR", "¡Este codigo es incorrecto!", 5);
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

  const resendEmail = async () => {
    setResending(true);
    const data =
      mode === "REGISTER" || mode === "RECOVER_PASSWORD"
        ? await resendVerificationEmail({ mode: mode, email: email })
        : null;
    setResending(false);
    const success = data.success;
    const error = data.error;
    if (success) {
      sendAlert(
        dispatch,
        "SUCCESS",
        "¡Te hemos reenviado el correo de verificacion!",
        5
      );
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "User not found") {
        router.push("/");
        updateVerificating(dispatch);
        sendAlert(dispatch, "ERROR", "¡Este usuario ya no existe!", 5);
        return;
      }
      if (mode === "REGISTER" && errorMessage === "User already verificated") {
        router.push("/");
        updateVerificating(dispatch);
        sendAlert(dispatch, "ERROR", "¡Ya estas verificado!", 5);
        return;
      }
      if (
        mode === "RECOVER_PASSWORD" &&
        errorMessage === "User changing password"
      ) {
        updateVerificating(dispatch);
        const code = details.code;
        updateChangingPassword(dispatch, email, code);
        router.push("/changepassword");
        sendAlert(dispatch, "SUCCESS", "¡Introduce tu nueva contraseña!", 5);
        return;
      }
      if (errorMessage === "Resend email cooldown not expired") {
        sendAlert(dispatch, "ERROR", "¡Debes esperar un momento mas!", 3);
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

  if (!isVerificating) {
    return <Error404 />;
  }

  return (
    <div className="flex flex-col grow justify-center items-center">
      <Formik
        initialValues={{
          code: "",
        }}
        validationSchema={yup.object().shape({
          code: yup
            .string()
            .typeError("¡Este codigo es invalido!")
            .required("¡Debes introducir tu codigo!")
            .test(
              "no-spaces",
              "¡Debes introducir tu codigo!",
              (value) => value && !value.includes(" ")
            ),
        })}
        onSubmit={(values, { status, setStatus, setSubmitting }) => {
          handleVerification(values, status, setStatus, setSubmitting);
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
              <FaKeycdn size={30} />
              <h1 className="text-2xl font-bold uppercase">Verificate</h1>
            </div>
            <div className="flex flex-col space-y-1">
              <label className="text-sm font-bold" htmlFor="email">
                Escribe tu codigo
              </label>
              <div className="flex p-2 space-x-2 rounded-md shadow-card-2">
                <BsKeyFill
                  className={`${
                    touched.code
                      ? errors.code || (status && status.code)
                        ? "text-red-500"
                        : "text-green-500"
                      : ""
                  } duration-300`}
                  size={24}
                />
                <Field
                  className="w-[150px] xm:w-[220px] msx:w-[250px] tm:w-[280px] sm:w-[340px] bg-transparent outline-none"
                  name="code"
                  type="code"
                  onChange={(event) => {
                    handleChange(event);
                    if (status?.code) {
                      const statusCopy = { ...status };
                      delete statusCopy.code;
                      setStatus(statusCopy);
                    }
                  }}
                  onBlur={(event) => {
                    handleBlur(event);
                    handleErrorAlerts("code");
                  }}
                />
              </div>
            </div>
            <div className="flex flex-col space-y-2">
              <button
                className="button"
                type="button"
                disabled={isResending}
                onClick={resendEmail || isSubmitting}
              >
                <MdEmail size={22} />
                <span className="font-bold text-sm uppercase">
                  Reenviar correo
                </span>
              </button>
              <button className="button" type="submit" disabled={isSubmitting}>
                {!isSubmitting ? (
                  <FaKeycdn size={22} />
                ) : (
                  <CgSpinner className="animate-spin" size={22} />
                )}
                <span className="font-bold text-sm uppercase">Verificate</span>
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default Verification;
