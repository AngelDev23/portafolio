import { useState, useRef } from "react";
import { useDispatch } from "react-redux";
import { sendAlert, sendUpdate } from "../../store/actions";
import Image from "next/image";
import { useRouter } from "next/router";
import { AnimatePresence, motion } from "framer-motion";
import { uploadFiles as upload, uploadFolder } from "../../api/files";
import { FaCloudUploadAlt } from "react-icons/fa";
import { AiFillFile } from "react-icons/ai";
import { BsFillFolderFill, BsFileEarmarkArrowUp } from "react-icons/bs";
import { MdCloudUpload } from "react-icons/md";
import { CgSpinner } from "react-icons/cg";

const UploadSelect = ({ phase, setPhase, dispatch }) => {
  const openUploadFiles = () => {
    setPhase("UPLOAD_FILES");
  };

  const openUploadFolder = () => {
    if (!"webkitdirectory" in document.createElement("input")) {
      sendAlert(
        dispatch,
        "WARNING",
        "Your browser doesn't support directory upload!",
        3
      );
      return;
    }
    setPhase("UPLOAD_FOLDER");
  };

  return (
    <AnimatePresence>
      {phase === "UPLOAD_SELECT" ? (
        <motion.div
          className="flex flex-col items-center space-y-6 p-10 xm:p-14"
          exit={{ x: 500, position: "absolute" }}
        >
          <div className="flex items-center space-x-2.5">
            <FaCloudUploadAlt size={32} />
            <h3 className="text-2xl font-bold uppercase">Upload</h3>
          </div>
          <div className="flex flex-col mstdx:flex-row items-center space-y-4 mstdx:space-x-4 mstdx:space-y-0">
            <button
              className="flex flex-col items-center space-y-3 p-6 w-[180px] smx:w-[210px] hover:bg-grey-300 text-default-600 rounded-md shadow-card-1 duration-300"
              onClick={openUploadFiles}
            >
              <AiFillFile size={32} />
              <span className="font-bold uppercase line-clamp-1 break-all">
                Upload files
              </span>
            </button>
            <button
              className="flex flex-col items-center space-y-3 p-6 w-[180px] smx:w-[210px] hover:bg-grey-300 text-blue-500 rounded-md shadow-card-1 duration-300"
              onClick={openUploadFolder}
            >
              <BsFillFolderFill size={32} />
              <span className="font-bold uppercase line-clamp-1 break-all">
                Upload folder
              </span>
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
};

const UploadFiles = ({ phase, closeFloating, dispatch, folder }) => {
  const [uploadFiles, setUploadFiles] = useState([]);
  const uploadInputRef = useRef();
  const [isUploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragging, setDragging] = useState(false);

  const handleDrop = async (event) => {
    event.preventDefault();
    setDragging(false);
    let uploadFiles = [];
    for (const item of event.dataTransfer.items) {
      const files = await traverseFileTree(item.webkitGetAsEntry());
      uploadFiles = [...uploadFiles, ...files];
    }
    let uploadsSize = 0;
    for (const uploadFile of uploadFiles) {
      const uploadSize = uploadFile.size / 1024 / 1024;
      uploadsSize += uploadSize;
    }
    if (uploadsSize > 20000) {
      uploadInputRef.current.value = uploadInputRef.current.defaultValue;
      sendAlert(
        dispatch,
        "ERROR",
        `${
          uploadFiles.length === 1 ? "This file is" : "These files are"
        } too big!`,
        3
      );
      return;
    }
    setUploadFiles((currentUploadFiles) => [
      ...currentUploadFiles,
      ...uploadFiles,
    ]);
  };

  const traverseFileTree = async (itemEntry, path) => {
    path = path || "";
    if (itemEntry.isFile) {
      const file = await itemEntryToFile(itemEntry);
      return [file];
    } else if (itemEntry.isDirectory) {
      const dirReader = itemEntry.createReader();
      const files = await new Promise((resolve, reject) => {
        dirReader.readEntries(
          async (entries) => {
            let files = [];
            for (let i = 0; i < entries.length; i++) {
              const traversedFiles = await traverseFileTree(
                entries[i],
                `${path}${itemEntry.name}/`
              );
              files = [...files, ...traversedFiles];
            }
            resolve(files);
          },
          (error) => reject(error)
        );
      });
      return files;
    }
  };

  const itemEntryToFile = async (itemEntry) => {
    const file = await new Promise((resolve, reject) =>
      itemEntry.file(
        (file) => resolve(file),
        (error) => reject(error)
      )
    );
    return file;
  };

  const handleUpload = async () => {
    if (uploadFiles.length === 0) {
      uploadInputRef.current.click();
      return;
    }
    setUploading(true);
    const formData = new FormData();
    if (folder) {
      formData.append("folder", folder);
    }
    for (let i = 0; i < uploadFiles.length; i++) {
      formData.append(uploadFiles[i].name, uploadFiles[i], uploadFiles[i].name);
    }
    const data = await upload(formData, handleUploadProgress);
    const success = data.success;
    const error = data.error;
    if (success) {
      const files = data.files;
      sendUpdate(dispatch, { type: "UPLOAD_FILES", data: { files: files } });
      closeFloating();
      sendAlert(
        dispatch,
        "SUCCESS",
        `Your file${
          uploadFiles.length !== 1 ? "s" : ""
        } has been successfully uploaded!`,
        3
      );
    }
    if (error) {
      setUploading(false);
      setUploadProgress(0);
      sendAlert(
        dispatch,
        "ERROR",
        "An unexpected error has occurred, please try again!",
        5
      );
    }
  };

  const handleUploadProgress = (event) => {
    const loaded = event.loaded;
    const total = event.total;
    const progress = (loaded / total) * 100;
    setUploadProgress(progress);
  };

  return (
    <>
      {phase === "UPLOAD_FILES" ? (
        <motion.div
          className="flex flex-col relative items-center px-10 ms:px-20 xms:px-32 py-8"
          onDragEnter={() => setDragging(true)}
          initial={{ x: -500 }}
          animate={{ x: 0 }}
        >
          <AnimatePresence>
            {isDragging ? (
              <motion.div
                className="flex flex-col absolute z-20 inset-0 justify-center items-center bg-black bg-opacity-20"
                onDragLeave={() => setDragging(false)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={handleDrop}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: "easeInOut" }}
              >
                <BsFileEarmarkArrowUp
                  className="text-default animate-bounce pointer-events-none"
                  size={60}
                />
              </motion.div>
            ) : null}
          </AnimatePresence>
          <div className="flex items-center space-x-2.5">
            <FaCloudUploadAlt size={32} />
            <h3 className="text-2xl font-bold uppercase line-clamp-1 break-all">
              Upload files
            </h3>
          </div>
          <div className="flex flex-col items-center">
            <Image
              className="cursor-pointer my-6"
              src="/svgs/illustration4.svg"
              alt=""
              width={280}
              height={280}
              onClick={() => uploadInputRef.current.click()}
            />
            <input
              className="hidden"
              type="file"
              multiple
              onChange={() => {
                const uploadFiles = uploadInputRef.current.files;
                let uploadsSize = 0;
                if (uploadFiles.length > 0) {
                  for (const uploadFile of uploadFiles) {
                    const uploadSize = uploadFile.size / 1024 / 1024;
                    uploadsSize += uploadSize;
                  }
                  if (uploadsSize > 20000) {
                    uploadInputRef.current.value =
                      uploadInputRef.current.defaultValue;
                    sendAlert(
                      dispatch,
                      "ERROR",
                      `${
                        uploadFiles.length === 1
                          ? "This file is"
                          : "These files are"
                      } too big!`,
                      3
                    );
                    return;
                  }
                  setUploadFiles(uploadFiles);
                }
              }}
              ref={uploadInputRef}
            />
            <span className="line-clamp-1 break-all -mt-3">
              {`${uploadFiles.length !== 0 ? uploadFiles.length : "No"} file${
                uploadFiles.length !== 1 ? "s" : ""
              } selected!`}
            </span>
            <button
              className="button mt-2"
              onClick={handleUpload}
              disabled={isUploading}
            >
              {!isUploading ? (
                <MdCloudUpload size={20} />
              ) : (
                <CgSpinner className="animate-spin" size={20} />
              )}
              <span className="text-sm font-bold uppercase">Upload</span>
            </button>
            {isUploading ? (
              <div className="flex items-stretch w-full h-2 mt-5 bg-grey-400 rounded-md">
                <span
                  className="animate-pulse bg-default duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </>
  );
};

const UploadFolder = ({ phase, closeFloating, dispatch, folder }) => {
  const [uploadFiles, setUploadFiles] = useState([]);
  const uploadInputRef = useRef();
  const [isUploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleUpload = async () => {
    if (uploadFiles.length === 0) {
      uploadInputRef.current.click();
      return;
    }
    setUploading(true);
    const formData = new FormData();
    if (folder) {
      formData.append("folder", folder);
    }
    const relativePaths = [];
    for (let i = 0; i < uploadFiles.length; i++) {
      const file = uploadFiles[i];
      formData.append(file.name, file, file.name);
      relativePaths.push(file.webkitRelativePath);
    }
    formData.append("relativePaths", relativePaths);
    const data = await uploadFolder(formData, handleUploadProgress);
    const success = data.success;
    const error = data.error;
    if (success) {
      const folder = data.folder;
      sendUpdate(dispatch, { type: "UPLOAD_FOLDER", data: { folder: folder } });
      closeFloating();
      sendAlert(
        dispatch,
        "SUCCESS",
        `Your file${
          uploadFiles.length !== 1 ? "s" : ""
        } has been successfully uploaded!`,
        3
      );
    }
    if (error) {
      setUploading(false);
      setUploadProgress(0);
      sendAlert(
        dispatch,
        "ERROR",
        "An unexpected error has occurred, please try again!",
        5
      );
    }
  };

  const handleUploadProgress = (event) => {
    const loaded = event.loaded;
    const total = event.total;
    const progress = (loaded / total) * 100;
    setUploadProgress(progress);
  };

  return (
    <>
      {phase === "UPLOAD_FOLDER" ? (
        <motion.div
          className="flex flex-col items-center px-10 ms:px-20 xms:px-32 py-8"
          initial={{ x: -500 }}
          animate={{ x: 0 }}
        >
          <div className="flex items-center space-x-2.5">
            <FaCloudUploadAlt size={32} />
            <h3 className="text-2xl font-bold uppercase line-clamp-1 break-all">
              Upload folder
            </h3>
          </div>
          <div className="flex flex-col items-center">
            <Image
              className="cursor-pointer my-6"
              src="/svgs/illustration4.svg"
              alt=""
              width={280}
              height={280}
              onClick={() => uploadInputRef.current.click()}
            />
            <input
              className="hidden"
              type="file"
              directory=""
              webkitdirectory=""
              onChange={() => {
                const uploadFiles = uploadInputRef.current.files;
                let uploadsSize = 0;
                if (uploadFiles.length > 0) {
                  for (const uploadFile of uploadFiles) {
                    const uploadSize = uploadFile.size / 1024 / 1024;
                    uploadsSize += uploadSize;
                  }
                  if (uploadsSize > 20000) {
                    uploadInputRef.current.value =
                      uploadInputRef.current.defaultValue;
                    sendAlert(
                      dispatch,
                      "ERROR",
                      `${
                        uploadFiles.length === 1
                          ? "This file is"
                          : "These files are"
                      } too big!`,
                      3
                    );
                    return;
                  }
                  setUploadFiles(uploadFiles);
                }
              }}
              ref={uploadInputRef}
            />
            <span className="line-clamp-1 break-all -mt-3">
              {`${uploadFiles.length !== 0 ? uploadFiles.length : "No"} file${
                uploadFiles.length !== 1 ? "s" : ""
              } selected!`}
            </span>
            <button
              className="button mt-2"
              onClick={handleUpload}
              disabled={isUploading}
            >
              {!isUploading ? (
                <MdCloudUpload size={20} />
              ) : (
                <CgSpinner className="animate-spin" size={20} />
              )}
              <span className="text-sm font-bold uppercase">Upload</span>
            </button>
            {isUploading ? (
              <div className="flex items-stretch w-full h-2 mt-5 bg-grey-400 rounded-md">
                <span
                  className="animate-pulse bg-default duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </>
  );
};

const Upload = ({ className, style, closeFloating }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { folder } = router.query;
  const [phase, setPhase] = useState("UPLOAD_SELECT");

  return (
    <div
      className={`flex items-center m-4 bg-white rounded-md shadow-card-1 overflow-hidden select-none ${className}`}
      style={{ ...style }}
    >
      <UploadSelect phase={phase} setPhase={setPhase} />
      <UploadFiles
        phase={phase}
        closeFloating={closeFloating}
        dispatch={dispatch}
        folder={folder}
      />
      <UploadFolder
        phase={phase}
        closeFloating={closeFloating}
        dispatch={dispatch}
        folder={folder}
      />
    </div>
  );
};

export default Upload;
