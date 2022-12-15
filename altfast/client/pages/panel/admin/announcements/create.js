import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { updateMobilePanelMenu, sendAlert } from "../../../../store/actions";
import { useRouter } from "next/router";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { motion, AnimatePresence } from "framer-motion";
import useBreakpoint from "../../../../hooks/useBreakpoint";
import { createAnnouncement } from "../../../../api/admin";
import { HiMenuAlt1 } from "react-icons/hi";
import { BsFillMegaphoneFill } from "react-icons/bs";
import { IoMdAddCircle } from "react-icons/io";
import { CgSpinner } from "react-icons/cg";

const CreateAnnouncement = () => {
  const dispatch = useDispatch();
  const router = useRouter();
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
        title: yup
          .string()
          .typeError("Title is invalid!")
          .required("You must enter a title!")
          .test(
            "no-spaces",
            "You must enter a title!",
            (value) => value && value.replace(/ /g, "")
          )
          .min(5, "Title must contain 5 characters or more!")
          .max(100, "Title must contain 100 characters or less!"),
        announcement: yup
          .string()
          .typeError("Announcement is invalid!")
          .required("You must enter an announcement!")
          .test(
            "no-spaces",
            "You must enter an announcement!",
            (value) => value && value.replace(/ /g, "")
          ),
      })
    ),
  });
  const [isHoveringMobilePanelMenuButton, setHoveringMobilePanelMenuButton] =
    useState(false);
  const isMobileBreakpoint = useBreakpoint(879, true);

  useEffect(() => {
    router.prefetch("/panel/admin/annoucements");
  }, []);

  const updateMobilePanelMenuOpen = () => {
    updateMobilePanelMenu(dispatch);
  };

  const onCreateAnnouncement = async (details) => {
    const data = await createAnnouncement(details);
    const success = data.success;
    const error = data.error;
    if (success) {
      clearErrors();
      router.push("/panel/admin/annoucements");
      sendAlert(
        dispatch,
        "SUCCESS",
        "Announcement has been successfully created!",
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
          <BsFillMegaphoneFill size={30} />
          <h1 className="text-2xl font-bold uppercase">Create announcement</h1>
        </div>
        <form
          className="flex flex-col items-center space-y-10"
          onSubmit={handleSubmit(onCreateAnnouncement)}
        >
          <div
            className={`flex flex-col relative items-center space-y-2 ${
              touchedFields.title || isSubmitted
                ? !errors.title
                  ? "text-green-500"
                  : "text-red-500"
                : ""
            } duration-300`}
          >
            <div className="flex flex-col items-center">
              <h3 className="font-bold">Title</h3>
              <span className="text-center -mt-1">Announcement title</span>
            </div>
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
          </div>
          <div
            className={`flex flex-col relative items-center space-y-2 ${
              touchedFields.announcement || isSubmitted
                ? !errors.announcement
                  ? "text-green-500"
                  : "text-red-500"
                : ""
            } duration-300`}
          >
            <div className="flex flex-col items-center">
              <h3 className="font-bold">Announcement</h3>
              <span className="text-center -mt-1">Announcement body</span>
            </div>
            <div className="rounded-md shadow-card-1">
              <textarea
                className="w-[230px] xsms:w-[265px] ms:w-[320px] xmstx:w-[350px] sm:w-[450px] smdt:w-[550px] lgxmd:w-[450px] lmd:w-[550px] h-[310px] px-2 py-1 resize-none outline-none rounded-none bg-transparent"
                {...register("announcement")}
              />
            </div>
            {(touchedFields.announcement || isSubmitted) &&
            errors.announcement ? (
              <p className="absolute -bottom-5 min-w-max text-xs font-semibold text-center">
                {errors.announcement.message}
              </p>
            ) : null}
          </div>
          <button className="button" type="submit" disabled={isSubmitting}>
            {!isSubmitting ? (
              <IoMdAddCircle size={20} />
            ) : (
              <CgSpinner className="animate-spin" size={20} />
            )}
            <span className="text-sm font-bold uppercase">Create</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateAnnouncement;
