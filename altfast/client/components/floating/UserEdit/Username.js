import { useDispatch } from "react-redux";
import { updateUser, sendAlert } from "../../../store/actions";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { editUser } from "../../../api/user";
import { FaUserEdit, FaSave } from "react-icons/fa";
import { CgSpinner } from "react-icons/cg";

const Username = ({ className, style, closeFloating }) => {
  const dispatch = useDispatch();
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { isSubmitting, isSubmitted, touchedFields, errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(
      yup.object().shape({
        username: yup
          .string()
          .typeError("Your username is invalid!")
          .required("You must enter your username!")
          .test(
            "no-spaces",
            "You must enter your username!",
            (value) => value && !value.includes(" ")
          )
          .min(4, "Your username must contain 4 characters or more!")
          .max(16, "Your username must contain 16 characters or less!"),
      })
    ),
  });

  const onUsername = async (details) => {
    const data = await editUser(details);
    const success = data.success;
    const error = data.error;
    if (success) {
      clearErrors();
      updateUser(dispatch, details);
      closeFloating();
      sendAlert(
        dispatch,
        "SUCCESS",
        "Your username has been successfully edited!",
        3
      );
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "Repeated username") {
        setError("username", { type: "custom" }, { shouldFocus: true });
        sendAlert(dispatch, "ERROR", "This username is already being used!", 5);
        return;
      }
      sendAlert(
        dispatch,
        "ERROR",
        "An unexpected error has occurred, please try again!",
        5
      );
    }
  };

  return (
    <div
      className={`flex flex-col items-center m-2 px-10 py-8 bg-white rounded-md shadow-card-1 select-none ${className}`}
      style={{ ...style }}
    >
      <form
        className="flex flex-col space-y-4"
        onSubmit={handleSubmit(onUsername)}
      >
        <div className="flex justify-center items-center space-x-2">
          <FaUserEdit size={30} />
          <h3 className="text-2xl font-bold uppercase line-clamp-1 break-all">
            Edit username
          </h3>
        </div>
        <div className="flex flex-col">
          <div
            className={`flex flex-col space-y-1 ${
              touchedFields.username || isSubmitted
                ? !errors.username
                  ? "text-green-500"
                  : "text-red-500"
                : ""
            } duration-300`}
          >
            <span className="text-sm font-semibold">Username</span>
            <div className="flex items-center space-x-2 px-3 py-1 rounded-md shadow-card-1">
              <FaUserEdit size={22} />
              <input
                className="w-[130px] xmsmx:w-[150px] xm:w-[195px] txms:w-[230px] outline-none rounded-none bg-transparent"
                type="username"
                {...register("username")}
              />
            </div>
            {(touchedFields.username || isSubmitted) && errors.username ? (
              <p className="text-xs font-semibold">{errors.username.message}</p>
            ) : null}
          </div>
        </div>
        <div className="flex flex-col justify-center items-center">
          <button className="button" type="submit" disabled={isSubmitting}>
            {!isSubmitting ? (
              <FaSave size={20} />
            ) : (
              <CgSpinner className="animate-spin" size={20} />
            )}
            <span className="text-sm font-bold uppercase">Save</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default Username;
