import { useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { sendAlert } from "../../../store/actions";
import { Formik, Form, Field, getIn } from "formik";
import * as yup from "yup";
import { editUser } from "../../../api/users";
import { sleep } from "../../../utils/utils";
import { BsPhone } from "react-icons/bs";
import { FaSave } from "react-icons/fa";
import { CgSpinner } from "react-icons/cg";

const Phone = ({ style }) => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const uuid = state.app.editing.uuid;
  const formRef = useRef();

  const handlePhone = async (details, status, setStatus, setSubmitting) => {
    const authToken = localStorage.getItem("authToken");
    const data = await editUser(
      { mode: "user", uuid: uuid, ...details },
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
        "¡Tu telefono ha sido editado correctamente!",
        3
      );
    }
    if (error) {
      const errorMessage = data.message;
      setSubmitting(false);
      if (errorMessage === "Repeated phone") {
        setStatus({
          ...status,
          email: "Repeated phone",
        });
        sendAlert(dispatch, "error", "¡Este telefono ya esta siendo usado!", 5);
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
        initialValues={{ phone: "" }}
        validationSchema={yup.object().shape({
          phone: yup
            .string()
            .typeError("¡Tu telefono es invalido!")
            .matches(
              /^((\\+[1-9]{1,4}[ \\-]*)|(\\([0-9]{2,3}\\)[ \\-]*)|([0-9]{2,4})[ \\-]*)*?[0-9]{3,4}?[ \\-]*[0-9]{3,4}?$/,
              "¡Tu telefono es invalido!"
            )
            .required("¡Debes introducir tu telefono!"),
        })}
        onSubmit={(values, { status, setStatus, setSubmitting }) => {
          handlePhone(values, status, setStatus, setSubmitting);
        }}
        innerRef={formRef}
      >
        {({ handleBlur, status, touched, errors, isSubmitting }) => (
          <Form className="flex flex-col space-y-6 px-6 py-8 xm:p-8">
            <div className="flex justify-center items-center space-x-2">
              <BsPhone size={30} />
              <h3 className="text-2xl font-bold uppercase">Telefono</h3>
            </div>
            <div className="flex flex-col space-y-4">
              <div className="flex items-center space-x-2 px-2 py-1 bg-white rounded-md">
                <BsPhone
                  className={`${
                    touched.phone
                      ? errors.phone || (status && status.phone)
                        ? "text-red-600"
                        : "text-green-700-accent"
                      : ""
                  } duration-300`}
                  size={22}
                />
                <Field
                  className="w-full outline-none rounded-none bg-transparent"
                  type="tel"
                  name="phone"
                  onBlur={(event) => {
                    handleBlur(event);
                    handleErrorAlerts("phone");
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

export default Phone;
