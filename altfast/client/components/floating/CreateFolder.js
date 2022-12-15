import { useSelector, useDispatch } from "react-redux";
import { sendAlert, sendUpdate } from "../../store/actions";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { createFolder } from "../../api/files";
import { ImFolderOpen } from "react-icons/im";
import { BiRename } from "react-icons/bi";
import { CgSpinner } from "react-icons/cg";

const CreateFolder = ({ className, style, closeFloating }) => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const parent = state.app.floating.data?.parent;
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
        name: yup
          .string()
          .typeError("This name is invalid!")
          .required("You must enter a name!")
          .test(
            "no-spaces",
            "You must enter a name!",
            (value) => value && value.replace(/ /g, "")
          )
          .test("validate-name", "This name is invalid!", (value) =>
            value.match(
              /^[^\s^\x00-\x1f\\?*:"";<>|\/.][^\x00-\x1f\\?*:"";<>|\/]*[^\s^\x00-\x1f\\?*:"";<>|\/.]+$/
            )
          )
          .max(255, "The name must contain 255 characters or less!"),
      })
    ),
  });

  const onCreateFolder = async (details) => {
    if (parent) {
      details.parent = parent;
    }
    const data = await createFolder(details);
    const success = data.success;
    const error = data.error;
    if (success) {
      clearErrors();
      const folder = data.folder;
      sendUpdate(dispatch, { type: "CREATE_FOLDER", data: { folder: folder } });
      closeFloating();
      sendAlert(
        dispatch,
        "SUCCESS",
        "Folder has been successfully created!",
        3
      );
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "Repeated name") {
        setError("name", { type: "custom" }, { shouldFocus: true });
        sendAlert(dispatch, "ERROR", "This folder already exists!", 5);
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
      className={`flex flex-col px-12 py-8 bg-white rounded-md shadow-card-1 select-none ${className}`}
      style={{ ...style }}
    >
      <form
        className="flex flex-col space-y-4"
        onSubmit={handleSubmit(onCreateFolder)}
      >
        <div className="flex justify-center items-center space-x-2">
          <ImFolderOpen size={30} />
          <h3 className="text-2xl font-bold uppercase">Create folder</h3>
        </div>
        <div className="flex flex-col">
          <div
            className={`flex flex-col space-y-1 ${
              touchedFields.name || isSubmitted
                ? !errors.name
                  ? "text-green-500"
                  : "text-red-500"
                : ""
            } duration-300`}
          >
            <span className="text-sm font-semibold">Name</span>
            <div className="flex items-center space-x-2 px-3 py-1 rounded-md shadow-card-1">
              <BiRename size={22} />
              <input
                className="w-[130px] xmsmx:w-[150px] xm:w-[195px] txms:w-[230px] outline-none rounded-none bg-transparent"
                type="name"
                {...register("name")}
              />
            </div>
            {(touchedFields.name || isSubmitted) && errors.name ? (
              <p className="text-xs font-semibold">{errors.name.message}</p>
            ) : null}
          </div>
        </div>
        <div className="flex flex-col justify-center items-center">
          <button className="button" type="submit" disabled={isSubmitting}>
            {!isSubmitting ? (
              <ImFolderOpen size={20} />
            ) : (
              <CgSpinner className="animate-spin" size={20} />
            )}
            <span className="text-sm font-bold uppercase">Create folder</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateFolder;
