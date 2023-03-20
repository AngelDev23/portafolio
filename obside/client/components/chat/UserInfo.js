import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/router";
import { getUserAvatar } from "../../api/users";
import { CgBoy, CgGirl, CgSmileNoMouth } from "react-icons/cg";
import { FaUserCheck, FaUserCog } from "react-icons/fa";

const UserInfo = ({ details, innerRef }) => {
  const router = useRouter();
  const { uuid, username, gender } = details;
  const [avatar, setAvatar] = useState("/");

  useEffect(() => {
    (async () => {
      const avatar = await getUserAvatar(uuid);
      setAvatar(avatar);
    })();
  }, []);

  const openProfile = () => {
    router.push("/profile");
  };

  const openProfileEdit = () => {
    router.push("/profile/edit");
  };

  return (
    <div
      className="flex flex-col space-x-3 xm:flex-row xm:justify-between items-center space-y-2 xm:space-y-0 p-3 bg-white rounded-md shadow-card-3 select-none"
      ref={innerRef}
    >
      <div className="flex items-center space-x-2">
        <div className="relative shrink-0 w-[45px] h-[45px] rounded-full bg-gray-300 shadow-image-1">
          {avatar !== "/" ? (
            <Image
              className="rounded-full"
              src={avatar}
              alt=""
              layout="fill"
              objectFit="cover"
            />
          ) : null}
        </div>
        <div
          className={`flex items-center space-x-1 ${
            gender === "MALE"
              ? "text-cyan-500"
              : gender === "FEMALE"
              ? "text-pink-500"
              : gender === "OTHER"
              ? "text-red-500"
              : ""
          }`}
        >
          <span className="text-sm font-semibold line-clamp-1 break-all">
            {username}
          </span>
          {
            {
              MALE: <CgBoy className="shrink-0" size={22} />,
              FEMALE: <CgGirl className="shrink-0" size={22} />,
              OTHER: <CgSmileNoMouth className="shrink-0" size={22} />,
            }[gender]
          }
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <button className="button p-2" onClick={openProfile}>
          <FaUserCheck size={18} />
        </button>
        <button className="button p-2" onClick={openProfileEdit}>
          <FaUserCog size={18} />
        </button>
      </div>
    </div>
  );
};

export default UserInfo;
