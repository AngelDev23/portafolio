import { useState } from "react";
import { FaStar } from "react-icons/fa";

const Rating = ({ rating, size, handleRating, readOnly, className }) => {
  const [hovering, setHovering] = useState(false);

  const getStarColor = (star) => {
    if (hovering) {
      if (hovering >= star) {
        if (hovering === 1) {
          return "text-yellow-500";
        }
        if (hovering === 2) {
          return "text-yellow-600";
        }
        if (hovering === 3) {
          return "text-yellow-700";
        }
        if (hovering === 4) {
          return "text-yellow-800";
        }
        if (hovering === 5) {
          return "text-yellow-900";
        }
      } else {
        return "text-grey-400";
      }
    }
    if (rating >= star) {
      return "text-yellow-900";
    } else {
      return "text-grey-400";
    }
  };

  return (
    <div className={`flex items-center ${className}`}>
      <div
        className={`pr-1 ${getStarColor(1)} ${
          !readOnly ? "hover:scale-110 cursor-pointer" : ""
        } duration-300`}
        onClick={() => (!readOnly ? handleRating(1) : null)}
        onMouseEnter={() => (!readOnly ? setHovering(1) : null)}
        onMouseLeave={() => (!readOnly ? setHovering(false) : null)}
        onTouchEnd={() => (!readOnly ? setHovering(false) : null)}
      >
        <FaStar size={size} />
      </div>
      <div
        className={`pr-1 ${getStarColor(2)} ${
          !readOnly ? "hover:scale-110 cursor-pointer" : ""
        } duration-300`}
        onClick={() => (!readOnly ? handleRating(2) : null)}
        onMouseEnter={() => (!readOnly ? setHovering(2) : null)}
        onMouseLeave={() => (!readOnly ? setHovering(false) : null)}
        onTouchEnd={() => (!readOnly ? setHovering(false) : null)}
      >
        <FaStar size={size} />
      </div>
      <div
        className={`pr-1 ${getStarColor(3)} ${
          !readOnly ? "hover:scale-110 cursor-pointer" : ""
        } duration-300`}
        onClick={() => (!readOnly ? handleRating(3) : null)}
        onMouseEnter={() => (!readOnly ? setHovering(3) : null)}
        onMouseLeave={() => (!readOnly ? setHovering(false) : null)}
        onTouchEnd={() => (!readOnly ? setHovering(false) : null)}
      >
        <FaStar size={size} />
      </div>
      <div
        className={`pr-1 ${getStarColor(4)} ${
          !readOnly ? "hover:scale-110 cursor-pointer" : ""
        } duration-300`}
        onClick={() => (!readOnly ? handleRating(4) : null)}
        onMouseEnter={() => (!readOnly ? setHovering(4) : null)}
        onMouseLeave={() => (!readOnly ? setHovering(false) : null)}
        onTouchEnd={() => (!readOnly ? setHovering(false) : null)}
      >
        <FaStar size={size} />
      </div>
      <div
        className={`${getStarColor(5)} ${
          !readOnly ? "hover:scale-110 cursor-pointer" : ""
        } duration-300`}
        onClick={() => (!readOnly ? handleRating(5) : null)}
        onMouseEnter={() => (!readOnly ? setHovering(5) : null)}
        onMouseLeave={() => (!readOnly ? setHovering(false) : null)}
        onTouchEnd={() => (!readOnly ? setHovering(false) : null)}
      >
        <FaStar size={size} />
      </div>
    </div>
  );
};

export default Rating;
