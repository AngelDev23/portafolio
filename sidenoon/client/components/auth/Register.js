import { useRef } from "react";
import { useDispatch } from "react-redux";
import {
  updateRegistering,
  updateLogging,
  updateVerificating,
  sendAlert,
} from "../../store/actions";
import { Formik, Form, Field, getIn } from "formik";
import * as yup from "yup";
import { register } from "../../api/auth";
import { sleep } from "../../utils/utils";
import { AiOutlineUserAdd, AiOutlineUser } from "react-icons/ai";
import { HiUser } from "react-icons/hi";
import { MdEmail, MdPassword } from "react-icons/md";
import { CgSpinner } from "react-icons/cg";

const Register = ({ style }) => {
  const dispatch = useDispatch();
  const formRef = useRef();

  const handleRegister = async (
    userDetails,
    status,
    setStatus,
    setSubmitting
  ) => {
    const data = await register(userDetails);
    const success = data.success;
    const error = data.error;
    if (success) {
      setStatus({});
      const email = userDetails.email;
      updateRegistering(dispatch);
      updateVerificating(dispatch, "register", email);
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
      if (errorMessage === "Repeated username") {
        setStatus({
          ...status,
          username: "Repeated username",
        });
        sendAlert(
          dispatch,
          "error",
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
        sendAlert(dispatch, "error", "¡Este correo ya esta siendo usado!", 5);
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
          "error",
          "¡Este nombre de usario y correo ya estan siendo usados!",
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

  const openLogin = () => {
    updateRegistering(dispatch);
    updateLogging(dispatch);
  };

  return (
    <div
      className="flex flex-col absolute m-2 bg-default-500 bg-opacity-25 shadow-glassmorphism rounded-lg backdrop-blur-md border border-solid border-white border-opacity-20 text-xs smx:text-sm xm:text-base duration-300 select-none"
      style={style}
    >
      <Formik
        initialValues={{ username: "", email: "", password: "" }}
        validationSchema={yup.object().shape({
          username: yup
            .string()
            .typeError("¡Tu nombre de usuario es invalido!")
            .test(
              "no-spaces",
              "¡Tu nombre de usuario es invalido!",
              (value) => value && !value.includes(" ")
            )
            .min(4, "¡Tu nombre de usuario debe contener 4 caracteres o mas!")
            .max(
              16,
              "¡Tu nombre de usuario debe contener 16 caracteres o menos!"
            )
            .required("¡Debes introducir tu nombre de usuario!"),
          email: yup
            .string()
            .typeError("¡Tu correo es invalido!")
            .email("¡Tu correo es invalido!")
            .required("¡Debes introducir tu correo!"),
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
        onSubmit={(values, { status, setStatus, setSubmitting }) => {
          handleRegister(values, status, setStatus, setSubmitting);
        }}
        innerRef={formRef}
      >
        {({ handleBlur, status, touched, errors, isSubmitting }) => (
          <Form className="flex flex-col space-y-6 px-6 py-8 xm:p-8">
            <div className="flex justify-center items-center space-x-2">
              <AiOutlineUserAdd size={30} />
              <h3 className="text-2xl font-bold uppercase">Registrate</h3>
            </div>
            <div className="flex flex-col space-y-4">
              <div className="flex flex-col space-y-1">
                <label className="font-semibold" htmlFor="username">
                  Usuario
                </label>
                <div className="flex items-center space-x-2 px-2 py-1 bg-white rounded-md">
                  <HiUser
                    className={`${
                      touched.username
                        ? errors.username || (status && status.username)
                          ? "text-red-600"
                          : "text-green-700-accent"
                        : ""
                    } duration-300`}
                    size={22}
                  />
                  <Field
                    className="w-full outline-none rounded-none bg-transparent"
                    type="username"
                    name="username"
                    onBlur={(event) => {
                      handleBlur(event);
                      handleErrorAlerts("username");
                    }}
                  />
                </div>
              </div>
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
              <button className="button" type="button" onClick={openLogin}>
                <AiOutlineUser size={20} />
                <span className="text-sm font-bold uppercase">Logeate</span>
              </button>
              <button className="button" type="submit" disabled={isSubmitting}>
                {!isSubmitting ? (
                  <AiOutlineUserAdd size={20} />
                ) : (
                  <CgSpinner className="animate-spin" size={20} />
                )}
                <span className="text-sm font-bold uppercase">Registrate</span>
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default Register;
