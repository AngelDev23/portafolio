import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import {
  updateMobilePanelMenu,
  updateFloating,
  sendAlert,
} from "../../store/actions";
import { useRouter } from "next/router";
import Image from "next/image";
import useBreakpoint from "../../hooks/useBreakpoint";
import { motion, AnimatePresence } from "framer-motion";
import {
  getFiles,
  emptyTrash,
  recoverFoldersAndFiles,
  deleteFoldersAndFiles,
  recoverFolder,
  recoverFile,
  deleteFolder,
  deleteFile,
} from "../../api/files";
import {
  formatDate,
  checkImageFile,
  checkVideoFile,
  checkAudioFile,
} from "../../utils/utils";
import { HiMenuAlt1, HiClipboardList } from "react-icons/hi";
import { IoIosArrowBack, IoIosUndo } from "react-icons/io";
import {
  AiFillDelete,
  AiOutlineInfoCircle,
  AiOutlineDelete,
} from "react-icons/ai";
import { BsFillFileSpreadsheetFill } from "react-icons/bs";
import { MdDelete } from "react-icons/md";
import { GrUndo } from "react-icons/gr";
import { RiCheckboxBlankLine, RiCheckboxFill } from "react-icons/ri";
import { CgOptions, CgSpinner } from "react-icons/cg";
import {
  FcOpenedFolder,
  FcFile,
  FcImageFile,
  FcVideoFile,
  FcAudioFile,
} from "react-icons/fc";

const Folder = ({
  details,
  dispatch,
  router,
  setFolders,
  isSelectFiles,
  selectedFiles,
  updateSelectedFile,
}) => {
  const { uuid, name, clasification, createdAt, lastModified } = details;
  const [formattedDate] = useState(
    formatDate(
      createdAt
        ? Date.parse(createdAt)
        : lastModified
        ? Date.parse(lastModified)
        : null
    )
  );
  const [isOptionsMenu, setOptionsMenu] = useState(false);
  const optionsMenuButtonRef = useRef();
  const recoverButtonRef = useRef();
  const selectFolderButtonRef = useRef();
  const [isProcesing, setProcesing] = useState(false);

  const openFolder = (event) => {
    if (
      !isProcesing &&
      event.target !== optionsMenuButtonRef.current &&
      !optionsMenuButtonRef.current.contains(event.target) &&
      event.target !== recoverButtonRef.current &&
      !recoverButtonRef.current.contains(event.target) &&
      (!selectFolderButtonRef.current ||
        (event.target !== selectFolderButtonRef.current &&
          !selectFolderButtonRef.current.contains(event.target)))
    ) {
      if (!isSelectFiles) {
        router.push(`/panel/trash?folder=${uuid}`);
      } else {
        updateSelectedFile(uuid);
      }
    }
  };

  const updateOptionsMenu = () => {
    setOptionsMenu((isOptionsMenu) => !isOptionsMenu);
  };

  const handleOpenInformation = () => {
    updateFloating(dispatch, "INFORMATION", details);
  };

  const handleRecover = async () => {
    setProcesing(true);
    const data = await recoverFolder(uuid);
    const success = data.success;
    const error = data.error;
    if (success) {
      setFolders((folders) => folders.filter((folder) => folder.uuid !== uuid));
      setProcesing(false);
      sendAlert(
        dispatch,
        "SUCCESS",
        "Folder has been successfully recovered!",
        3
      );
    }
    if (error) {
      setProcesing(false);
      sendAlert(
        dispatch,
        "ERROR",
        "An unexpected error has occurred, please try again!",
        5
      );
    }
  };

  const handleDelete = async () => {
    setProcesing(true);
    const data = await deleteFolder(uuid, "PERMANENT");
    const success = data.success;
    const error = data.error;
    if (success) {
      setFolders((folders) => folders.filter((folder) => folder.uuid !== uuid));
      sendAlert(
        dispatch,
        "SUCCESS",
        "Folder has been successfully deleted!",
        3
      );
    }
    if (error) {
      setProcesing(false);
      sendAlert(
        dispatch,
        "ERROR",
        "An unexpected error has occurred, please try again!",
        5
      );
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleClick);
    return () => {
      document.removeEventListener("click", handleClick);
    };
  }, [isOptionsMenu]);

  const handleClick = (event) => {
    if (
      isOptionsMenu &&
      event.target !== optionsMenuButtonRef.current &&
      optionsMenuButtonRef.current &&
      event.target !== optionsMenuButtonRef.current.firstChild &&
      !optionsMenuButtonRef.current.firstChild.contains(event.target)
    ) {
      setOptionsMenu(false);
    }
  };

  return (
    <div className="flex flex-col relative">
      <div
        className={`flex justify-between items-center space-x-4 px-2 py-1 hover:bg-grey-300 duration-300 ${
          !isProcesing ? "cursor-pointer" : ""
        }`}
        onClick={openFolder}
      >
        <div className="flex items-center space-x-2">
          <FcOpenedFolder size={24} />
          <h5 className="text-sm font-bold line-clamp-1 break-all">{name}</h5>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold line-clamp-1 break-all">{`${
            createdAt ? "Created " : lastModified ? "Modified " : ""
          } ${formattedDate}`}</span>
          <div className="flex items-center space-x-1">
            {!isProcesing ? (
              <>
                <button
                  className="p-1.5 hover:bg-grey-400 rounded-full duration-300"
                  onClick={updateOptionsMenu}
                  disabled={isProcesing}
                  ref={optionsMenuButtonRef}
                >
                  <CgOptions size={20} />
                </button>
                <button
                  className="p-1.5 hover:bg-grey-400 rounded-full duration-300"
                  onClick={handleRecover}
                  disabled={isProcesing}
                  ref={recoverButtonRef}
                >
                  <GrUndo size={20} />
                </button>
                {isSelectFiles ? (
                  <button
                    className="p-1.5 hover:bg-grey-400 rounded-full duration-300"
                    onClick={() => updateSelectedFile(uuid)}
                    disabled={isProcesing}
                    ref={selectFolderButtonRef}
                  >
                    {!selectedFiles.includes(uuid) ? (
                      <RiCheckboxBlankLine size={20} />
                    ) : (
                      <RiCheckboxFill size={20} />
                    )}
                  </button>
                ) : null}
              </>
            ) : (
              <CgSpinner className="m-1.5 animate-spin" size={20} />
            )}
          </div>
        </div>
      </div>
      <AnimatePresence>
        {isOptionsMenu ? (
          <motion.div
            className={`flex flex-col absolute top-5 ${
              !isSelectFiles ? "right-[84px]" : "right-[120px]"
            } w-[200px] bg-white rounded-md shadow-card-1 z-10`}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: -8, opacity: 1 }}
            exit={{ y: 10, opacity: 0 }}
            transition={{ type: "easeInOut", duration: 0.25 }}
          >
            <button
              className="flex items-center space-x-2 px-4 py-2 hover:bg-grey-200 duration-300"
              onClick={handleOpenInformation}
              disabled={isProcesing}
            >
              <AiOutlineInfoCircle size={18} />
              <span className="text-xs font-bold uppercase">Information</span>
            </button>
            <button
              className="flex items-center space-x-2 px-4 py-2 hover:bg-grey-200 duration-300"
              onClick={handleRecover}
              disabled={isProcesing}
            >
              <GrUndo size={18} />
              <span className="text-xs font-bold uppercase">Recover</span>
            </button>
            <button
              className="flex items-center space-x-2 px-4 py-2 hover:bg-grey-200 duration-300"
              onClick={handleDelete}
              disabled={isProcesing}
            >
              <AiOutlineDelete size={18} />
              <span className="text-xs font-bold uppercase">Delete</span>
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
};

const File = ({
  details,
  dispatch,
  setFiles,
  isSelectFiles,
  selectedFiles,
  updateSelectedFile,
}) => {
  const { uuid, name, mimetype, createdAt, lastModified } = details;
  const [formattedDate] = useState(
    formatDate(
      createdAt
        ? Date.parse(createdAt)
        : lastModified
        ? Date.parse(lastModified)
        : null
    )
  );
  const isImageFile = checkImageFile(mimetype);
  const isVideoFile = checkVideoFile(mimetype);
  const isAudioFile = checkAudioFile(mimetype);
  const [isOptionsMenu, setOptionsMenu] = useState(false);
  const optionsMenuButtonRef = useRef();
  const recoverButtonRef = useRef();
  const selectFileButtonRef = useRef();
  const [isProcesing, setProcesing] = useState(false);

  const selectFile = (event) => {
    if (
      !isProcesing &&
      isSelectFiles &&
      event.target !== optionsMenuButtonRef.current &&
      !optionsMenuButtonRef.current.contains(event.target) &&
      event.target !== recoverButtonRef.current &&
      !recoverButtonRef.current.contains(event.target) &&
      (!selectFileButtonRef.current ||
        (event.target !== selectFileButtonRef.current &&
          !selectFileButtonRef.current.contains(event.target)))
    ) {
      updateSelectedFile(uuid);
    }
  };

  const updateOptionsMenu = () => {
    setOptionsMenu((isOptionsMenu) => !isOptionsMenu);
  };

  const handleOpenInformation = () => {
    updateFloating(dispatch, "INFORMATION", details);
  };

  const handleRecover = async () => {
    setProcesing(true);
    const data = await recoverFile(uuid);
    const success = data.success;
    const error = data.error;
    if (success) {
      setFiles((files) => files.filter((file) => file.uuid !== uuid));
      setProcesing(false);
      sendAlert(
        dispatch,
        "SUCCESS",
        "File has been successfully recovered!",
        3
      );
    }
    if (error) {
      setProcesing(false);
      sendAlert(
        dispatch,
        "ERROR",
        "An unexpected error has occurred, please try again!",
        5
      );
    }
  };

  const handleDelete = async () => {
    setProcesing(true);
    const data = await deleteFile(uuid, "PERMANENT");
    const success = data.success;
    const error = data.error;
    if (success) {
      setFiles((files) => files.filter((file) => file.uuid !== uuid));
      sendAlert(dispatch, "SUCCESS", "File has been successfully deleted!", 3);
    }
    if (error) {
      setProcesing(false);
      sendAlert(
        dispatch,
        "ERROR",
        "An unexpected error has occurred, please try again!",
        5
      );
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleClick);
    return () => {
      document.removeEventListener("click", handleClick);
    };
  }, [isOptionsMenu]);

  const handleClick = (event) => {
    if (
      isOptionsMenu &&
      event.target !== optionsMenuButtonRef.current &&
      optionsMenuButtonRef.current &&
      event.target !== optionsMenuButtonRef.current.firstChild &&
      !optionsMenuButtonRef.current.firstChild.contains(event.target)
    ) {
      setOptionsMenu(false);
    }
  };

  return (
    <div className="flex flex-col relative">
      <div
        className={`flex justify-between items-center space-x-4 px-2 py-1 hover:bg-grey-300 duration-300 ${
          !isProcesing && isSelectFiles ? "cursor-pointer" : ""
        }`}
        onClick={selectFile}
      >
        <div className="flex items-center space-x-2">
          {isImageFile ? (
            <FcImageFile size={24} />
          ) : isVideoFile ? (
            <FcVideoFile size={24} />
          ) : isAudioFile ? (
            <FcAudioFile size={24} />
          ) : (
            <FcFile size={24} />
          )}
          <h5 className="text-sm font-bold line-clamp-1 break-all">{name}</h5>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold line-clamp-1 break-all">{`${
            createdAt ? "Created " : lastModified ? "Modified " : ""
          } ${formattedDate}`}</span>
          <div className="flex items-center space-x-1">
            {!isProcesing ? (
              <>
                <button
                  className="p-1.5 hover:bg-grey-400 rounded-full duration-300"
                  onClick={updateOptionsMenu}
                  disabled={isProcesing}
                  ref={optionsMenuButtonRef}
                >
                  <CgOptions size={20} />
                </button>
                <button
                  className="p-1.5 hover:bg-grey-400 rounded-full duration-300"
                  onClick={handleRecover}
                  disabled={isProcesing}
                  ref={recoverButtonRef}
                >
                  <GrUndo size={20} />
                </button>
                {isSelectFiles ? (
                  <button
                    className="p-1.5 hover:bg-grey-400 rounded-full duration-300"
                    onClick={() => updateSelectedFile(uuid)}
                    disabled={isProcesing}
                    ref={selectFileButtonRef}
                  >
                    {!selectedFiles.includes(uuid) ? (
                      <RiCheckboxBlankLine size={20} />
                    ) : (
                      <RiCheckboxFill size={20} />
                    )}
                  </button>
                ) : null}
              </>
            ) : (
              <CgSpinner className="m-1.5 animate-spin" size={20} />
            )}
          </div>
        </div>
      </div>
      <AnimatePresence>
        {isOptionsMenu ? (
          <motion.div
            className={`flex flex-col absolute top-5 ${
              !isSelectFiles ? "right-[84px]" : "right-[120px]"
            } w-[200px] bg-white rounded-md shadow-card-1 z-10`}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: -8, opacity: 1 }}
            exit={{ y: 10, opacity: 0 }}
            transition={{ type: "easeInOut", duration: 0.25 }}
          >
            <button
              className="flex items-center space-x-2 px-4 py-2 hover:bg-grey-200 duration-300"
              onClick={handleOpenInformation}
              disabled={isProcesing}
            >
              <AiOutlineInfoCircle size={18} />
              <span className="text-xs font-bold uppercase">Information</span>
            </button>
            <button
              className="flex items-center space-x-2 px-4 py-2 hover:bg-grey-200 duration-300"
              onClick={handleRecover}
              disabled={isProcesing}
            >
              <GrUndo size={18} />
              <span className="text-xs font-bold uppercase">Recover</span>
            </button>
            <button
              className="flex items-center space-x-2 px-4 py-2 hover:bg-grey-200 duration-300"
              onClick={handleDelete}
              disabled={isProcesing}
            >
              <AiOutlineDelete size={18} />
              <span className="text-xs font-bold uppercase">Delete</span>
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
};

const Trash = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isRouterReady = router.isReady;
  const { folder } = router.query;
  const [isLoading, setLoading] = useState(true);
  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);
  const [parentFolder, setParentFolder] = useState();
  const [isSelectFiles, setSelectFiles] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isProcesing, setProcesing] = useState(false);
  const [isHoveringMobilePanelMenuButton, setHoveringMobilePanelMenuButton] =
    useState(false);
  const [isHoveringBackButton, setHoveringBackButton] = useState(false);
  const [isHoveringEmptyTrashButton, setHoveringEmptyTrashButton] =
    useState(false);
  const [isHoveringSelectFilesButton, setHoveringSelectFilesButton] =
    useState(false);
  const [
    isHoveringSelectFilesSelectAllButton,
    setHoveringSelectFilesSelectAllButton,
  ] = useState(false);
  const [
    isHoveringSelectFilesRecoverFilesButton,
    setHoveringSelectFilesRecoverFilesButton,
  ] = useState(false);
  const [
    isHoveringSelectFilesDeleteFilesButton,
    setHoveringSelectFilesDeleteFilesButton,
  ] = useState(false);
  const isMobileBreakpoint = useBreakpoint(879, true);

  useEffect(() => {
    if (isRouterReady) {
      (async () => {
        setLoading(true);
        setFolders([]);
        setFiles([]);
        setSelectFiles(false);
        const data = await getFiles(folder, true);
        const success = data.success;
        const error = data.error;
        if (success) {
          const folders = data.folders;
          const files = data.files;
          const parentFolder = data.parentFolder;
          setFolders(folders);
          setFiles(files);
          setParentFolder(parentFolder);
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
  }, [isRouterReady, folder]);

  const updateMobilePanelMenuOpen = () => {
    updateMobilePanelMenu(dispatch);
  };

  const back = () => {
    router.push(`/panel/trash${parentFolder ? `?folder=${parentFolder}` : ""}`);
  };

  const handleEmptyTrash = async () => {
    setSelectFiles(false);
    setSelectedFiles([]);
    setProcesing("EMPTY_TRASH");
    const data = await emptyTrash();
    const success = data.success;
    const error = data.error;
    if (success) {
      setFolders([]);
      setFiles([]);
      setProcesing(false);
      sendAlert(dispatch, "SUCCESS", "Trash has been successfully deleted!", 3);
    }
    if (error) {
      setProcesing(false);
      sendAlert(
        dispatch,
        "ERROR",
        "An unexpected error has occurred, please try again!",
        5
      );
    }
  };

  const updateSelectFiles = () => {
    setSelectFiles((isSelectFiles) => {
      if (isSelectFiles) {
        setSelectedFiles([]);
      }
      return !isSelectFiles;
    });
  };

  const updateSelectedFile = (uuid) => {
    setSelectedFiles((selectedFiles) => {
      if (!selectedFiles.includes(uuid)) {
        return [...selectedFiles, uuid];
      } else {
        return selectedFiles.filter((file) => file !== uuid);
      }
    });
  };

  const selectAll = () => {
    const allFiles = [
      ...folders.map((folder) => folder.uuid),
      ...files.map((file) => file.uuid),
    ];
    if (allFiles.length !== selectedFiles.length) {
      setSelectedFiles(allFiles);
    } else {
      setSelectedFiles([]);
    }
  };

  const handleRecoverFiles = async () => {
    if (selectedFiles.length === 0) {
      sendAlert(
        dispatch,
        "WARNING",
        "You have not selected any folder or file!",
        3
      );
      return;
    }
    setSelectFiles(false);
    setProcesing("RECOVER_FILES");
    const data = await recoverFoldersAndFiles(selectedFiles);
    const success = data.success;
    const error = data.error;
    if (success) {
      const isFolders = selectedFiles.some((folder) =>
        folders.map((folder) => folder.uuid).includes(folder)
      );
      const isFiles = selectedFiles.some((file) =>
        files.map((file) => file.uuid).includes(file)
      );
      const isMultiple = selectedFiles.length > 1;
      setFolders((folders) =>
        folders.filter((folder) => !selectedFiles.includes(folder.uuid))
      );
      setFiles((files) =>
        files.filter((file) => !selectedFiles.includes(file.uuid))
      );
      setSelectedFiles([]);
      setProcesing(false);
      sendAlert(
        dispatch,
        "SUCCESS",
        `${
          isFolders && isFiles
            ? "Folders and files"
            : isFolders
            ? `Folder${isMultiple ? "s" : ""}`
            : isFiles
            ? `File${isMultiple ? "s" : ""}`
            : null
        } ${
          (isFolders && isFiles) || isMultiple ? "have" : "has"
        } been recovered!`,
        3
      );
    }
    if (error) {
      setProcesing(false);
      sendAlert(
        dispatch,
        "ERROR",
        "An unexpected error has occurred, please try again!",
        5
      );
    }
  };

  const handleDeleteFiles = async () => {
    if (selectedFiles.length === 0) {
      sendAlert(
        dispatch,
        "WARNING",
        "You have not selected any folder or file!",
        3
      );
      return;
    }
    setSelectFiles(false);
    setProcesing("DELETE_FILES");
    const data = await deleteFoldersAndFiles(selectedFiles, "PERMANENT");
    const success = data.success;
    const error = data.error;
    if (success) {
      const isFolders = selectedFiles.some((folder) =>
        folders.map((folder) => folder.uuid).includes(folder)
      );
      const isFiles = selectedFiles.some((file) =>
        files.map((file) => file.uuid).includes(file)
      );
      const isMultiple = selectedFiles.length > 1;
      setFolders((folders) =>
        folders.filter((folder) => !selectedFiles.includes(folder.uuid))
      );
      setFiles((files) =>
        files.filter((file) => !selectedFiles.includes(file.uuid))
      );
      setSelectedFiles([]);
      setProcesing(false);
      sendAlert(
        dispatch,
        "SUCCESS",
        `${
          isFolders && isFiles
            ? "Folders and files"
            : isFolders
            ? `Folder${isMultiple ? "s" : ""}`
            : isFiles
            ? `File${isMultiple ? "s" : ""}`
            : null
        } ${(isFolders && isFiles) || isMultiple ? "have" : "has"} been 
        permanently deleted!`,
        3
      );
    }
    if (error) {
      setSelectedFiles([]);
      setProcesing(false);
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
      <div className="flex justify-between items-center space-x-4 px-4 py-2 bg-white shadow-md">
        <div className="flex items-center space-x-2">
          {isMobileBreakpoint ? (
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
          ) : null}
          {folder ? (
            <div className="flex flex-col items-center relative">
              <button
                className="p-1.5 hover:bg-grey-300 rounded-full duration-300"
                onClick={back}
                onMouseEnter={() => setHoveringBackButton(true)}
                onMouseLeave={() => setHoveringBackButton(false)}
                disabled={isLoading}
              >
                <IoIosArrowBack size={24} />
              </button>
              <AnimatePresence>
                {isHoveringBackButton && !isMobileBreakpoint ? (
                  <motion.span
                    className="absolute z-30 min-w-max text-xs font-bold uppercase px-2 py-1 bg-default rounded-md shadow-md"
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 43, opacity: 1 }}
                    exit={{ y: 40, opacity: 0 }}
                    transition={{ type: "easeInOut" }}
                    disabled={isProcesing}
                  >
                    Back
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </div>
          ) : null}
          {isProcesing !== "EMPTY_TRASH" ? (
            <div className="flex flex-col items-center relative ">
              <button
                className="p-1.5 hover:bg-grey-300 rounded-full duration-300"
                onClick={handleEmptyTrash}
                onMouseEnter={() => setHoveringEmptyTrashButton(true)}
                onMouseLeave={() => setHoveringEmptyTrashButton(false)}
                disabled={isProcesing}
              >
                <MdDelete size={24} />
              </button>
              <AnimatePresence>
                {isHoveringEmptyTrashButton && !isMobileBreakpoint ? (
                  <motion.span
                    className="absolute z-30 min-w-max text-xs font-bold uppercase px-2 py-1 bg-default rounded-md shadow-md"
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 43, opacity: 1 }}
                    exit={{ y: 40, opacity: 0 }}
                    transition={{ type: "easeInOut" }}
                  >
                    Empty Trash
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </div>
          ) : (
            <CgSpinner className="animate-spin" size={24} />
          )}
          {isProcesing !== "RECOVER_FILES" && isProcesing !== "DELETE_FILES" ? (
            <div className="flex flex-col items-center relative">
              <button
                className="p-1.5 hover:bg-grey-300 rounded-full duration-300"
                onClick={updateSelectFiles}
                onMouseEnter={() => setHoveringSelectFilesButton(true)}
                onMouseLeave={() => setHoveringSelectFilesButton(false)}
                disabled={isLoading || isProcesing}
              >
                <HiClipboardList size={24} />
              </button>
              <AnimatePresence>
                {isHoveringSelectFilesButton && !isMobileBreakpoint ? (
                  <motion.span
                    className="absolute z-30 min-w-max text-xs font-bold uppercase px-2 py-1 bg-default rounded-md shadow-md"
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 43, opacity: 1 }}
                    exit={{ y: 40, opacity: 0 }}
                    transition={{ type: "easeInOut" }}
                  >
                    Select files
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </div>
          ) : (
            <CgSpinner className="animate-spin" size={24} />
          )}
        </div>
        {isSelectFiles ? (
          <div className="flex items-center space-x-2">
            <div className="flex flex-col items-center relative">
              <button
                className="p-1.5 hover:bg-grey-300 rounded-full duration-300"
                onClick={selectAll}
                onMouseEnter={() => setHoveringSelectFilesSelectAllButton(true)}
                onMouseLeave={() =>
                  setHoveringSelectFilesSelectAllButton(false)
                }
                disabled={isProcesing}
              >
                <BsFillFileSpreadsheetFill size={22} />
              </button>
              <AnimatePresence>
                {isHoveringSelectFilesSelectAllButton && !isMobileBreakpoint ? (
                  <motion.span
                    className="absolute z-30 min-w-max text-xs font-bold uppercase px-2 py-1 bg-default rounded-md shadow-md"
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 43, opacity: 1 }}
                    exit={{ y: 40, opacity: 0 }}
                    transition={{ type: "easeInOut" }}
                  >
                    Select all
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </div>
            <div className="flex flex-col items-center relative">
              <button
                className="p-1.5 hover:bg-grey-300 rounded-full duration-300"
                onClick={handleRecoverFiles}
                onMouseEnter={() =>
                  setHoveringSelectFilesRecoverFilesButton(true)
                }
                onMouseLeave={() =>
                  setHoveringSelectFilesRecoverFilesButton(false)
                }
                disabled={isProcesing}
              >
                <IoIosUndo size={22} />
              </button>
              <AnimatePresence>
                {isHoveringSelectFilesRecoverFilesButton &&
                !isMobileBreakpoint ? (
                  <motion.span
                    className="absolute z-30 min-w-max text-xs font-bold uppercase px-2 py-1 bg-default rounded-md shadow-md"
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 43, opacity: 1 }}
                    exit={{ y: 40, opacity: 0 }}
                    transition={{ type: "easeInOut" }}
                  >
                    Recover files
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </div>
            <div className="flex flex-col items-center relative">
              <button
                className="p-1.5 hover:bg-grey-300 rounded-full duration-300"
                onClick={handleDeleteFiles}
                onMouseEnter={() =>
                  setHoveringSelectFilesDeleteFilesButton(true)
                }
                onMouseLeave={() =>
                  setHoveringSelectFilesDeleteFilesButton(false)
                }
                disabled={isProcesing}
              >
                <AiFillDelete size={22} />
              </button>
              <AnimatePresence>
                {isHoveringSelectFilesDeleteFilesButton &&
                !isMobileBreakpoint ? (
                  <motion.span
                    className="absolute -right-3 z-30 min-w-max text-xs font-bold uppercase px-2 py-1 bg-default rounded-md shadow-md"
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 43, opacity: 1 }}
                    exit={{ y: 40, opacity: 0 }}
                    transition={{ type: "easeInOut" }}
                  >
                    Delete files
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </div>
          </div>
        ) : null}
      </div>
      <div className="flex flex-col h-full overflow-y-auto">
        {!isLoading ? (
          folders.length !== 0 || files.length !== 0 ? (
            <>
              {folders
                .sort((firstEl, secondEl) =>
                  firstEl.name.localeCompare(secondEl.name)
                )
                .map((folder) => (
                  <Folder
                    details={folder}
                    dispatch={dispatch}
                    router={router}
                    setFolders={setFolders}
                    isSelectFiles={isSelectFiles}
                    selectedFiles={selectedFiles}
                    updateSelectedFile={updateSelectedFile}
                    key={folder.uuid}
                  />
                ))}
              {files
                .sort((firstEl, secondEl) =>
                  firstEl.name.localeCompare(secondEl.name)
                )
                .map((file) => (
                  <File
                    details={file}
                    dispatch={dispatch}
                    setFiles={setFiles}
                    isSelectFiles={isSelectFiles}
                    selectedFiles={selectedFiles}
                    updateSelectedFile={updateSelectedFile}
                    key={file.uuid}
                  />
                ))}
            </>
          ) : (
            <div className="flex flex-col justify-center items-center w-full h-full">
              <Image
                className="my-6"
                src="/svgs/illustration5.svg"
                alt=""
                width={280}
                height={280}
              />
              <span className="font-bold text-center">
                You don't have any folders or files here!
              </span>
            </div>
          )
        ) : (
          <div className="flex flex-col justify-center items-center w-full h-full">
            <CgSpinner className="animate-spin" size={35} />
          </div>
        )}
      </div>
    </div>
  );
};

export default Trash;
