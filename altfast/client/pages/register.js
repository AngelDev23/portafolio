import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateVerificating, sendAlert } from "../store/actions";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { register as registerApi } from "../api/auth";
import { AiOutlineUserAdd, AiOutlineUser } from "react-icons/ai";
import { FaUserEdit } from "react-icons/fa";
import { IoMail } from "react-icons/io5";
import { MdPassword } from "react-icons/md";
import { CgSpinner } from "react-icons/cg";

const Register = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isVerificating = state.profile.verificating.active;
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
        email: yup
          .string()
          .typeError("Your email is invalid!")
          .email("Your email is invalid!")
          .required("You must enter your email!"),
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
    if (isVerificating) {
      router.push("/verification");
      sendAlert(
        dispatch,
        "SUCCESS",
        "We have sent you a verification email!",
        5
      );
    }
  }, [isVerificating]);

  const onRegister = async (details) => {
    const data = await registerApi(details);
    const success = data.success;
    const error = data.error;
    if (success) {
      clearErrors();
      const email = details.email;
      updateVerificating(dispatch, "REGISTER", email);
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "Repeated username") {
        setError("username", { type: "custom" }, { shouldFocus: true });
        sendAlert(dispatch, "ERROR", "This username is already being used!", 5);
        return;
      }
      if (errorMessage === "Repeated email") {
        setError("email", { type: "custom" }, { shouldFocus: true });
        sendAlert(dispatch, "ERROR", "This email is already being used!", 5);
        return;
      }
      if (errorMessage === "Repeated information") {
        setError("username", { type: "custom" }, { shouldFocus: true });
        setError("email", { type: "custom" }, { shouldFocus: false });
        sendAlert(
          dispatch,
          "ERROR",
          "This username and email is already being used!",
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

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-r from-default to-default-300 select-none">
      <div className="flex flex-col flex-grow justify-center items-center mt-20">
        <form
          className="flex flex-col space-y-4 p-8 bg-white bg-opacity-50 rounded-md shadow-md"
          onSubmit={handleSubmit(onRegister)}
        >
          <div className="flex justify-center items-center space-x-2">
            <AiOutlineUserAdd size={30} />
            <h3 className="text-2xl font-bold uppercase">Register</h3>
          </div>
          <div className="flex flex-col space-y-2">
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
              <div className="flex items-center space-x-2 px-3 py-1 bg-white bg-opacity-70 rounded-md">
                <FaUserEdit size={22} />
                <input
                  className="w-[130px] xmsmx:w-[150px] xm:w-[195px] txms:w-[230px] outline-none rounded-none bg-transparent"
                  type="username"
                  {...register("username")}
                />
              </div>
              {(touchedFields.username || isSubmitted) &&
              errors.username &&
              errors.username.message ? (
                <p className="text-xs font-semibold">
                  {errors.username.message}
                </p>
              ) : null}
            </div>
            <div
              className={`flex flex-col space-y-1 ${
                touchedFields.email || isSubmitted
                  ? !errors.email
                    ? "text-green-500"
                    : "text-red-500"
                  : ""
              } duration-300`}
            >
              <span className="text-sm font-semibold">Email</span>
              <div className="flex items-center space-x-2 px-3 py-1 bg-white bg-opacity-70 rounded-md">
                <IoMail size={22} />
                <input
                  className="w-[130px] xmsmx:w-[150px] xm:w-[195px] txms:w-[230px] outline-none rounded-none bg-transparent"
                  type="email"
                  {...register("email")}
                />
              </div>
              {(touchedFields.email || isSubmitted) &&
              errors.email &&
              errors.email.message ? (
                <p className="text-xs font-semibold">{errors.email.message}</p>
              ) : null}
            </div>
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
          <div className="flex flex-col xm:flex-row justify-center items-center space-y-2 xm:space-x-2 xm:space-y-0">
            <Link className="button" href="/login" type="button">
              <AiOutlineUser size={20} />
              <span className="text-sm font-bold uppercase">Login</span>
            </Link>
            <button className="button" type="submit" disabled={isSubmitting}>
              {!isSubmitting ? (
                <AiOutlineUserAdd size={20} />
              ) : (
                <CgSpinner className="animate-spin" size={20} />
              )}
              <span className="text-sm font-bold uppercase">Register</span>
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

export default Register;
