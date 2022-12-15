import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { updateFloating, sendAlert } from "../store/actions";
import { useRouter } from "next/router";
import Script from "next/script";
import Link from "next/link";
import { getFileInfo, getFileDownloadToken } from "../api/files";
import useBreakpoint from "../hooks/useBreakpoint";
import {
  formatDate,
  formatSize,
  checkImageFile,
  checkVideoFile,
  checkAudioFile,
} from "../utils/utils";
import {
  FcOpenedFolder,
  FcFile,
  FcImageFile,
  FcVideoFile,
  FcAudioFile,
} from "react-icons/fc";
import { BsDownload } from "react-icons/bs";
import { CgSpinner } from "react-icons/cg";
import { MdError } from "react-icons/md";
import { FiHome } from "react-icons/fi";

const Download = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isRouterReady = router.isReady;
  const { download: uuid } = router.query;
  const [isLoading, setLoading] = useState(true);
  const [exists, setExists] = useState(false);
  const [details, setDetails] = useState({});
  const { type, name, clasification } = details;
  const [formattedSize, setFormattedSize] = useState();
  const [formattedDate, setFormattedDate] = useState();
  const [isImageFile, setIsImageFile] = useState();
  const [isVideoFile, setIsVideoFile] = useState();
  const [isAudioFile, setIsAudioFile] = useState();
  const [isDownloading, setDownloading] = useState(false);
  const isAd1Breakpoint = useBreakpoint(830);
  const isAd2Breakpoint = useBreakpoint(515);
  const isAd3Breakpoint = useBreakpoint(375);

  useEffect(() => {
    if (isRouterReady) {
      (async () => {
        const data = await getFileInfo(uuid);
        const success = data.success;
        if (success) {
          const file = data.file;
          const type = file.type;
          setDetails(file);
          if (type === "FILE") {
            setFormattedSize(formatSize(file.size));
            setIsImageFile(checkImageFile(file.mimetype));
            setIsVideoFile(checkVideoFile(file.mimetype));
            setIsAudioFile(checkAudioFile(file.mimetype));
          }
          setFormattedDate(formatDate(Date.parse(file.uploadedAt), true));
          setExists(true);
        }
        setLoading(false);
      })();
    }
  }, [isRouterReady]);

  const handleDownload = async () => {
    setDownloading(true);
    const data = await getFileDownloadToken(uuid);
    setDownloading(false);
    const success = data.success;
    const error = data.error;
    if (success) {
      const downloadToken = data.downloadToken;
      const downloadElement = document.createElement("a");
      downloadElement.href = `${process.env.DOWNLOAD_URL}/${downloadToken}/${uuid}`;
      downloadElement.download = `${name}${type === "FOLDER" ? ".zip" : ""}`;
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

  const openReport = () => {
    updateFloating(dispatch, "DOWNLOAD_REPORT");
  };

  if (isLoading) {
    return null;
  }

  return (
    <>
      <Script
        type="text/javascript"
        src="//pl18018122.highperformancecpmgate.com/6b/79/ea/6b79eabe67f524b9e88fab41f771c4b8.js"
        strategy="lazyOnload"
      />
      <div className="flex flex-col justify-center items-center space-y-14 w-full h-screen p-5 tm:p-10 select-none">
        {exists ? (
          isAd1Breakpoint ? (
            <iframe
              src="//www.profitabledisplayformat.com/watchnew?key=51b394e6319fb71596c32fd47080e4d3"
              width="728"
              height="90"
              frameBorder="0"
              scrolling="no"
            />
          ) : isAd2Breakpoint ? (
            <iframe
              src="//www.profitabledisplayformat.com/watchnew?key=54ffc3bf689d701d75f3f2d5bd7fadc0"
              width="468"
              height="60"
              frameBorder="0"
              scrolling="no"
            />
          ) : isAd3Breakpoint ? (
            <iframe
              src="//www.profitabledisplayformat.com/watchnew?key=b5a014477dd1ef9b86c951a7a2699a79"
              width="320"
              height="50"
              frameBorder="0"
              scrolling="no"
            />
          ) : (
            <iframe
              src="//www.profitabledisplayformat.com/watchnew?key=b5a014477dd1ef9b86c951a7a2699a79"
              width="210"
              height="50"
              frameBorder="0"
              scrolling="no"
            />
          )
        ) : null}
        <div className="flex justify-center items-center space-x-8 w-full">
          {exists ? (
            isAd1Breakpoint ? (
              <iframe
                src="//www.profitabledisplayformat.com/watchnew?key=7ee3bf9263bf0c101ea768f68f7759aa"
                width="160"
                height="300"
                frameBorder="0"
                scrolling="no"
              />
            ) : null
          ) : null}
          <div className="flex flex-col items-center w-full max-w-[500px] rounded-md shadow-card-1">
            {exists ? (
              <div className="flex flex-col items-center space-y-6 w-full px-10 py-8">
                <div className="flex flex-col items-center space-y-4 w-full">
                  <div className="flex items-center space-x-4 w-full">
                    {type === "FOLDER" ? (
                      <FcOpenedFolder size={80} />
                    ) : type === "FILE" ? (
                      isImageFile ? (
                        <FcImageFile size={80} />
                      ) : isVideoFile ? (
                        <FcVideoFile size={80} />
                      ) : isAudioFile ? (
                        <FcAudioFile size={80} />
                      ) : (
                        <FcFile size={80} />
                      )
                    ) : null}
                    <div className="flex flex-col">
                      <h3 className="font-bold line-clamp-1 break-all">
                        {name}
                      </h3>
                      <span className="text-xs line-clamp-1 break-all">
                        {formattedSize}
                      </span>
                      <span className="text-xs line-clamp-1 break-all">
                        {formattedDate}
                      </span>
                    </div>
                  </div>
                  <button
                    className="button"
                    onClick={handleDownload}
                    disabled={isDownloading}
                  >
                    {!isDownloading ? (
                      <BsDownload size={20} />
                    ) : (
                      <CgSpinner className="animate-spin" size={20} />
                    )}
                    <span className="text-sm font-bold uppercase">
                      Download
                    </span>
                  </button>
                </div>
                <button
                  className="hover:text-black/[0.7] duration-300"
                  onClick={openReport}
                >
                  Report this download
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-4 p-12">
                <div className="flex flex-col items-center space-y-2">
                  <MdError className="text-red-500" size={75} />
                  <span className="text-lg font-bold line-clamp-1 break-all">
                    This file don't exists!
                  </span>
                </div>
                <Link className="button" href="/">
                  <FiHome size={20} />
                  <span className="text-sm font-bold uppercase line-clamp-1 break-all">
                    Back to home
                  </span>
                </Link>
              </div>
            )}
          </div>
          {exists ? (
            isAd1Breakpoint ? (
              <iframe
                src="//www.profitabledisplayformat.com/watchnew?key=7ee3bf9263bf0c101ea768f68f7759aa"
                width="160"
                height="300"
                frameBorder="0"
                scrolling="no"
              />
            ) : null
          ) : null}
        </div>
        {exists ? (
          isAd1Breakpoint ? (
            <iframe
              src="//www.profitabledisplayformat.com/watchnew?key=51b394e6319fb71596c32fd47080e4d3"
              width="728"
              height="90"
              frameBorder="0"
              scrolling="no"
            />
          ) : isAd2Breakpoint ? (
            <iframe
              src="//www.profitabledisplayformat.com/watchnew?key=54ffc3bf689d701d75f3f2d5bd7fadc0"
              width="468"
              height="60"
              frameBorder="0"
              scrolling="no"
            />
          ) : isAd3Breakpoint ? (
            <iframe
              src="//www.profitabledisplayformat.com/watchnew?key=b5a014477dd1ef9b86c951a7a2699a79"
              width="210"
              height="50"
              frameBorder="0"
              scrolling="no"
            />
          ) : null
        ) : null}
      </div>
    </>
  );
};

export default Download;
