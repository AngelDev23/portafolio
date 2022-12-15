import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { updateMobilePanelMenu, sendAlert } from "../../../../../store/actions";
import Image from "next/image";
import { useRouter } from "next/router";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { motion, AnimatePresence } from "framer-motion";
import Switch from "../../../../../components/utils/Switch";
import useBreakpoint from "../../../../../hooks/useBreakpoint";
import { getUser } from "../../../../../api/admin";
import { editUser } from "../../../../../api/admin";
import { HiMenuAlt1 } from "react-icons/hi";
import { AiFillEdit, AiFillCamera, AiFillSave } from "react-icons/ai";
import { CgSpinner } from "react-icons/cg";

const EditUser = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isRouterReady = router.isReady;
  const { uuid } = router.query;
  const [isLoading, setLoading] = useState(true);
  const [roles, setRoles] = useState();
  const [avatar, setAvatar] = useState("/");
  const {
    register,
    handleSubmit,
    watch,
    setError,
    clearErrors,
    reset,
    formState: { isSubmitting, isSubmitted, touchedFields, errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(
      yup.object().shape(
        {
          username: yup
            .string()
            .typeError("Username is invalid!")
            .nullable()
            .optional()
            .when("username", {
              is: (value) => value,
              then: (rule) =>
                rule
                  .test(
                    "no-spaces",
                    "Username is invalid!",
                    (value) => !value || !value.includes(" ")
                  )
                  .min(4, "Username must contain 4 characters or more!")
                  .max(16, "Username must contain 16 characters or less!"),
            }),
          email: yup
            .string()
            .typeError("Email is invalid!")
            .nullable()
            .optional()
            .email("Email is invalid!"),
          password: yup
            .string()
            .typeError("Password is invalid!")
            .nullable()
            .optional()
            .when("password", {
              is: (value) => value,
              then: (rule) =>
                rule
                  .test(
                    "no-spaces",
                    "You must enter a password!",
                    (value) => !value || value.replace(/ /g, "")
                  )
                  .min(6, "Password must contain 6 characters or more!")
                  .max(50, "Password must contain 50 characters or less!"),
            }),
        },
        [
          ["username", "username"],
          ["password", "password"],
        ]
      )
    ),
  });
  const [avatarFile, setAvatarFile] = useState();
  const [avatarFileName, setAvatarFileName] = useState();
  const avatarInputRef = useRef();
  const [rolesField, setRolesField] = useState({ staff: false, admin: false });
  const [isHoveringMobilePanelMenuButton, setHoveringMobilePanelMenuButton] =
    useState(false);
  const isMobileBreakpoint = useBreakpoint(879, true);

  useEffect(() => {
    if (isRouterReady) {
      router.prefetch("/panel/admin/users");
      (async () => {
        const data = await getUser(uuid);
        const success = data.success;
        const error = data.error;
        if (success) {
          const user = data.user;
          setAvatar(user.avatar);
          setRoles(user.roles);
          setRolesField({
            staff: user.roles.includes("STAFF"),
            admin: user.roles.includes("ADMIN"),
          });
          reset({ username: user.username, email: user.email });
          setLoading(false);
        }
        if (error) {
          sendAlert(
            dispatch,
            "ERROR",
            "An unexpected error has occurred, please try again!",
            5
          );
        }
      })();
    }
  }, [isRouterReady]);

  const onEditUser = async (details) => {
    const formData = new FormData();
    const username = details.username;
    const email = details.email;
    const password = details.password;
    const newRoles = [
      "USER",
      ...(rolesField.staff ? ["STAFF"] : []),
      ...(rolesField.admin ? ["ADMIN"] : []),
    ];
    const rolesEqual = JSON.stringify(newRoles) === JSON.stringify(roles);
    if (!avatarFile && !username && !email && !password && rolesEqual) {
      sendAlert(dispatch, "WARNING", "All fields are empty!", 3);
      return;
    }
    formData.append("uuid", uuid);
    if (avatarFile) {
      formData.append("avatar", avatarFile, avatarFileName);
    }
    if (username) {
      formData.append("username", username);
    }
    if (email) {
      formData.append("email", email);
    }
    if (password) {
      formData.append("password", password);
    }
    if (!rolesEqual) {
      formData.append("roles", roles);
    }
    const data = await editUser(formData);
    const success = data.success;
    const error = data.error;
    if (success) {
      clearErrors();
      router.push("/panel/admin/users");
      sendAlert(dispatch, "SUCCESS", "User has been successfully edited!", 3);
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

  const updateMobilePanelMenuOpen = () => {
    updateMobilePanelMenu(dispatch);
  };

  return (
    <div className="flex flex-col h-screen select-none">
      {isMobileBreakpoint ? (
        <div className="flex justify-between items-center space-x-4 px-4 py-2 bg-white shadow-md">
          <div className="flex items-center space-x-2">
            <div className="flex flex-col items-center relative">
              <button
                className="p-1.5 hover:bg-grey-300 rounded-full duration-300"
                onMouseEnter={() => setHoveringMobilePanelMenuButton(true)}
                onMouseLeave={() => setHoveringMobilePanelMenuButton(false)}
                onClick={updateMobilePanelMenuOpen}
              >
                <HiMenuAlt1 size={24} />
              </button>
              <AnimatePresence>
                {isHoveringMobilePanelMenuButton && !isMobileBreakpoint ? (
                  <motion.span
                    className="absolute z-30 min-w-max text-xs font-bold uppercase px-2 py-1 bg-default rounded-md shadow-md"
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 43, opacity: 1 }}
                    exit={{ y: 40, opacity: 0 }}
                    transition={{ type: "easeInOut" }}
                  >
                    Menu
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </div>
          </div>
        </div>
      ) : null}
      <div className="flex flex-col items-center space-y-8 h-full p-5 tm:p-10 overflow-y-auto">
        <div className="flex justify-center items-center space-x-2">
          {!isLoading ? (
            <>
              <AiFillEdit size={30} />
              <h1 className="text-2xl font-bold uppercase">Edit user</h1>
            </>
          ) : (
            <div className="w-[165px] h-[32px] bg-grey-300 rounded-sm animate-pulse" />
          )}
        </div>
        <form
          className="flex flex-col items-center space-y-10"
          onSubmit={handleSubmit(onEditUser)}
        >
          <div className="flex flex-col items-center space-y-2">
            <div className="flex flex-col items-center">
              {!isLoading ? (
                <h3 className="font-bold">Avatar</h3>
              ) : (
                <div className="w-[60px] h-[24px] bg-grey-300 rounded-sm animate-pulse" />
              )}
              {!isLoading ? (
                <span className="text-center -mt-1">Edit avatar</span>
              ) : (
                <div className="w-[110px] h-[24px] mt-1 bg-grey-300 rounded-sm animate-pulse" />
              )}
            </div>
            <div className="flex flex-col items-center space-y-3">
              {!isLoading ? (
                <div className="relative shrink-0 w-[115px] h-[115px] bg-grey-300 rounded-full shadow-card-1">
                  <Image
                    className="rounded-full object-cover"
                    src={avatar}
                    alt=""
                    fill
                  />
                </div>
              ) : (
                <div className="w-[115px] h-[115px] shrink-0 bg-grey-300 rounded-full animate-pulse" />
              )}
              {!isLoading ? (
                <button
                  className="button"
                  type="button"
                  onClick={() => avatarInputRef.current.click()}
                >
                  <AiFillCamera size={20} />
                  <span className="text-sm font-bold uppercase">Edit</span>
                  <input
                    className="hidden"
                    type="file"
                    onChange={() => {
                      const avatarFile = avatarInputRef.current.files[0];
                      if (avatarFile) {
                        const avatarType = avatarFile.type;
                        if (
                          avatarType !== "image/jpeg" &&
                          avatarType !== "image/jpg" &&
                          avatarType !== "image/png" &&
                          avatarType !== "image/webp" &&
                          avatarType !== "image/gif"
                        ) {
                          avatarInputRef.current.value =
                            avatarInputRef.current.defaultValue;
                          sendAlert(
                            dispatch,
                            "ERROR",
                            "This type of file is not allowed!",
                            3
                          );
                          return;
                        }
                        const avatarSize = avatarFile.size / 1024 / 1024;
                        if (avatarSize > 10) {
                          avatarInputRef.current.value =
                            avatarInputRef.current.defaultValue;
                          sendAlert(
                            dispatch,
                            "ERROR",
                            "This file is too big!",
                            3
                          );
                          return;
                        }
                        setAvatar(URL.createObjectURL(avatarFile));
                        setAvatarFile(avatarFile);
                        setAvatarFileName(avatarFile.name);
                      }
                    }}
                    ref={avatarInputRef}
                  />
                </button>
              ) : (
                <div className="w-[93px] h-[36px] bg-grey-300 rounded-full animate-pulse" />
              )}
            </div>
          </div>
          <div
            className={`flex flex-col relative items-center space-y-2 ${
              (touchedFields.username || isSubmitted) && watch("username")
                ? !errors.username
                  ? "text-green-500"
                  : "text-red-500"
                : ""
            } duration-300`}
          >
            <div className="flex flex-col items-center">
              {!isLoading ? (
                <h3 className="font-bold">Username</h3>
              ) : (
                <div className="w-[85px] h-[24px] bg-grey-300 rounded-sm animate-pulse" />
              )}
              {!isLoading ? (
                <span className="text-center -mt-1">Edit username</span>
              ) : (
                <div className="w-[120px] h-[24px] mt-1 bg-grey-300 rounded-sm animate-pulse" />
              )}
            </div>
            {!isLoading ? (
              <>
                <div className="px-2 py-1 rounded-md shadow-card-1">
                  <input
                    className="w-[200px] xsms:w-[250px] sm:w-[350px] outline-none rounded-none bg-transparent"
                    type="username"
                    {...register("username")}
                  />
                </div>
                {(touchedFields.username || isSubmitted) && errors.username ? (
                  <p className="absolute -bottom-5 min-w-max text-xs font-semibold text-center">
                    {errors.username.message}
                  </p>
                ) : null}
              </>
            ) : (
              <div className="w-[366px] h-[32px] bg-grey-300 rounded-md animate-pulse" />
            )}
          </div>
          <div
            className={`flex flex-col relative items-center space-y-2 ${
              (touchedFields.email || isSubmitted) && watch("email")
                ? !errors.email
                  ? "text-green-500"
                  : "text-red-500"
                : ""
            } duration-300`}
          >
            <div className="flex flex-col items-center">
              {!isLoading ? (
                <h3 className="font-bold">Email</h3>
              ) : (
                <div className="w-[80px] h-[24px] bg-grey-300 rounded-sm animate-pulse" />
              )}
              {!isLoading ? (
                <span className="text-center -mt-1">Edit email</span>
              ) : (
                <div className="w-[110px] h-[24px] mt-1 bg-grey-300 rounded-sm animate-pulse" />
              )}
            </div>
            {!isLoading ? (
              <>
                <div className="px-2 py-1 rounded-md shadow-card-1">
                  <input
                    className="w-[200px] xsms:w-[250px] sm:w-[350px] outline-none rounded-none bg-transparent"
                    type="email"
                    {...register("email")}
                  />
                </div>
                {(touchedFields.email || isSubmitted) && errors.email ? (
                  <p className="absolute -bottom-5 min-w-max text-xs font-semibold text-center">
                    {errors.email.message}
                  </p>
                ) : null}
              </>
            ) : (
              <div className="w-[366px] h-[32px] bg-grey-300 rounded-md animate-pulse" />
            )}
          </div>
          <div
            className={`flex flex-col relative items-center space-y-2 ${
              (touchedFields.password || isSubmitted) && watch("password")
                ? !errors.password
                  ? "text-green-500"
                  : "text-red-500"
                : ""
            } duration-300`}
          >
            <div className="flex flex-col items-center">
              {!isLoading ? (
                <h3 className="font-bold">Password</h3>
              ) : (
                <div className="w-[85px] h-[24px] bg-grey-300 rounded-sm animate-pulse" />
              )}
              {!isLoading ? (
                <span className="text-center -mt-1">Edit password</span>
              ) : (
                <div className="w-[120px] h-[24px] mt-1 bg-grey-300 rounded-sm animate-pulse" />
              )}
            </div>
            {!isLoading ? (
              <>
                <div className="px-2 py-1 rounded-md shadow-card-1">
                  <input
                    className="w-[200px] xsms:w-[250px] sm:w-[350px] outline-none rounded-none bg-transparent"
                    type="password"
                    {...register("password")}
                  />
                </div>
                {(touchedFields.password || isSubmitted) && errors.password ? (
                  <p className="absolute -bottom-5 min-w-max text-xs font-semibold text-center">
                    {errors.password.message}
                  </p>
                ) : null}
              </>
            ) : (
              <div className="w-[366px] h-[32px] bg-grey-300 rounded-md animate-pulse" />
            )}
          </div>
          <div
            className={`flex flex-col relative items-center space-y-2 ${
              (touchedFields.roles || isSubmitted) && watch("roles")
                ? !errors.roles
                  ? "text-green-500"
                  : "text-red-500"
                : ""
            } duration-300`}
          >
            <div className="flex flex-col items-center">
              {!isLoading ? (
                <h3 className="font-bold">Roles</h3>
              ) : (
                <div className="w-[75px] h-[24px] bg-grey-300 rounded-sm animate-pulse" />
              )}
              {!isLoading ? (
                <span className="text-center -mt-1">Edit roles</span>
              ) : (
                <div className="w-[105px] h-[24px] mt-1 bg-grey-300 rounded-sm animate-pulse" />
              )}
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex flex-col items-center space-y-1">
                {!isLoading ? (
                  <span className="text-sm font-bold">Staff</span>
                ) : (
                  <div className="w-[35px] h-[20px] bg-grey-300 rounded-sm animate-pulse" />
                )}
                {!isLoading ? (
                  <Switch
                    active={rolesField.staff}
                    onClick={() => {
                      if (!rolesField.staff) {
                        setRolesField((roles) => {
                          roles.staff = true;
                          return { ...roles };
                        });
                      } else {
                        setRolesField((roles) => {
                          roles.staff = false;
                          return { ...roles };
                        });
                      }
                    }}
                  />
                ) : (
                  <div className="w-[50px] h-[27px] mt-1 bg-grey-300 rounded-full animate-pulse" />
                )}
              </div>
              <div className="flex flex-col items-center space-y-1">
                {!isLoading ? (
                  <span className="text-sm font-bold">Admin</span>
                ) : (
                  <div className="w-[45px] h-[20px] bg-grey-300 rounded-sm animate-pulse" />
                )}
                {!isLoading ? (
                  <Switch
                    active={rolesField.admin}
                    onClick={() => {
                      if (!rolesField.admin) {
                        setRolesField((roles) => {
                          roles.admin = true;
                          return { ...roles };
                        });
                      } else {
                        setRolesField((roles) => {
                          roles.admin = false;
                          return { ...roles };
                        });
                      }
                    }}
                  />
                ) : (
                  <div className="w-[50px] h-[27px] mt-1 bg-grey-300 rounded-full animate-pulse" />
                )}
              </div>
            </div>
          </div>
          {!isLoading ? (
            <button className="button" type="submit" disabled={isSubmitting}>
              {!isSubmitting ? (
                <AiFillSave size={20} />
              ) : (
                <CgSpinner className="animate-spin" size={20} />
              )}
              <span className="text-sm font-bold uppercase">Save changes</span>
            </button>
          ) : (
            <div className="w-[170px] h-[36px] bg-grey-300 rounded-full animate-pulse" />
          )}
        </form>
      </div>
    </div>
  );
};

export default EditUser;
