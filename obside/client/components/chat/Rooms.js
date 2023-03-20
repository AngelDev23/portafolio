import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/router";
import { getRoomAvatar } from "../../api/rooms";
import { formatNumber } from "../../utils/utils";
import { BsDoorOpenFill } from "react-icons/bs";
import { FaUsers } from "react-icons/fa";

const Room = ({ details, router }) => {
  const { uuid, name, description, users } = details;
  const [avatar, setAvatar] = useState("/");
  const usersCount = formatNumber(
    users.reduce((previousValue, currentValue) => {
      if (!previousValue.some((user) => user === currentValue)) {
        return [...previousValue, currentValue];
      } else {
        return previousValue;
      }
    }, []).length
  );

  useEffect(() => {
    (async () => {
      const avatar = await getRoomAvatar(uuid);
      setAvatar(avatar);
    })();
  }, []);

  const openRoom = () => {
    router.push(`/chat?chat=${uuid}`);
  };

  return (
    <button
      className="flex justify-between items-center space-x-2 xm:space-x-8 px-3 py-2 hover:bg-gray-200 shadow-inner transition-colors duration-300"
      onClick={openRoom}
    >
      <div className="flex items-center">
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
        <div className="flex flex-col ml-3">
          <h3 className="text-[0.95rem] font-bold text-left line-clamp-1 break-all">
            {name}
          </h3>
          <p className="text-sm text-left line-clamp-1">{description}</p>
        </div>
      </div>
      <div className="flex flex-col items-center">
        <FaUsers size={20} />
        <span className="text-sm font-semibold">{usersCount}</span>
      </div>
    </button>
  );
};

const Rooms = ({ rooms, height }) => {
  const router = useRouter();

  return (
    <div
      className="flex flex-col bg-white rounded-md shadow-card-3 select-none"
      style={{ height: height }}
    >
      <div className="flex justify-center items-center space-x-2 p-3 shadow-md">
        <BsDoorOpenFill className="shrink-0" size={28} />
        <h3 className="text-lg font-bold uppercase line-clamp-1 break-all">
          Salas de chat
        </h3>
      </div>
      <div className="flex flex-col overflow-y-auto">
        {rooms
          .sort(
            (firstEl, secondEl) => secondEl.users.length - firstEl.users.length
          )
          .map((room) => (
            <Room details={room} router={router} key={room.uuid} />
          ))}
      </div>
    </div>
  );
};

export default Rooms;
