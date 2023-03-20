import { useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateLogged, sendAlert } from "../store/actions";
import Link from "next/link";
import { useRouter } from "next/router";
import { Formik, Form, Field, getIn } from "formik";
import * as yup from "yup";
import { join } from "../api/auth";
import { sleep } from "../utils/utils";
import { FaUserCheck, FaUserEdit } from "react-icons/fa";
import { CgBoy, CgGirl, CgSmileNoMouth, CgSpinner } from "react-icons/cg";
import { MdVerifiedUser } from "react-icons/md";

const Join = () => {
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

  const handleJoin = async (details, status, setStatus, setSubmitting) => {
    const data = await join(details);
    const success = data.success;
    const error = data.error;
    if (success) {
      setStatus({});
      const authToken = data.authToken;
      localStorage.setItem("authToken", authToken);
      updateLogged(dispatch, true);
      router.push("/chat");
      sendAlert(dispatch, "SUCCESS", "¡Te has unido correctamente!", 3);
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "Username already used") {
        setStatus({
          ...status,
          username: "Username already used",
        });
        setSubmitting(false);
        sendAlert(
          dispatch,
          "ERROR",
          "¡Este nombre de usuario ya esta siendo usado!",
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
          username: "",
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
        })}
        onSubmit={(values, { status, setStatus, setSubmitting }) => {
          handleJoin(values, status, setStatus, setSubmitting);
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
              <FaUserCheck size={30} />
              <h1 className="text-2xl font-bold uppercase">Unete</h1>
            </div>
            <div className="flex flex-col space-y-1">
              <label className="text-sm font-bold" htmlFor="usernameOrEmail">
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
            <div className="flex flex-col space-y-2">
              <Link className="button" href="/login">
                <FaUserCheck size={22} />
                <span className="font-bold text-sm uppercase">Logeate</span>
              </Link>
              <button className="button" type="submit" disabled={isSubmitting}>
                {!isSubmitting ? (
                  <MdVerifiedUser size={22} />
                ) : (
                  <CgSpinner className="animate-spin" size={22} />
                )}
                <span className="font-bold text-sm uppercase">Unete</span>
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default Join;
