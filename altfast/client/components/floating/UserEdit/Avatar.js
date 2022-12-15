import { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateUser, sendAlert } from "../../../store/actions";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { editUser } from "../../../api/user";
import { BsCameraFill } from "react-icons/bs";
import { FaSave } from "react-icons/fa";
import { CgSpinner } from "react-icons/cg";

const Avatar = ({ className, style, closeFloating }) => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const [avatar, setAvatar] = useState("/");
  const [avatarFile, setAvatarFile] = useState();
  const [avatarFileName, setAvatarFileName] = useState();
  const avatarInputRef = useRef();
  const [isSubmitting, setSubmitting] = useState(false);
  const [isHoveringAvatarEdit, setHoveringAvatarEdit] = useState(false);

  useEffect(() => {
    setAvatar(state.profile.user.avatar);
  }, []);

  const onAvatar = async () => {
    if (!avatarFile) {
      sendAlert(dispatch, "ERROR", "You must select an avatar!", 5);
      return;
    }
    setSubmitting(true);
    const formData = new FormData();
    formData.append("avatar", avatarFile, avatarFileName);
    const data = await editUser(formData);
    setSubmitting(false);
    const success = data.success;
    const error = data.error;
    if (success) {
      updateUser(dispatch, { avatar: avatar });
      closeFloating();
      sendAlert(
        dispatch,
        "SUCCESS",
        "Your avatar has been successfully edited!",
        3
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
    <div
      className={`flex flex-col items-center m-2 px-10 ms:px-14 tm:px-24 py-8 bg-white rounded-md shadow-card-1 select-none ${className}`}
      style={{ ...style }}
    >
      <div className="flex flex-col space-y-4">
        <div className="flex justify-center items-center space-x-2">
          <BsCameraFill size={30} />
          <h3 className="text-2xl font-bold uppercase line-clamp-1 break-all">
            Edit avatar
          </h3>
        </div>
        <div className="flex flex-col">
          <div className="flex flex-col items-center space-y-2">
            <div
              className="relative shrink-0 w-[115px] h-[115px] bg-grey-300 rounded-full shadow-card-1"
              onMouseEnter={() => setHoveringAvatarEdit(true)}
              onMouseLeave={() => setHoveringAvatarEdit(false)}
            >
              <Image
                className="rounded-full object-cover"
                src={avatar}
                alt=""
                fill
              />
              <AnimatePresence>
                {isHoveringAvatarEdit ? (
                  <motion.button
                    className="flex flex-col justify-center items-center absolute inset-0 p-4 bg-black bg-opacity-10 rounded-full"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => {
                      avatarInputRef.current.click();
                      setHoveringAvatarEdit(false);
                    }}
                  >
                    <span className="text-xs font-semibold text-center text-black uppercase">
                      Edit your avatar
                    </span>
                  </motion.button>
                ) : null}
              </AnimatePresence>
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
                      sendAlert(dispatch, "ERROR", "This file is too big!", 3);
                      return;
                    }
                    setAvatar(URL.createObjectURL(avatarFile));
                    setAvatarFile(avatarFile);
                    setAvatarFileName(avatarFile.name);
                  }
                }}
                ref={avatarInputRef}
              />
            </div>
            <span className="text-sm font-bold text-center line-clamp-1 break-all">
              {avatarFileName ? avatarFileName : "No file selected"}
            </span>
          </div>
        </div>
        <div className="flex flex-col justify-center items-center">
          <button className="button" onClick={onAvatar} disabled={isSubmitting}>
            {!isSubmitting ? (
              <FaSave size={20} />
            ) : (
              <CgSpinner className="animate-spin" size={20} />
            )}
            <span className="text-sm font-bold uppercase">Save</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Avatar;
