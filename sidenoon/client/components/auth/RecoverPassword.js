import { useRef } from "react";
import { useDispatch } from "react-redux";
import {
  updateVerificating,
  updateRecoveringPassword,
  sendAlert,
} from "../../store/actions";
import { Formik, Form, Field, getIn } from "formik";
import * as yup from "yup";
import { recoverPassword } from "../../api/auth";
import { sleep } from "../../utils/utils";
import { MdReplay, MdEmail } from "react-icons/md";
import { CgSpinner } from "react-icons/cg";

const RecoverPassword = ({ style }) => {
  const dispatch = useDispatch();
  const formRef = useRef();

  const handleRecoverPassword = async (
    userDetails,
    status,
    setStatus,
    setSubmitting
  ) => {
    const data = await recoverPassword({ email: userDetails.email });
    const success = data.success;
    const error = data.error;
    if (success) {
      setStatus({});
      updateRecoveringPassword(dispatch);
      updateVerificating(dispatch, "recoverPassword", userDetails.email);
      sendAlert(
        dispatch,
        "success",
        "¡Te hemos enviado un correo de verificacion!",
        5
      );
    }
    if (error) {
      const errorMessage = data.message;
      setSubmitting(false);
      if (errorMessage === "User not found") {
        setStatus({
          ...status,
          email: "User not found",
        });
        sendAlert(dispatch, "error", "¡Este correo no existe!", 5);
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
        initialValues={{ email: "" }}
        validationSchema={yup.object().shape({
          email: yup
            .string()
            .typeError("¡Tu correo es invalido!")
            .test(
              "no-spaces",
              "¡Tu correo es invalido!",
              (value) => value && !value.includes(" ")
            )
            .email("¡Tu correo es invalido!")
            .required("¡Debes introducir tu correo!"),
        })}
        onSubmit={(values, { status, setStatus, setSubmitting }) => {
          handleRecoverPassword(values, status, setStatus, setSubmitting);
        }}
        innerRef={formRef}
      >
        {({ handleBlur, status, touched, errors, isSubmitting }) => (
          <Form className="flex flex-col space-y-6 px-6 py-8 xm:p-8">
            <div className="flex justify-center items-center space-x-2">
              <MdReplay size={30} />
              <h3 className="text-2xl font-bold uppercase">Recuperar</h3>
            </div>
            <div className="flex flex-col space-y-4">
              <div className="flex flex-col space-y-1">
                <label className="font-semibold" htmlFor="email">
                  Correo
                </label>
                <div className="flex items-center space-x-2 px-2 py-1 bg-white rounded-md">
                  <MdEmail
                    className={`${
                      touched.email
                        ? errors.email || (status && status.email)
                          ? "text-red-600"
                          : "text-green-700-accent"
                        : ""
                    } duration-300`}
                    size={22}
                  />
                  <Field
                    className="w-full outline-none rounded-none bg-transparent"
                    type="email"
                    name="email"
                    onBlur={(event) => {
                      handleBlur(event);
                      handleErrorAlerts("email");
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="flex flex-col ms:flex-row justify-center space-y-4 ms:space-x-4 ms:space-y-0">
              <button className="button" type="submit" disabled={isSubmitting}>
                {!isSubmitting ? (
                  <MdReplay size={20} />
                ) : (
                  <CgSpinner className="animate-spin" size={20} />
                )}
                <span className="text-sm font-bold uppercase">Recuperar</span>
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default RecoverPassword;
