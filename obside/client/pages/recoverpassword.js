import { useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateVerificating, sendAlert } from "../store/actions";
import { useRouter } from "next/router";
import { Formik, Form, Field, getIn } from "formik";
import * as yup from "yup";
import { recoverPassword } from "../api/auth";
import { sleep } from "../utils/utils";
import { MdReplay, MdEmail } from "react-icons/md";
import { CgSpinner } from "react-icons/cg";

const RecoverPassword = () => {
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

  const handleRecoverPassword = async (
    details,
    status,
    setStatus,
    setSubmitting
  ) => {
    const data = await recoverPassword({ email: details.email });
    const success = data.success;
    const error = data.error;
    if (success) {
      setStatus({});
      const email = details.email;
      updateVerificating(dispatch, true, "RECOVER_PASSWORD", email);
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
      if (errorMessage === "User not found") {
        setStatus({
          ...status,
          email: "User not found",
        });
        sendAlert(dispatch, "ERROR", "¡Este correo no esta registrado!", 5);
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

  return (
    <div className="flex flex-col grow justify-center items-center">
      <Formik
        initialValues={{
          email: "",
        }}
        validationSchema={yup.object().shape({
          email: yup
            .string()
            .typeError("¡Tu correo es invalido!")
            .required("¡Debes introducir tu correo!")
            .test(
              "no-spaces",
              "¡Debes introducir tu correo!",
              (value) => value && !value.includes(" ")
            )
            .email("¡Tu correo es invalido!"),
        })}
        onSubmit={(values, { status, setStatus, setSubmitting }) => {
          handleRecoverPassword(values, status, setStatus, setSubmitting);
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
              <MdReplay size={30} />
              <h1 className="text-2xl font-bold uppercase">Recuperar</h1>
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
            <div className="flex flex-col">
              <button className="button" type="submit" disabled={isSubmitting}>
                {!isSubmitting ? (
                  <MdReplay size={22} />
                ) : (
                  <CgSpinner className="animate-spin" size={22} />
                )}
                <span className="font-bold text-sm uppercase">Recuperar</span>
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default RecoverPassword;
