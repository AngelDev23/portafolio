import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateMobilePanelMenu, updateFloating } from "../../../store/actions";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import useBreakpoint from "../../../hooks/useBreakpoint";
import { HiMenuAlt1 } from "react-icons/hi";
import { BsFillGearFill } from "react-icons/bs";
import { AiFillCamera, AiTwotoneEdit } from "react-icons/ai";

const Configuration = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const { avatar, username, email, passwordLength } = state.profile.user;
  const [password, setPassword] = useState();
  const [isHoveringMobilePanelMenuButton, setHoveringMobilePanelMenuButton] =
    useState(false);
  const isMobileBreakpoint = useBreakpoint(879, true);

  useEffect(() => {
    const password = [];
    for (let i = 0; i < passwordLength; i++) {
      password.push("•");
    }
    setPassword(password.join(""));
  }, [passwordLength]);

  const updateMobilePanelMenuOpen = () => {
    updateMobilePanelMenu(dispatch);
  };

  const openAvatarEdit = () => {
    updateFloating(dispatch, "USER_EDIT:AVATAR");
  };

  const openUsernameEdit = () => {
    updateFloating(dispatch, "USER_EDIT:USERNAME");
  };

  const openEditEmail = () => {
    updateFloating(dispatch, "USER_EDIT:EMAIL");
  };

  const openEditPassword = () => {
    updateFloating(dispatch, "USER_EDIT:PASSWORD");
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
          <BsFillGearFill size={30} />
          <h1 className="text-2xl font-bold uppercase">Configuration</h1>
        </div>
        <div className="flex flex-col items-center space-y-10">
          <div className="flex flex-col items-center space-y-2">
            <div className="flex flex-col items-center">
              <h3 className="font-bold">Avatar</h3>
              <span className="text-center -mt-1">Edit your avatar</span>
            </div>
            <div className="flex flex-col items-center space-y-3">
              <div className="relative shrink-0 w-[115px] h-[115px] bg-grey-300 rounded-full shadow-card-1">
                <Image
                  className="rounded-full object-cover"
                  src={avatar}
                  alt=""
                  fill
                />
              </div>
              <button className="button" onClick={openAvatarEdit}>
                <AiFillCamera size={20} />
                <span className="text-sm font-bold uppercase">Edit</span>
              </button>
            </div>
          </div>
          <div className="flex flex-col relative items-center space-y-2">
            <div className="flex flex-col items-center">
              <h3 className="font-bold">Username</h3>
              <span className="text-center line-clamp-1 break-all -mt-1">
                {username}
              </span>
              <button className="button mt-2" onClick={openUsernameEdit}>
                <AiTwotoneEdit size={20} />
                <span className="text-sm font-bold uppercase">Edit</span>
              </button>
            </div>
          </div>
          <div className="flex flex-col relative items-center space-y-2">
            <div className="flex flex-col items-center">
              <h3 className="font-bold">Email</h3>
              <span className="text-center line-clamp-1 break-all -mt-1">
                {email}
              </span>
              <button className="button mt-2" onClick={openEditEmail}>
                <AiTwotoneEdit size={20} />
                <span className="text-sm font-bold uppercase">Edit</span>
              </button>
            </div>
          </div>
          <div className="flex flex-col relative items-center space-y-2">
            <div className="flex flex-col items-center">
              <h3 className="font-bold">Password</h3>
              <span className="text-center line-clamp-1 break-all -mt-1">
                {password}
              </span>
              <button className="button mt-1" onClick={openEditPassword}>
                <AiTwotoneEdit size={20} />
                <span className="text-sm font-bold uppercase">Edit</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Configuration;
