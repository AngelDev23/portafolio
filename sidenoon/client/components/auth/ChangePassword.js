import { useRef } from "react";
import { useDispatch } from "react-redux";
import {
  updateLogged,
  updateChangingPassword,
  sendAlert,
} from "../../store/actions";
import { useRouter } from "next/router";
import { Formik, Form, Field, getIn } from "formik";
import * as yup from "yup";
import { changePassword } from "../../api/auth";
import { sleep } from "../../utils/utils";
import { RiLockPasswordLine } from "react-icons/ri";
import { MdPassword } from "react-icons/md";
import { CgSpinner } from "react-icons/cg";

const ChangePassword = ({ email, code, style }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const formRef = useRef();

  const handleChangePassword = async (userDetails, setSubmitting) => {
    const data = await changePassword({
      email: email,
      code: code,
      password: userDetails.password,
    });
    const success = data.success;
    const error = data.error;
    if (success) {
      const authToken = data.authToken;
      localStorage.setItem("authToken", authToken);
      updateLogged(dispatch);
      updateChangingPassword(dispatch);
      sendAlert(dispatch, "success", "¡Te has logeado correctamente!", 3);
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "User not found") {
        updateChangingPassword(dispatch);
        sendAlert(dispatch, "error", "¡Este usuario ya no existe!", 5);
        return;
      }
      if (errorMessage === "User not changing password") {
        updateChangingPassword(dispatch);
        sendAlert(dispatch, "error", "¡No estas cambiando tu contraseña!", 5);
        return;
      }
      setSubmitting(false);
      if (errorMessage === "Invalid code") {
        updateChangingPassword(dispatch);
        sendAlert(
          dispatch,
          "error",
          "¡El codigo ha expirado, vuelve a intentarlo!",
          5
        );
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
        initialValues={{ password: "" }}
        validationSchema={yup.object().shape({
          password: yup
            .string()
            .typeError("¡Tu contraseña es invalida!")
            .test(
              "no-spaces",
              "¡Tu contraseña es invalida!",
              (value) => value && value.replaceAll(" ", "")
            )
            .min(6, "¡Tu contraseña debe contener 6 caracteres o mas!")
            .required("¡Debes introducir tu contraseña!"),
        })}
        onSubmit={(values, { setSubmitting }) => {
          handleChangePassword(values, setSubmitting);
        }}
        innerRef={formRef}
      >
        {({ handleBlur, touched, errors, isSubmitting }) => (
          <Form className="flex flex-col space-y-6 px-6 py-8 xm:p-8">
            <div className="flex justify-center items-center space-x-2">
              <RiLockPasswordLine size={30} />
              <h3 className="text-2xl font-bold uppercase">Contraseña</h3>
            </div>
            <div className="flex flex-col space-y-4">
              <div className="flex flex-col space-y-1">
                <label className="font-semibold" htmlFor="password">
                  Contraseña
                </label>
                <div className="flex items-center space-x-2 px-2 py-1 bg-white rounded-md">
                  <MdPassword
                    className={`${
                      touched.password
                        ? errors.password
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
              <button className="button" type="submit" disabled={isSubmitting}>
                {!isSubmitting ? (
                  <RiLockPasswordLine size={20} />
                ) : (
                  <CgSpinner className="animate-spin" size={20} />
                )}
                <span className="text-sm font-bold uppercase">Confirmar</span>
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default ChangePassword;
