import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  formatNumber,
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

const Information = ({ className, style }) => {
  const state = useSelector((state) => state);
  const [data, setData] = useState({});
  const { type, name, clasification, link, createdAt, lastModified } = data;
  const [formattedFolders, setFormattedFolders] = useState();
  const [formattedFiles, setFormattedFiles] = useState();
  const [formattedSize, setFormattedSize] = useState();
  const [formattedDownloads, setFormattedDownloads] = useState();
  const [formattedDate, setFormattedDate] = useState();
  const [isImageFile, setIsImageFile] = useState();
  const [isVideoFile, setIsVideoFile] = useState();
  const [isAudioFile, setIsAudioFile] = useState();

  useEffect(() => {
    const data = state.app.floating.data;
    setData(data);
    setFormattedDate(formatDate(Date.parse(data.createdAt), true));
    if (data.type === "FOLDER") {
      setFormattedFolders(formatNumber(data.folders));
      setFormattedFiles(formatNumber(data.files));
    }
    if (data.type === "FILE") {
      setFormattedSize(formatSize(data.size));
      setFormattedDownloads(formatNumber(data.downloads));
      setIsImageFile(checkImageFile(data.mimetype));
      setIsVideoFile(checkVideoFile(data.mimetype));
      setIsAudioFile(checkAudioFile(data.mimetype));
    }
  }, []);

  return (
    <div
      className={`flex flex-col space-y-4 w-[250px] xmsmx:w-[270px] xsms:w-[290px] xm:w-[310px] msx:w-[340px] xmstx:w-[390px] p-6 bg-white rounded-md shadow-card-1 select-none ${className}`}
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
        <h3 className="font-bold line-clamp-1 break-all">{name}</h3>
      </div>
      <div className="flex flex-col space-y-2">
        {type === "FOLDER" ? (
          <>
            <div className="flex flex-col">
              <h5 className="text-xs font-bold">Folders</h5>
              <span className="text-xs line-clamp-1 break-all">
                {formattedFolders}
              </span>
            </div>
            <div className="flex flex-col">
              <h5 className="text-xs font-bold">Files</h5>
              <span className="text-xs line-clamp-1 break-all">
                {formattedFiles}
              </span>
            </div>
          </>
        ) : null}
        {type === "FILE" ? (
          <div className="flex flex-col">
            <h5 className="text-xs font-bold">Size</h5>
            <span className="text-xs line-clamp-1 break-all">
              {formattedSize}
            </span>
          </div>
        ) : null}
        {link ? (
          <div className="flex flex-col">
            <h5 className="text-xs font-bold">Downloads</h5>
            <span className="text-xs line-clamp-1 break-all">
              {formattedDownloads}
            </span>
          </div>
        ) : null}
        <div className="flex flex-col">
          <h5 className="text-xs font-bold">
            {createdAt ? "Created " : lastModified ? "Modified " : ""}
          </h5>
          <span className="text-xs line-clamp-1 break-all">
            {formattedDate}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Information;
