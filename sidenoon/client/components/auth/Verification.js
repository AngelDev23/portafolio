import { useState, useRef } from "react";
import { useDispatch } from "react-redux";
import {
  updateLogged,
  updateVerificating,
  updateChangingPassword,
  sendAlert,
} from "../../store/actions";
import { useRouter } from "next/router";
import { Formik, Form, Field, getIn } from "formik";
import * as yup from "yup";
import { verificate, resendVerificationEmail } from "../../api/auth";
import { confirmEdit, resendEditConfirmationEmail } from "../../api/users";
import { sleep } from "../../utils/utils";
import { BsKey, BsKeyFill } from "react-icons/bs";
import { CgSpinner } from "react-icons/cg";

const Verification = ({ mode, email, style }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const formRef = useRef();
  const [isResending, setResending] = useState(false);

  const handleVerification = async (
    userDetails,
    status,
    setStatus,
    setSubmitting
  ) => {
    const authToken = localStorage.getItem("authToken");
    const data =
      mode === "register" || mode === "recoverPassword"
        ? await verificate({
            mode: mode,
            email: email,
            code: userDetails.code,
          })
        : mode === "editEmail" || mode === "editPassword"
        ? await confirmEdit(
            {
              mode: mode,
              email: email,
              code: userDetails.code,
            },
            authToken
          )
        : null;
    const success = data.success;
    const error = data.error;
    if (success) {
      setStatus({});
      if (mode === "register") {
        const authToken = data.authToken;
        localStorage.setItem("authToken", authToken);
        updateLogged(dispatch);
        updateVerificating(dispatch);
        sendAlert(dispatch, "success", "¡Te has logeado correctamente!", 3);
      }
      if (mode === "recoverPassword") {
        updateVerificating(dispatch);
        updateChangingPassword(dispatch, email, userDetails.code);
        sendAlert(dispatch, "success", "¡Introduce tu nueva contraseña!", 5);
      }
      if (mode === "editEmail") {
        updateVerificating(dispatch);
        sendAlert(
          dispatch,
          "success",
          "¡Tu correo ha sido editado correctamente!",
          3
        );
      }
      if (mode === "editPassword") {
        updateVerificating(dispatch);
        sendAlert(
          dispatch,
          "success",
          "¡Tu contraseña ha sido editada correctamente!",
          3
        );
      }
    }
    if (error) {
      const errorMessage = data.message;
      if (
        (mode === "register" || mode === "recoverPassword") &&
        errorMessage === "User not found"
      ) {
        updateVerificating(dispatch);
        sendAlert(dispatch, "error", "¡Este usuario ya no existe!", 5);
        return;
      }
      if (mode === "register" && errorMessage === "User already verificated") {
        updateVerificating(dispatch);
        sendAlert(dispatch, "error", "¡Ya estas verificado!", 5);
        return;
      }
      setSubmitting(false);
      if (errorMessage === "Invalid code") {
        setStatus({
          ...status,
          code: "Invalid code",
        });
        sendAlert(dispatch, "error", "¡Este codigo es incorrecto!", 5);
        return;
      }
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  const resendEmail = async () => {
    setResending(true);
    const authToken = localStorage.getItem("authToken");
    const data =
      mode === "register" || mode === "recoverPassword"
        ? await resendVerificationEmail({ mode: mode, email: email })
        : mode === "editEmail" || mode === "editPassword"
        ? await resendEditConfirmationEmail(
            { mode: mode, email: email },
            authToken
          )
        : null;
    setResending(false);
    const success = data.success;
    const error = data.error;
    if (success) {
      sendAlert(
        dispatch,
        "success",
        "¡Te hemos reenviado el correo de verificacion!",
        5
      );
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "User not found") {
        updateVerificating(dispatch);
        sendAlert(dispatch, "error", "¡Este usuario ya no existe!", 5);
        return;
      }
      if (mode === "register" && errorMessage === "User already verificated") {
        updateVerificating(dispatch);
        sendAlert(dispatch, "error", "¡Ya estas verificado!", 5);
        return;
      }
      if (
        mode === "recoverPassword" &&
        errorMessage === "User changing password"
      ) {
        updateVerificating(dispatch);
        updateChangingPassword(dispatch, email, userDetails.code);
        sendAlert(dispatch, "success", "¡Introduce tu nueva contraseña!", 5);
        return;
      }
      if (errorMessage === "Resend email cooldown not expired") {
        sendAlert(dispatch, "error", "¡Debes esperar un momento mas!", 3);
        return;
      }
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

  return (
    <div
      className="flex flex-col absolute m-2 bg-default-500 bg-opacity-25 shadow-glassmorphism rounded-lg backdrop-blur-md border border-solid border-white border-opacity-20 text-xs smx:text-sm xm:text-base duration-300 select-none"
      style={style}
    >
      <Formik
        initialValues={{ code: "" }}
        validationSchema={yup.object().shape({
          code: yup
            .string()
            .typeError("¡Este codigo es invalido!")
            .test(
              "no-spaces",
              "¡Este codigo es invalido!",
              (value) => value && !value.includes(" ")
            )
            .required("¡Debes introducir tu codigo!"),
        })}
        onSubmit={(values, { status, setStatus, setSubmitting }) => {
          handleVerification(values, status, setStatus, setSubmitting);
        }}
        innerRef={formRef}
      >
        {({ handleBlur, status, touched, errors, isSubmitting }) => (
          <Form className="flex flex-col space-y-6 px-6 py-8 xm:p-8">
            <div className="flex justify-center items-center space-x-2">
              <BsKey size={30} />
              <h3 className="text-2xl font-bold uppercase">Verificate</h3>
            </div>
            <div className="flex flex-col space-y-4">
              <div className="flex flex-col space-y-1">
                <label className="font-semibold" htmlFor="code">
                  Codigo
                </label>
                <div className="flex items-center space-x-2 px-2 py-1 bg-white rounded-md">
                  <BsKeyFill
                    className={`${
                      touched.code
                        ? errors.code || (status && status.code)
                          ? "text-red-600"
                          : "text-green-700-accent"
                        : ""
                    } duration-300`}
                    size={22}
                  />
                  <Field
                    className="w-full outline-none rounded-none bg-transparent"
                    type="code"
                    name="code"
                    onBlur={(event) => {
                      handleBlur(event);
                      handleErrorAlerts("code");
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="flex flex-col ms:flex-row justify-center space-y-4 ms:space-x-4 ms:space-y-0">
              <button className="button" type="submit" disabled={isSubmitting}>
                {!isSubmitting ? (
                  <BsKey size={20} />
                ) : (
                  <CgSpinner className="animate-spin" size={20} />
                )}
                <span className="text-sm font-bold uppercase">Verificate</span>
              </button>
            </div>
            <div className="flex flex-col items-center">
              <span
                className={`text-center font-semibold ${
                  !isResending
                    ? "cursor-pointer"
                    : "opacity-70 cursor-not-allowed"
                }`}
                disabled={isResending}
                onClick={resendEmail}
              >
                Reenviar correo
              </span>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default Verification;
