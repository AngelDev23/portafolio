import { useDispatch } from "react-redux";
import { sendAlert } from "../../store/actions";
import { useRouter } from "next/router";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { sendDownloadReport } from "../../api/reports";
import { IoNewspaper } from "react-icons/io5";
import { MdOutlineStopScreenShare } from "react-icons/md";
import {
  RiVirusLine,
  RiCopyrightLine,
  RiFilePaper2Line,
  RiSendPlaneFill,
} from "react-icons/ri";
import { CgSpinner } from "react-icons/cg";

const DownloadReport = ({ className, style, closeFloating }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { download: uuid } = router.query;
  const {
    register,
    handleSubmit,
    watch,
    formState: { isSubmitting, errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(
      yup.object().shape({
        type: yup
          .string()
          .typeError("This report type is invalid!")
          .required("You must enter a report type!"),
        custom: yup
          .string()
          .typeError("Report is invalid!")
          .nullable()
          .optional()
          .when("type", {
            is: (value) => value === "OTHER",
            then: (rule) =>
              rule
                .required("You must enter a report!")
                .test(
                  "no-spaces",
                  "You must enter a report!",
                  (value) => !value || value.replace(/ /g, "")
                )
                .max(300, "Report must contain 300 characters or less!"),
          }),
      })
    ),
  });

  const onDownloadReport = async (details) => {
    details.uuid = uuid;
    if (details.type !== "OTHER") {
      delete details.custom;
    }
    const data = await sendDownloadReport(details);
    const success = data.success;
    const error = data.error;
    if (success) {
      closeFloating();
      sendAlert(
        dispatch,
        "SUCCESS",
        "Your report has been successfully submitted!",
        3
      );
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "Download report cooldown not expired") {
        sendAlert(
          dispatch,
          "ERROR",
          "You must wait before sending another report!",
          3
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
    <div
      className={`flex flex-col m-2 px-8 py-8 xsms:px-10 ms:px-12 ms:py-10 bg-white rounded-md shadow-card-1 select-none ${className}`}
      style={{ ...style }}
    >
      <form
        className="flex flex-col space-y-6"
        onSubmit={handleSubmit(onDownloadReport)}
      >
        <div className="flex items-center space-x-2">
          <IoNewspaper size={30} />
          <h3 className="text-2xl font-bold uppercase line-clamp-1 break-all">
            Report download
          </h3>
        </div>
        <div className="flex flex-col space-y-4">
          <div className="flex flex-col space-y-2">
            <label
              className={`flex items-center space-x-2 pl-4 pr-2 py-2 ${
                watch("type") === "INAPPROPRIATE_CONTENT"
                  ? "bg-red-400 bg-opacity-40"
                  : "hover:bg-red-400 hover:bg-opacity-40"
              } rounded-md shadow-card-1 cursor-pointer duration-300`}
              htmlFor="inappropriateContent"
            >
              <MdOutlineStopScreenShare size={23} />
              <span className="line-clamp-1 break-all">
                Inappropriate content
              </span>
              <input
                id="inappropriateContent"
                className="hidden"
                type="radio"
                value="INAPPROPRIATE_CONTENT"
                {...register("type")}
              />
            </label>
            <label
              className={`flex items-center space-x-2 pl-4 pr-2 py-2 ${
                watch("type") === "VIRUS_CONTENT"
                  ? "bg-purple-500 bg-opacity-40"
                  : "hover:bg-purple-500 hover:bg-opacity-40"
              } rounded-md shadow-card-1 cursor-pointer duration-300`}
              htmlFor="virusContent"
            >
              <RiVirusLine size={23} />
              <span className="line-clamp-1 break-all">Virus content</span>
              <input
                id="virusContent"
                className="hidden"
                type="radio"
                value="VIRUS_CONTENT"
                {...register("type")}
              />
            </label>
            <label
              className={`flex items-center space-x-2 pl-4 pr-2 py-2 ${
                watch("type") === "COPYRIGHTED_CONTENT"
                  ? "bg-light-green-500 bg-opacity-40"
                  : "hover:bg-light-green-500 hover:bg-opacity-40"
              } rounded-md shadow-card-1 cursor-pointer duration-300`}
              htmlFor="copyrightedContent"
            >
              <RiCopyrightLine size={23} />
              <span className="line-clamp-1 break-all">
                Copyrighted content
              </span>
              <input
                id="copyrightedContent"
                className="hidden"
                type="radio"
                value="COPYRIGHTED_CONTENT"
                {...register("type")}
              />
            </label>
            <label
              className={`flex items-center space-x-2 pl-4 pr-2 py-2 ${
                watch("type") === "OTHER"
                  ? "bg-cyan-400 bg-opacity-40"
                  : "hover:bg-cyan-400 hover:bg-opacity-40"
              } rounded-md shadow-card-1 cursor-pointer duration-300`}
              htmlFor="other"
            >
              <RiFilePaper2Line size={23} />
              <span className="line-clamp-1 break-all">Other</span>
              <input
                id="other"
                className="hidden"
                type="radio"
                value="OTHER"
                {...register("type")}
              />
            </label>
            {watch("type") === "OTHER" ? (
              <span className="rounded-md shadow-card-1">
                <textarea
                  className={`${
                    errors.custom ? "text-red-500" : ""
                  } w-full px-2 py-1 resize-none outline-none rounded-none bg-transparent duration-300`}
                  rows={4}
                  {...register("custom")}
                />
              </span>
            ) : null}
          </div>
          <button className="button" type="submit" disabled={isSubmitting}>
            {!isSubmitting ? (
              <RiSendPlaneFill size={20} />
            ) : (
              <CgSpinner className="animate-spin" size={20} />
            )}
            <span className="text-sm font-bold uppercase">Send</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default DownloadReport;
