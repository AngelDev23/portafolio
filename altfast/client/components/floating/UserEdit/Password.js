import { useState } from "react";
import { useDispatch } from "react-redux";
import { updateUser, sendAlert } from "../../../store/actions";
import axios from "axios";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { AnimatePresence, motion } from "framer-motion";
import {
  editUser,
  confirmEditPassword,
  resendConfirmEditPasswordEmail,
} from "../../../api/user";
import { MdPassword } from "react-icons/md";
import { FaSave, FaKeycdn } from "react-icons/fa";
import { BsFillKeyFill } from "react-icons/bs";
import { CgSpinner } from "react-icons/cg";

const EditPassword = ({ phase, setPhase, dispatch }) => {
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, isSubmitted, touchedFields, errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(
      yup.object().shape({
        password: yup
          .string()
          .typeError("Your password is invalid!")
          .required("You must enter your password!")
          .test(
            "no-spaces",
            "You must enter your password!",
            (value) => value && value.replace(/ /g, "")
          )
          .min(6, "Your password must contain 6 characters or more!")
          .max(50, "Your password must contain 50 characters or less!"),
      })
    ),
  });

  const onPassword = async (details) => {
    const data = await editUser(details);
    const success = data.success;
    const error = data.error;
    if (success) {
      setPhase("VERIFICATION");
      sendAlert(
        dispatch,
        "SUCCESS",
        "We have sent you a verification email!",
        5
      );
    }
    if (error) {
      sendAlert(
        dispatch,
        "ERROR",
        "An unexpected error has occurred, please try again!",
        5
      );
    }
  };

  return (
    <AnimatePresence>
      {phase === "EDIT" ? (
        <motion.form
          className="flex flex-col space-y-4"
          onSubmit={handleSubmit(onPassword)}
          exit={{ x: 500, position: "absolute" }}
        >
          <div className="flex justify-center items-center space-x-2">
            <MdPassword size={30} />
            <h3 className="text-2xl font-bold uppercase line-clamp-1 break-all">
              Edit password
            </h3>
          </div>
          <div className="flex flex-col">
            <div
              className={`flex flex-col space-y-1 ${
                touchedFields.password || isSubmitted
                  ? !errors.password
                    ? "text-green-500"
                    : "text-red-500"
                  : ""
              } duration-300`}
            >
              <span className="text-sm font-semibold">Password</span>
              <div className="flex items-center space-x-2 px-3 py-1 rounded-md shadow-card-1">
                <MdPassword size={22} />
                <input
                  className="w-[130px] xmsmx:w-[150px] xm:w-[195px] txms:w-[230px] outline-none rounded-none bg-transparent"
                  type="password"
                  {...register("password")}
                />
              </div>
              {(touchedFields.password || isSubmitted) && errors.password ? (
                <p className="text-xs font-semibold">
                  {errors.password.message}
                </p>
              ) : null}
            </div>
          </div>
          <div className="flex flex-col justify-center items-center">
            <button className="button" type="submit">
              {!isSubmitting ? (
                <FaSave size={20} />
              ) : (
                <CgSpinner className="animate-spin" size={20} />
              )}
              <span className="text-sm font-bold uppercase">Save</span>
            </button>
          </div>
        </motion.form>
      ) : null}
    </AnimatePresence>
  );
};

const Verification = ({ phase, closeFloating, dispatch }) => {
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
        code: yup
          .string()
          .typeError("This code is invalid!")
          .required("You must enter your code!")
          .test(
            "no-spaces",
            "You must enter your code!",
            (value) => value && !value.includes(" ")
          ),
      })
    ),
  });
  const [isResendingEmail, setResendingEmail] = useState(false);

  const onVerification = async (details) => {
    const data = await confirmEditPassword(details.code);
    const success = data.success;
    const error = data.error;
    if (success) {
      clearErrors();
      localStorage.setItem("authToken", data.authToken);
      axios.defaults.headers.common.Authorization = data.authToken;
      updateUser(dispatch, { passwordLength: data.passwordLength });
      closeFloating();
      sendAlert(
        dispatch,
        "SUCCESS",
        "Your password has been successfully edited!",
        3
      );
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "Email edit confirmation not found") {
        setError("code", { type: "custom" }, { shouldFocus: true });
        sendAlert(dispatch, "ERROR", "This code has expired!", 5);
        return;
      }
      if (errorMessage === "Invalid code") {
        setError("code", { type: "custom" }, { shouldFocus: true });
        sendAlert(dispatch, "ERROR", "This code is wrong!", 5);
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

  const handleResendVerificationEmail = async () => {
    setResendingEmail(true);
    const data = await resendConfirmEditPasswordEmail();
    setResendingEmail(false);
    const success = data.success;
    const error = data.error;
    if (success) {
      sendAlert(
        dispatch,
        "SUCCESS",
        "We have resent your verification email!",
        5
      );
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "Resend email cooldown not expired") {
        sendAlert(dispatch, "ERROR", "You must wait one more moment!", 3);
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
    <AnimatePresence>
      {phase === "VERIFICATION" ? (
        <motion.form
          className="flex flex-col space-y-4"
          onSubmit={handleSubmit(onVerification)}
          initial={{ x: -500 }}
          animate={{ x: 0 }}
        >
          <div className="flex justify-center items-center space-x-2">
            <FaKeycdn size={30} />
            <h3 className="text-2xl font-bold uppercase line-clamp-1 break-all">
              Verification
            </h3>
          </div>
          <div className="flex flex-col space-y-2">
            <div
              className={`flex flex-col space-y-1 ${
                touchedFields.code || isSubmitted
                  ? !errors.code
                    ? "text-green-500"
                    : "text-red-500"
                  : ""
              } duration-300`}
            >
              <span className="text-sm font-semibold">Code</span>
              <div className="flex items-center space-x-2 px-3 py-1 rounded-md shadow-card-1">
                <FaKeycdn size={22} />
                <input
                  className="w-[130px] xmsmx:w-[150px] xm:w-[195px] txms:w-[230px] outline-none rounded-none bg-transparent"
                  type="code"
                  {...register("code")}
                />
              </div>
              {(touchedFields.code || isSubmitted) && errors.code ? (
                <p className="text-xs font-semibold">{errors.code.message}</p>
              ) : null}
            </div>
            <button
              className={`text-sm font-semibold text-center ${
                isResendingEmail ? "opacity-70 cursor-not-allowed" : ""
              } duration-300`}
              onClick={handleResendVerificationEmail}
              disabled={isResendingEmail}
            >
              Resend verification email
            </button>
          </div>
          <div className="flex flex-col justify-center items-center">
            <button className="button" type="submit">
              {!isSubmitting ? (
                <BsFillKeyFill size={20} />
              ) : (
                <CgSpinner className="animate-spin" size={20} />
              )}
              <span className="text-sm font-bold uppercase">Verificate</span>
            </button>
          </div>
        </motion.form>
      ) : null}
    </AnimatePresence>
  );
};

const Password = ({ className, style, closeFloating }) => {
  const dispatch = useDispatch();
  const [phase, setPhase] = useState("EDIT");

  return (
    <div
      className={`flex items-center m-2 px-10 py-8 bg-white rounded-md shadow-card-1 overflow-hidden select-none ${className}`}
      style={{ ...style }}
    >
      <EditPassword phase={phase} setPhase={setPhase} dispatch={dispatch} />
      <Verification
        phase={phase}
        closeFloating={closeFloating}
        dispatch={dispatch}
      />
    </div>
  );
};

export default Password;
