import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { updateEditing, sendAlert } from "../../../store/actions";
import { useRouter } from "next/router";
import Switch from "../../complements/Switch";
import { Formik, Form } from "formik";
import { editUser } from "../../../api/users";
import { BsStar } from "react-icons/bs";
import { AiOutlineTeam, AiOutlineFire } from "react-icons/ai";
import { FaSave } from "react-icons/fa";
import { CgSpinner } from "react-icons/cg";

const Roles = ({ style }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { uuid } = router.query;
  const formRef = useRef();

  useEffect(() => {
    router.prefetch("/admin/users");
  }, []);

  const handleRoles = async (details, setSubmitting) => {
    const authToken = localStorage.getItem("authToken");
    const { staff, admin } = details;
    const data = await editUser(
      {
        mode: "admin",
        uuid: uuid,
        roles: [
          "USER",
          ...(staff ? ["STAFF"] : []),
          ...(admin ? ["ADMIN"] : []),
        ],
      },
      authToken
    );
    const success = data.success;
    const error = data.error;
    if (success) {
      updateEditing(dispatch);
      sendAlert(
        dispatch,
        "success",
        "¡Los roles han sido editados correctamente!",
        3
      );
    }
    if (error) {
      const errorMessage = data.message;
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

  return (
    <div
      className="flex flex-col absolute m-2 bg-default-500 bg-opacity-25 shadow-glassmorphism rounded-lg backdrop-blur-md border border-solid border-white border-opacity-20 text-xs smx:text-sm xm:text-base duration-300 select-none"
      style={style}
    >
      <Formik
        initialValues={{
          staff: false,
          admin: false,
        }}
        onSubmit={(values, { setSubmitting }) => {
          handleRoles(values, setSubmitting);
        }}
        innerRef={formRef}
      >
        {({ setFieldValue, isSubmitting }) => (
          <Form className="flex flex-col space-y-6 px-6 py-8 xm:p-8">
            <div className="flex justify-center items-center space-x-2">
              <BsStar size={30} />
              <h3 className="text-2xl font-bold uppercase">Roles</h3>
            </div>
            <div className="flex flex-col space-y-4">
              <div className="flex justify-between items-center space-x-10 px-2 py-1 bg-white rounded-md">
                <div className="flex items-center space-x-2">
                  <AiOutlineTeam size={22} />
                  <label className="text-sm font-bold">Staff</label>
                </div>
                <Switch
                  defaultValue={false}
                  onChange={(value) => {
                    setFieldValue("staff", value);
                  }}
                />
              </div>
              <div className="flex justify-between items-center space-x-10 px-2 py-1 bg-white rounded-md">
                <div className="flex items-center space-x-2">
                  <AiOutlineFire size={22} />
                  <label className="text-sm font-bold">Admin</label>
                </div>
                <Switch
                  defaultValue={false}
                  onChange={(value) => {
                    setFieldValue("admin", value);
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

export default Roles;
