import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { updateMobilePanelMenu, sendAlert } from "../../../../../store/actions";
import { useRouter } from "next/router";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { motion, AnimatePresence } from "framer-motion";
import useBreakpoint from "../../../../../hooks/useBreakpoint";
import { getAnnouncement } from "../../../../../api/user";
import { editAnnouncement } from "../../../../../api/admin";
import { HiMenuAlt1 } from "react-icons/hi";
import { AiFillEdit, AiFillSave } from "react-icons/ai";
import { CgSpinner } from "react-icons/cg";

const EditAnnouncement = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isRouterReady = router.isReady;
  const { uuid } = router.query;
  const [isLoading, setLoading] = useState(true);
  const [details, setDetails] = useState({});
  const { title, announcement } = details;
  const {
    register,
    handleSubmit,
    watch,
    setError,
    clearErrors,
    formState: { isSubmitting, isSubmitted, touchedFields, errors },
  } = useForm({
    mode: "all",
    defaultValues: { title: title, announcement: announcement },
    resolver: yupResolver(
      yup.object().shape({
        title: yup
          .string()
          .typeError("Title is invalid!")
          .nullable()
          .optional()
          .when("title", {
            is: (value) => value,
            then: (rule) =>
              rule
                .test(
                  "no-spaces",
                  "You must enter a title!",
                  (value) => !value || value.replace(/ /g, "")
                )
                .min(5, "Title must contain 5 characters or more!")
                .max(100, "Title must contain 100 characters or less!"),
          }),
        announcement: yup
          .string()
          .typeError("Announcement is invalid!")
          .nullable()
          .optional()
          .when("announcement", {
            is: (value) => value,
            then: (rule) =>
              rule.test(
                "no-spaces",
                "You must enter an announcement!",
                (value) => !value || value.replace(/ /g, "")
              ),
          }),
      })
    ),
  });
  const [isHoveringMobilePanelMenuButton, setHoveringMobilePanelMenuButton] =
    useState(false);
  const isMobileBreakpoint = useBreakpoint(879, true);

  useEffect(() => {
    if (isRouterReady) {
      router.prefetch("/panel/admin/annoucements");
      (async () => {
        const data = await getAnnouncement(uuid);
        const success = data.success;
        const error = data.error;
        if (success) {
          const announcement = data.announcement;
          setDetails(announcement);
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

  const updateMobilePanelMenuOpen = () => {
    updateMobilePanelMenu(dispatch);
  };

  const onEditAnnouncement = async (details) => {
    if (!watch("title") && !watch("announcement")) {
      router.push("/panel/admin/annoucements");
      return;
    }
    const data = await editAnnouncement(details);
    const success = data.succes;
    const error = data.error;
    if (success) {
      clearErrors();
      router.push("/panel/admin/annoucements");
      sendAlert(
        dispatch,
        "SUCCESS",
        "Announcement has been successfully edited!",
        3
      );
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "Repeated title") {
        setError("title", { type: "custom" }, { shouldFocus: true });
        sendAlert(dispatch, "ERROR", "Title is already being used!", 5);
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
              <h1 className="text-2xl font-bold uppercase">
                Edit announcement
              </h1>
            </>
          ) : (
            <div className="w-[310px] h-[32px] bg-grey-300 rounded-sm animate-pulse" />
          )}
        </div>
        <form
          className="flex flex-col items-center space-y-10"
          onSubmit={handleSubmit(onEditAnnouncement)}
        >
          <div
            className={`flex flex-col relative items-center space-y-2 ${
              (touchedFields.title || isSubmitted) && watch("title")
                ? !errors.title
                  ? "text-green-500"
                  : "text-red-500"
                : ""
            } duration-300`}
          >
            <div className="flex flex-col items-center">
              {!isLoading ? (
                <h3 className="font-bold">Title</h3>
              ) : (
                <div className="w-[75px] h-[24px] bg-grey-300 rounded-sm animate-pulse" />
              )}
              {!isLoading ? (
                <span className="text-center -mt-1">
                  Edit announcement title
                </span>
              ) : (
                <div className="w-[175px] h-[24px] mt-1 bg-grey-300 rounded-sm animate-pulse" />
              )}
            </div>
            {!isLoading ? (
              <>
                <div className="px-2 py-1 rounded-md shadow-card-1">
                  <input
                    className="w-[200px] xsms:w-[250px] sm:w-[350px] outline-none rounded-none bg-transparent"
                    type="title"
                    {...register("title")}
                  />
                </div>
                {(touchedFields.title || isSubmitted) && errors.title ? (
                  <p className="absolute -bottom-5 min-w-max text-xs font-semibold text-center">
                    {errors.title.message}
                  </p>
                ) : null}
              </>
            ) : (
              <div className="w-[200px] xsms:w-[250px] sm:w-[350px] h-[32px] bg-grey-300 rounded-md animate-pulse" />
            )}
          </div>
          <div
            className={`flex flex-col relative items-center space-y-2 ${
              (touchedFields.announcement || isSubmitted) &&
              watch("announcement")
                ? !errors.announcement
                  ? "text-green-500"
                  : "text-red-500"
                : ""
            } duration-300`}
          >
            <div className="flex flex-col items-center">
              {!isLoading ? (
                <h3 className="font-bold">Announcement</h3>
              ) : (
                <div className="w-[117px] h-[24px] bg-grey-300 rounded-sm animate-pulse" />
              )}
              {!isLoading ? (
                <span className="text-center -mt-1">
                  Edit announcement body
                </span>
              ) : (
                <div className="w-[185px] h-[24px] mt-1 bg-grey-300 rounded-sm animate-pulse" />
              )}
            </div>
            {!isLoading ? (
              <>
                <div className="rounded-md shadow-card-1">
                  <textarea
                    className="w-[230px] xsms:w-[265px] ms:w-[320px] xmstx:w-[350px] sm:w-[450px] smdt:w-[550px] lgxmd:w-[450px] lmd:w-[550px] h-[300px] px-2 py-1 resize-none outline-none rounded-none bg-transparent"
                    {...register("announcement")}
                  />
                </div>
                {(touchedFields.announcement || isSubmitted) &&
                errors.announcement ? (
                  <p className="absolute -bottom-5 min-w-max text-xs font-semibold text-center">
                    {errors.announcement.message}
                  </p>
                ) : null}
              </>
            ) : (
              <div className="w-[230px] xsms:w-[265px] ms:w-[320px] xmstx:w-[350px] sm:w-[450px] smdt:w-[550px] lgxmd:w-[450px] lmd:w-[550px] h-[300px] bg-grey-300 rounded-md animate-pulse" />
            )}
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
            <div className="w-[170px] h-[36px] mt-1 bg-grey-300 rounded-full animate-pulse" />
          )}
        </form>
      </div>
    </div>
  );
};

export default EditAnnouncement;
