import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import Image from "next/image";
import { formatNumber, formatDate } from "../../utils/utils";
import { BsFolder2Open } from "react-icons/bs";
import { AiOutlineLink } from "react-icons/ai";
import { HiOutlineDownload } from "react-icons/hi";

const User = ({ className, style }) => {
  const state = useSelector((state) => state);
  const [data, setData] = useState({});
  const { username, email } = data;
  const [avatar, setAvatar] = useState("/");
  const [formattedFiles, setFormattedFiles] = useState();
  const [formattedLinks, setFormattedLinks] = useState();
  const [formattedDownloads, setFormattedDownloads] = useState();
  const [formattedDate, setFormattedDate] = useState();

  useEffect(() => {
    const data = state.app.floating.data;
    setData(data);
    setAvatar(data.avatar);
    setFormattedFiles(formatNumber(data.files));
    setFormattedLinks(formatNumber(data.links));
    setFormattedDownloads(formatNumber(data.downloads));
    setFormattedDate(formatDate(Date.parse(data.createdAt), true));
  }, []);

  return (
    <div
      className={`flex flex-col items-center space-y-4 m-4 px-6 sm:px-12 py-6 bg-white rounded-md shadow-card-1 select-none ${className}`}
      style={{ ...style }}
    >
      <div className="relative shrink-0 w-[100px] h-[100px] bg-grey-300 rounded-full shadow-card-1">
        <Image className="rounded-full object-cover" src={avatar} alt="" fill />
      </div>
      <div className="flex flex-col items-center">
        <h3 className="text-lg font-bold line-clamp-1 break-all">{username}</h3>
        <h5 className="-mt-1.5 line-clamp-1 break-all">{email}</h5>
        <span className="text-sm line-clamp-1 break-all">{formattedDate}</span>
      </div>
      <div className="flex flex-wrap justify-center items-center gap-4">
        <div className="flex flex-col items-center space-y-2 w-[160px] bg-gradient-to-r from-default to-default-100 px-6 py-3 rounded-md shadow-md">
          <BsFolder2Open size={22} />
          <div className="flex flex-col items-center">
            <h4 className="text-sm font-bold uppercase">Files</h4>
            <span className="text-sm -mt-0.5 line-clamp-1 break-all">
              {formattedFiles}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-center space-y-2 w-[160px] bg-gradient-to-r from-default to-default-100 px-6 py-3 rounded-md shadow-md">
          <AiOutlineLink size={22} />
          <div className="flex flex-col items-center">
            <h4 className="text-sm font-bold uppercase">Links</h4>
            <span className="text-sm -mt-0.5 line-clamp-1 break-all">
              {formattedLinks}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-center space-y-2 w-[160px] bg-gradient-to-r from-default to-default-100 px-6 py-3 rounded-md shadow-md">
          <HiOutlineDownload size={22} />
          <div className="flex flex-col items-center">
            <h4 className="text-sm font-bold uppercase">Downloads</h4>
            <span className="text-sm -mt-0.5 line-clamp-1 break-all">
              {formattedDownloads}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default User;
