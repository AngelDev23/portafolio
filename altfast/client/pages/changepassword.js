import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  updateLogged,
  updateChangingPassword,
  sendAlert,
} from "../store/actions";
import Image from "next/image";
import { useRouter } from "next/router";
import axios from "axios";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { changePassword } from "../api/auth";
import { MdPassword } from "react-icons/md";
import { RiLockPasswordLine } from "react-icons/ri";
import { CgSpinner } from "react-icons/cg";

const ChangePassword = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isChangingPassword = state.profile.changingPassword.active;
  const email = state.profile.changingPassword.email;
  const code = state.profile.changingPassword.code;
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

  useEffect(() => {
    if (!isChangingPassword) {
      router.push("/login");
    }
  }, []);

  const onChangePassword = async (details) => {
    const password = details.password;
    const data = await changePassword({
      email: email,
      code: code,
      password: password,
    });
    const success = data.success;
    const error = data.error;
    if (success) {
      const authToken = data.authToken;
      const user = data.user;
      localStorage.setItem("authToken", authToken);
      axios.defaults.headers.common.Authorization = authToken;
      updateLogged(dispatch, user);
      await router.push("/panel");
      updateChangingPassword(dispatch);
      sendAlert(dispatch, "SUCCESS", "You have successfully logged in!", 3);
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "User not found") {
        await router.push("/");
        updateChangingPassword(dispatch);
        sendAlert(dispatch, "ERROR", "This user no longer exists!", 5);
        return;
      }
      if (errorMessage === "User not changing password") {
        await router.push("/");
        updateChangingPassword(dispatch);
        sendAlert(dispatch, "ERROR", "You are not changing your password!", 5);
        return;
      }
      if (
        errorMessage === "Verification not found" ||
        errorMessage === "Invalid code"
      ) {
        await router.push("/");
        updateChangingPassword(dispatch);
        sendAlert(
          dispatch,
          "ERROR",
          "The code has expired, please try again!",
          5
        );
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

  if (!isChangingPassword) {
    return null;
  }

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-r from-default to-default-300 select-none">
      <div className="flex flex-col flex-grow justify-center items-center mt-20">
        <form
          className="flex flex-col space-y-4 p-8 bg-white bg-opacity-50 rounded-md shadow-md"
          onSubmit={handleSubmit(onChangePassword)}
        >
          <div className="flex justify-center items-center space-x-2">
            <RiLockPasswordLine size={30} />
            <h3 className="text-2xl font-bold uppercase">Change</h3>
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
              <div className="flex items-center space-x-2 px-3 py-1 bg-white bg-opacity-70 rounded-md">
                <MdPassword size={22} />
                <input
                  className="w-[130px] xmsmx:w-[150px] xm:w-[195px] txms:w-[230px] outline-none rounded-none bg-transparent"
                  type="password"
                  {...register("password")}
                />
              </div>
              {(touchedFields.password || isSubmitted) &&
              errors.password &&
              errors.password.message ? (
                <p className="text-xs font-semibold">
                  {errors.password.message}
                </p>
              ) : null}
            </div>
          </div>
          <div className="flex justify-center items-center">
            <button className="button" type="submit" disabled={isSubmitting}>
              {!isSubmitting ? (
                <RiLockPasswordLine size={20} />
              ) : (
                <CgSpinner className="animate-spin" size={20} />
              )}
              <span className="text-sm font-bold uppercase">Change</span>
            </button>
          </div>
        </form>
      </div>
      <div className="relative w-full h-[100px] mt-6">
        <Image
          className="rotate-180"
          src="/svgs/curveseparator2.svg"
          alt=""
          fill
        />
      </div>
    </div>
  );
};

export default ChangePassword;
