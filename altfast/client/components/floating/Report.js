import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  formatDate,
  formatSize,
  checkImageFile,
  checkVideoFile,
  checkAudioFile,
} from "../../utils/utils";
import {
  FcOpenedFolder,
  FcFile,
  FcImageFile,
  FcVideoFile,
  FcAudioFile,
} from "react-icons/fc";
import { AiFillDelete } from "react-icons/ai";
import { MdReportProblem } from "react-icons/md";

const Report = ({ className, style }) => {
  const state = useSelector((state) => state);
  const [reportDetails, setReportDetails] = useState({});
  const [userDetails, setUserDetails] = useState({});
  const {
    uuid: folderOrFileUUID,
    type,
    name,
    clasification,
    mimetype,
    user,
  } = reportDetails;
  const { username } = userDetails;
  const [formattedSize, setFormattedSize] = useState();
  const [formattedDate, setFormattedDate] = useState();
  const isImageFile = checkImageFile(mimetype);
  const isVideoFile = checkVideoFile(mimetype);
  const isAudioFile = checkAudioFile(mimetype);

  useEffect(() => {
    const data = state.app.floating.data;
    setReportDetails(data.report);
    setUserDetails(data.report.user);
    setFormattedSize(formatSize(data.report.size));
    setFormattedDate(formatDate(Date.parse(data.createdAt), true));
  }, []);

  return (
    <div
      className={`flex flex-col items-center space-y-6 m-2 px-10 ms:px-14 tm:px-24 py-8 bg-white rounded-md shadow-card-1 select-none ${className}`}
      style={{ ...style }}
    >
      <div className="flex flex-col items-center">
        {type === "FOLDER" ? (
          <FcOpenedFolder size={50} />
        ) : type === "FILE" ? (
          isImageFile ? (
            <FcImageFile size={50} />
          ) : isVideoFile ? (
            <FcVideoFile size={50} />
          ) : isAudioFile ? (
            <FcAudioFile size={50} />
          ) : (
            <FcFile size={50} />
          )
        ) : null}
        <div className="flex flex-col items-center">
          <h3 className="font-bold line-clamp-1 break-all">{name}</h3>
          <span className="text-sm -mt-1">{formattedDate}</span>
        </div>
      </div>
      <div className="flex flex-col items-center space-y-2">
        <div className="flex flex-col items-center">
          <h5 className="text-xs font-bold uppercase">Reported by</h5>
          <span className="text-xs line-clamp-1 break-all">{username}</span>
        </div>
        {type === "FILE" ? (
          <div className="flex flex-col items-center">
            <h5 className="text-xs font-bold uppercase">Size</h5>
            <span className="text-xs line-clamp-1 break-all">
              {formattedSize}
            </span>
          </div>
        ) : null}
      </div>
      <div className="flex flex-col items-center space-y-2">
        <button className="button">
          <AiFillDelete size={20} />
          <span className="text-sm font-bold uppercase">
            Delete{" "}
            {type === "FOLDER" ? "folder" : type === "FILE" ? "file" : ""}
          </span>
        </button>
        <button className="button">
          <MdReportProblem size={20} />
          <span className="text-sm font-bold uppercase">Dismiss report</span>
        </button>
      </div>
    </div>
  );
};

export default Report;
