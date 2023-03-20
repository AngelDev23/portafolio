import { useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateVerificating, sendAlert } from "../store/actions";
import Link from "next/link";
import { useRouter } from "next/router";
import { Formik, Form, Field, getIn } from "formik";
import * as yup from "yup";
import { register } from "../api/auth";
import { sleep } from "../utils/utils";
import { FaUserCheck, FaUserEdit, FaUserPlus } from "react-icons/fa";
import { CgBoy, CgGirl, CgSmileNoMouth, CgSpinner } from "react-icons/cg";
import { MdEmail, MdPassword } from "react-icons/md";

const Register = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isLogged = state.profile.logged;
  const isTemp = state.profile.temp;
  const formRef = useRef();

  useEffect(() => {
    if (isLogged && !isTemp) {
      router.push("/chat");
    }
  }, []);

  const handleRegister = async (details, status, setStatus, setSubmitting) => {
    const data = await register(details);
    const success = data.success;
    const error = data.error;
    if (success) {
      setStatus({});
      const email = details.email;
      updateVerificating(dispatch, true, "REGISTER", email);
      router.push("/verification");
      sendAlert(
        dispatch,
        "SUCCESS",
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

  if (isLogged && !isTemp) {
    return null;
  }

  return (
    <div className="flex flex-col grow justify-center items-center">
      <Formik
        initialValues={{
          username: "",
          email: "",
          password: "",
        }}
        validationSchema={yup.object().shape({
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
          gender: yup
            .string()
            .typeError("¡Tu genero es invalido!")
            .required("¡Debes introducir tu genero!"),
          email: yup
            .string()
            .typeError("¡Tu correo es invalido!")
            .email("¡Tu correo es invalido!")
            .required("¡Debes introducir tu correo!"),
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
        onSubmit={(values, { status, setStatus, setSubmitting }) => {
          handleRegister(values, status, setStatus, setSubmitting);
        }}
        innerRef={formRef}
      >
        {({
          handleChange,
          handleBlur,
          setStatus,
          values,
          status,
          touched,
          errors,
          isSubmitting,
        }) => (
          <Form className="flex flex-col space-y-4 p-6 rounded-md bg-white shadow-card-1 select-none">
            <div className="flex justify-center items-center space-x-3">
              <FaUserPlus size={30} />
              <h1 className="text-2xl font-bold uppercase">Registrate</h1>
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
            <div className="flex flex-col space-y-1">
              <label className="text-sm font-bold" htmlFor="gender">
                Elige tu genero
              </label>
              <div className="flex flex-col space-y-3">
                <label
                  className={`flex items-center p-2 shadow-card-2 ${
                    values.gender === "MALE"
                      ? "text-sky-500 bg-default-100"
                      : ""
                  } rounded-md duration-300 cursor-pointer`}
                  htmlFor="male"
                >
                  <Field
                    className="hidden"
                    id="male"
                    name="gender"
                    type="radio"
                    value="MALE"
                  />
                  <div className="flex items-center space-x-2">
                    <CgBoy size={24} />
                    <span>Masculino</span>
                  </div>
                </label>
                <label
                  className={`flex items-center p-2 shadow-card-2 ${
                    values.gender === "FEMALE"
                      ? "text-pink-500 bg-default-100"
                      : ""
                  } rounded-md duration-300 cursor-pointer`}
                  htmlFor="female"
                >
                  <Field
                    className="hidden"
                    id="female"
                    name="gender"
                    type="radio"
                    value="FEMALE"
                  />
                  <div className="flex items-center space-x-2">
                    <CgGirl size={24} />
                    <span>Feminino</span>
                  </div>
                </label>
                <label
                  className={`flex items-center p-2 shadow-card-2 ${
                    values.gender === "OTHER"
                      ? "text-red-500 bg-default-100"
                      : ""
                  } rounded-md duration-300 cursor-pointer`}
                  htmlFor="other"
                >
                  <Field
                    className="hidden"
                    id="other"
                    name="gender"
                    type="radio"
                    value="OTHER"
                  />
                  <div className="flex items-center space-x-2">
                    <CgSmileNoMouth size={24} />
                    <span>Otro</span>
                  </div>
                </label>
              </div>
            </div>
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
              <Link className="button" href="/login">
                <FaUserCheck size={22} />
                <span className="font-bold text-sm uppercase">Logeate</span>
              </Link>
              <button className="button" type="submit" disabled={isSubmitting}>
                {!isSubmitting ? (
                  <FaUserPlus size={22} />
                ) : (
                  <CgSpinner className="animate-spin" size={22} />
                )}
                <span className="font-bold text-sm uppercase">Registrate</span>
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default Register;
