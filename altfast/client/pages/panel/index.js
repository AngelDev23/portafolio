import { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  updateMobilePanelMenu,
  updateFloating,
  sendAlert,
} from "../../store/actions";
import Image from "next/image";
import { useRouter } from "next/router";
import useBreakpoint from "../../hooks/useBreakpoint";
import { motion, AnimatePresence } from "framer-motion";
import { CopyToClipboard } from "react-copy-to-clipboard";
import {
  getFiles,
  getFileDownloadToken,
  disableFoldersAndFilesLinks,
  deleteFoldersAndFiles,
  toggleFolderLink,
  toggleFileLink,
  deleteFolder,
  deleteFile,
} from "../../api/files";
import {
  formatDate,
  checkImageFile,
  checkVideoFile,
  checkAudioFile,
} from "../../utils/utils";
import {
  HiMenuAlt1,
  HiOutlineUpload,
  HiClipboardList,
  HiOutlineDownload,
} from "react-icons/hi";
import { IoIosArrowBack } from "react-icons/io";
import {
  RiFolderAddFill,
  RiCheckboxBlankLine,
  RiCheckboxFill,
} from "react-icons/ri";
import { BsFillFileSpreadsheetFill } from "react-icons/bs";
import { BiUnlink } from "react-icons/bi";
import { MdOutlineContentCopy, MdCloudUpload } from "react-icons/md";
import {
  AiFillDelete,
  AiOutlineInfoCircle,
  AiOutlineLink,
  AiOutlineDelete,
} from "react-icons/ai";
import { CgSpinner, CgOptions } from "react-icons/cg";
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
  const { uuid, name, clasification, banned, createdAt, lastModified } =
    details;
  const [link, setLink] = useState(details.link);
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
  const selectFolderButtonRef = useRef();
  const [isProcesing, setProcesing] = useState(false);

  const openFolder = (event) => {
    if (
      !isProcesing &&
      event.target !== optionsMenuButtonRef.current &&
      !optionsMenuButtonRef.current.contains(event.target) &&
      (!selectFolderButtonRef.current ||
        (event.target !== selectFolderButtonRef.current &&
          !selectFolderButtonRef.current.contains(event.target)))
    ) {
      if (!isSelectFiles) {
        router.push(`/panel?folder=${uuid}`);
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

  const handleToggleLink = async () => {
    setProcesing(true);
    const data = await toggleFolderLink(uuid);
    setProcesing(false);
    const success = data.success;
    const error = data.error;
    if (success) {
      const isLink = link;
      setLink(!isLink);
      sendAlert(
        dispatch,
        "SUCCESS",
        `Folder link has been successfully ${
          !isLink ? "enabled" : "disabled"
        }!`,
        3
      );
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "Folder is banned") {
        sendAlert(dispatch, "ERROR", "This folder is banned!", 5);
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

  const handleDownload = async () => {
    const authToken = localStorage.getItem("authToken");
    const data = await getFileDownloadToken(uuid, authToken);
    const success = data.success;
    const error = data.error;
    if (success) {
      const downloadToken = data.downloadToken;
      const downloadElement = document.createElement("a");
      downloadElement.href = `${process.env.DOWNLOAD_URL}/private/${downloadToken}/${uuid}`;
      downloadElement.download = `${name}.zip`;
      document.body.appendChild(downloadElement);
      downloadElement.click();
      document.body.removeChild(downloadElement);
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

  const handleDelete = async () => {
    setProcesing(true);
    const data = await deleteFolder(uuid, "TRASH");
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
                {!banned && isSelectFiles ? (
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
              !isSelectFiles ? "right-12" : "right-[84px]"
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
              className="flex items-center space-x-2 px-4 py-2 hover:bg-grey-200 border-y border-black/10 duration-300"
              onClick={handleToggleLink}
              disabled={isProcesing}
            >
              {!link ? <AiOutlineLink size={18} /> : <BiUnlink size={18} />}
              <span className="text-xs font-bold uppercase">
                {!link ? "Create" : "Disable"} link
              </span>
            </button>
            {link ? (
              !isProcesing ? (
                <CopyToClipboard
                  text={`${window.location.origin}/${uuid}`}
                  onCopy={() =>
                    sendAlert(
                      dispatch,
                      "SUCCESS",
                      "Folder download link has been successfully copied!",
                      3
                    )
                  }
                >
                  <button
                    className="flex items-center space-x-2 px-4 py-2 hover:bg-grey-200 duration-300"
                    disabled={isProcesing}
                  >
                    <MdOutlineContentCopy size={18} />
                    <span className="text-xs font-bold uppercase">
                      Copy link
                    </span>
                  </button>
                </CopyToClipboard>
              ) : (
                <button className="flex items-center space-x-2 px-4 py-2 hover:bg-grey-200 duration-300 cursor-default">
                  <MdOutlineContentCopy size={18} />
                  <span className="text-xs font-bold uppercase">Copy link</span>
                </button>
              )
            ) : null}
            <button
              className="flex items-center space-x-2 px-4 py-2 hover:bg-grey-200 duration-300"
              onClick={handleDownload}
              disabled={isProcesing}
            >
              <HiOutlineDownload size={18} />
              <span className="text-xs font-bold uppercase">Download</span>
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
  const { uuid, name, mimetype, banned, createdAt, lastModified } = details;
  const [link, setLink] = useState(details.link);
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
  const [isOptionsMenu, setOptionsMenu] = useState();
  const optionsMenuButtonRef = useRef();
  const selectFileButtonRef = useRef();
  const [isProcesing, setProcesing] = useState(false);

  const selectFile = (event) => {
    if (
      !isProcesing &&
      isSelectFiles &&
      event.target !== optionsMenuButtonRef.current &&
      !optionsMenuButtonRef.current.contains(event.target) &&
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

  const handleToggleLink = async () => {
    setProcesing(true);
    const data = await toggleFileLink(uuid);
    setProcesing(false);
    const success = data.success;
    const error = data.error;
    if (success) {
      const isLink = link;
      setLink(!isLink);
      sendAlert(
        dispatch,
        "SUCCESS",
        `File link has been successfully ${!isLink ? "enabled" : "disabled"}!`,
        3
      );
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "File is banned") {
        sendAlert(dispatch, "ERROR", "This file is banned!", 5);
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

  const handleDownload = async () => {
    const authToken = localStorage.getItem("authToken");
    const data = await getFileDownloadToken(uuid, authToken);
    const success = data.success;
    const error = data.error;
    if (success) {
      const downloadToken = data.downloadToken;
      const downloadElement = document.createElement("a");
      downloadElement.href = `${process.env.DOWNLOAD_URL}/private/${downloadToken}/${uuid}`;
      downloadElement.download = name;
      document.body.appendChild(downloadElement);
      downloadElement.click();
      document.body.removeChild(downloadElement);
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

  const handleDelete = async () => {
    setProcesing(true);
    const data = await deleteFile(uuid, "TRASH");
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
                {!banned && isSelectFiles ? (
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
              !isSelectFiles ? "right-12" : "right-[84px]"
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
              className="flex items-center space-x-2 px-4 py-2 hover:bg-grey-200 border-y border-black/10 duration-300"
              onClick={handleToggleLink}
              disabled={isProcesing}
            >
              {!link ? <AiOutlineLink size={18} /> : <BiUnlink size={18} />}
              <span className="text-xs font-bold uppercase">
                {!link ? "Create" : "Disable"} link
              </span>
            </button>
            {link ? (
              !isProcesing ? (
                <CopyToClipboard
                  text={`${window.location.origin}/${uuid}`}
                  onCopy={() =>
                    sendAlert(
                      dispatch,
                      "SUCCESS",
                      "Folder download link has been successfully copied!",
                      3
                    )
                  }
                >
                  <button
                    className="flex items-center space-x-2 px-4 py-2 hover:bg-grey-200 duration-300"
                    disabled={isProcesing}
                  >
                    <MdOutlineContentCopy size={18} />
                    <span className="text-xs font-bold uppercase">
                      Copy link
                    </span>
                  </button>
                </CopyToClipboard>
              ) : (
                <button className="flex items-center space-x-2 px-4 py-2 hover:bg-grey-200 duration-300 cursor-default">
                  <MdOutlineContentCopy size={18} />
                  <span className="text-xs font-bold uppercase">Copy link</span>
                </button>
              )
            ) : null}
            <button
              className="flex items-center space-x-2 px-4 py-2 hover:bg-grey-200 duration-300"
              onClick={handleDownload}
              disabled={isProcesing}
            >
              <HiOutlineDownload size={18} />
              <span className="text-xs font-bold uppercase">Download</span>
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

const Files = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isRouterReady = router.isReady;
  const { folder } = router.query;
  const [isLoading, setLoading] = useState(true);
  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);
  const [parentFolder, setParentFolder] = useState();
  const update = state.app.update;
  const [isSelectFiles, setSelectFiles] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isProcesing, setProcesing] = useState(false);
  const [isHoveringMobilePanelMenuButton, setHoveringMobilePanelMenuButton] =
    useState(false);
  const [isHoveringBackButton, setHoveringBackButton] = useState(false);
  const [isHoveringCreateFolderButton, setHoveringCreateFolderButton] =
    useState(false);
  const [isHoveringUploadButton, setHoveringUploadButton] = useState(false);
  const [isHoveringSelectFilesButton, setHoveringSelectFilesButton] =
    useState(false);
  const [
    isHoveringSelectFilesSelectAllButton,
    setHoveringSelectFilesSelectAllButton,
  ] = useState(false);
  const [
    isHoveringSelectFilesDisableLinkButton,
    setHoveringSelectFilesDisableLinkButton,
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
        const data = await getFiles(folder);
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
    router.push(`/panel${parentFolder ? `?folder=${parentFolder}` : ""}`);
  };

  const openCreateFolder = () => {
    updateFloating(dispatch, "CREATE_FOLDER", {
      ...(folder && { parent: folder }),
    });
  };

  const openUpload = () => {
    updateFloating(dispatch, "UPLOAD");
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

  const handleDisableLinks = async () => {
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
    setProcesing("DISABLE_LINKS");
    const data = await disableFoldersAndFilesLinks(selectedFiles);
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
        } link${
          (isFolders && isFiles) || isMultiple ? "s have" : "has"
        } been disabled!`,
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
    const data = await deleteFoldersAndFiles(selectedFiles, "TRASH");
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
        } been deleted!`,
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

  useEffect(() => {
    if (update) {
      const updateType = update.type;
      const updateData = update.data;
      if (updateType === "CREATE_FOLDER" || updateType === "UPLOAD_FOLDER") {
        const folder = updateData.folder;
        setFolders((currentFolders) => [...currentFolders, folder]);
      }
      if (updateType === "UPLOAD_FILES") {
        const files = updateData.files;
        setFiles((currentFiles) => [...currentFiles, ...files]);
      }
    }
  }, [update]);

  return (
    <div className="flex flex-col h-screen select-none">
      <div className="flex justify-between items-center space-x-4 px-4 py-2 bg-white shadow-md">
        <div className="flex items-center space-x-2">
          {isMobileBreakpoint ? (
            <div className="flex flex-col items-center relative">
              <button
                className="p-1.5 hover:bg-grey-300 rounded-full duration-300"
                onClick={updateMobilePanelMenuOpen}
                onMouseEnter={() => setHoveringMobilePanelMenuButton(true)}
                onMouseLeave={() => setHoveringMobilePanelMenuButton(false)}
                onTouchEnd={() => setHoveringMobilePanelMenuButton(false)}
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
                  >
                    Back
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </div>
          ) : null}
          <div className="flex flex-col items-center relative">
            <button
              className="p-1.5 hover:bg-grey-300 rounded-full duration-300"
              onClick={openCreateFolder}
              onMouseEnter={() => setHoveringCreateFolderButton(true)}
              onMouseLeave={() => setHoveringCreateFolderButton(false)}
              disabled={isLoading}
            >
              <RiFolderAddFill size={24} />
            </button>
            <AnimatePresence>
              {isHoveringCreateFolderButton && !isMobileBreakpoint ? (
                <motion.span
                  className="absolute z-30 min-w-max text-xs font-bold uppercase px-2 py-1 bg-default rounded-md shadow-md"
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 43, opacity: 1 }}
                  exit={{ y: 40, opacity: 0 }}
                  transition={{ type: "easeInOut" }}
                >
                  Create folder
                </motion.span>
              ) : null}
            </AnimatePresence>
          </div>
          <div className="flex flex-col items-center relative">
            <button
              className="p-1.5 hover:bg-grey-300 rounded-full duration-300"
              onClick={openUpload}
              onMouseEnter={() => setHoveringUploadButton(true)}
              onMouseLeave={() => setHoveringUploadButton(false)}
              disabled={isLoading}
            >
              <HiOutlineUpload size={24} />
            </button>
            <AnimatePresence>
              {isHoveringUploadButton && !isMobileBreakpoint ? (
                <motion.span
                  className="absolute z-30 min-w-max text-xs font-bold uppercase px-2 py-1 bg-default rounded-md shadow-md"
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 43, opacity: 1 }}
                  exit={{ y: 40, opacity: 0 }}
                  transition={{ type: "easeInOut" }}
                >
                  Upload
                </motion.span>
              ) : null}
            </AnimatePresence>
          </div>
          {isProcesing !== "DISABLE_LINKS" && isProcesing !== "DELETE_FILES" ? (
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
                onClick={handleDisableLinks}
                onMouseEnter={() =>
                  setHoveringSelectFilesDisableLinkButton(true)
                }
                onMouseLeave={() =>
                  setHoveringSelectFilesDisableLinkButton(false)
                }
                disabled={isProcesing}
              >
                <BiUnlink size={22} />
              </button>
              <AnimatePresence>
                {isHoveringSelectFilesDisableLinkButton &&
                !isMobileBreakpoint ? (
                  <motion.span
                    className="absolute z-30 min-w-max text-xs font-bold uppercase px-2 py-1 bg-default rounded-md shadow-md"
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 43, opacity: 1 }}
                    exit={{ y: 40, opacity: 0 }}
                    transition={{ type: "easeInOut" }}
                  >
                    Disable links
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
              <button className="button mt-4" onClick={openUpload}>
                <MdCloudUpload size={20} />
                <span className="text-sm font-bold uppercase">Upload</span>
              </button>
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

export default Files;
