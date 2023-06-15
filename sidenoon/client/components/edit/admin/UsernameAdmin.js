import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { updateEditing, sendAlert } from "../../../store/actions";
import { useRouter } from "next/router";
import { Formik, Form, Field, getIn } from "formik";
import * as yup from "yup";
import { editUser } from "../../../api/users";
import { sleep } from "../../../utils/utils";
import { BiUser } from "react-icons/bi";
import { FaSave } from "react-icons/fa";
import { CgSpinner } from "react-icons/cg";

const Username = ({ style }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { uuid } = router.query;
  const formRef = useRef();

  useEffect(() => {
    router.prefetch("/admin/users");
  }, []);

  const handleUsername = async (details, status, setStatus, setSubmitting) => {
    const authToken = localStorage.getItem("authToken");
    const data = await editUser(
      { mode: "admin", uuid: uuid, ...details },
      authToken
    );
    const success = data.success;
    const error = data.error;
    if (success) {
      setStatus({});
      updateEditing(dispatch);
      sendAlert(
        dispatch,
        "success",
        "¡El nombre de usuario ha sido editado correctamente!",
        3
      );
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "Repeated username") {
        setStatus({
          ...status,
          username: "Repeated username",
        });
        setSubmitting(false);
        sendAlert(
          dispatch,
          "error",
          "¡Este nombre de usuario ya esta siendo usado!",
          5
        );
        return;
      }
      if (errorMessage === "User not found") {
        router.push("/admin/users");
        updateEditing(dispatch);
        sendAlert(dispatch, "error", "¡Este usuario ya no existe!", 5);
        return;
      }
      setSubmitting(false);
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
        initialValues={{ username: "" }}
        validationSchema={yup.object().shape({
          username: yup
            .string()
            .typeError("¡El nombre de usuario es invalido!")
            .test(
              "no-spaces",
              "¡El nombre de usuario es invalido!",
              (value) => value && !value.includes(" ")
            )
            .min(4, "¡El nombre de usuario debe contener 4 caracteres o mas!")
            .max(
              16,
              "¡El nombre de usuario debe contener 16 caracteres o menos!"
            )
            .required("¡Debes introducir el nombre de usuario!"),
        })}
        onSubmit={(values, { status, setStatus, setSubmitting }) => {
          handleUsername(values, status, setStatus, setSubmitting);
        }}
        innerRef={formRef}
      >
        {({ handleBlur, status, touched, errors, isSubmitting }) => (
          <Form className="flex flex-col space-y-6 px-6 py-8 xm:p-8">
            <div className="flex justify-center items-center space-x-2">
              <BiUser size={30} />
              <h3 className="text-2xl font-bold uppercase">Usuario</h3>
            </div>
            <div className="flex flex-col space-y-4">
              <div className="flex items-center space-x-2 px-2 py-1 bg-white rounded-md">
                <BiUser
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
            <div className="flex flex-col ms:flex-row justify-center space-y-4 ms:space-x-4 ms:space-y-0">
              <button className="button" type="submit" disabled={isSubmitting}>
                {!isSubmitting ? (
                  <FaSave size={20} />
                ) : (
                  <CgSpinner className="animate-spin" size={20} />
                )}
                <span className="text-sm font-bold uppercase">Guardar</span>
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default Username;
