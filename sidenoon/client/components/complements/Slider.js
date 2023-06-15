import { useState, useEffect } from "react";
import useDidUpdate from "../../hooks/useDidUpdate";
import Swipe from "react-easy-swipe";
import { v4 as uuid } from "uuid";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";

const Slider = ({ defaultJumpSize, disabled, className, children }) => {
  const [sliderContainerId, setSliderContainerId] = useState();
  const [sliderId, setSliderId] = useState();
  const [translate, setTranslate] = useState(0);
  const [isMoreLeft, setMoreLeft] = useState(false);
  const [isMoreRight, setMoreRight] = useState(false);
  const [firstExecuted, setFirstExecuted] = useState(false);

  useEffect(() => {
    const sliderContainerId = uuid();
    const sliderId = uuid();
    setSliderContainerId(sliderContainerId);
    setSliderId(sliderId);
  }, []);

  useEffect(() => {
    if (!firstExecuted && !disabled && sliderContainerId && sliderId) {
      const sliderContainerElement = document.getElementById(sliderContainerId);
      const sliderElement = document.getElementById(sliderId);
      if (sliderContainerElement && sliderElement) {
        setMoreLeft(translate < 0);
        setMoreRight(
          translate >
            -(
              sliderElement.getBoundingClientRect().width -
              sliderContainerElement.getBoundingClientRect().width
            )
        );
        setFirstExecuted(true);
      }
    }
  }, [disabled, sliderContainerId, sliderId]);

  useDidUpdate(() => {
    const sliderContainerElement = document.getElementById(sliderContainerId);
    const sliderElement = document.getElementById(sliderId);
    if (sliderContainerElement && sliderElement) {
      setMoreLeft(translate < 0);
      setMoreRight(
        translate >
          -(
            sliderElement.getBoundingClientRect().width -
            sliderContainerElement.getBoundingClientRect().width
          )
      );
    }
  }, [translate]);

  useEffect(() => {
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [translate]);

  const handleResize = () => {
    const sliderContainerElement = document.getElementById(sliderContainerId);
    const sliderElement = document.getElementById(sliderId);
    if (sliderContainerElement && sliderElement) {
      setMoreLeft(translate < 0);
      setMoreRight(
        translate >
          -(
            sliderElement.getBoundingClientRect().width -
            sliderContainerElement.getBoundingClientRect().width
          )
      );
    }
  };

  const moveLeft = (jumpSize) => {
    if (isMoreLeft && !disabled) {
      setTranslate((translate) =>
        Math.min(translate + (!jumpSize ? defaultJumpSize : jumpSize), 0)
      );
    }
  };

  const moveRight = (jumpSize) => {
    if (isMoreRight && !disabled) {
      const sliderContainerElement = document.getElementById(sliderContainerId);
      const sliderElement = document.getElementById(sliderId);
      setTranslate((translate) =>
        Math.max(
          translate - (!jumpSize ? defaultJumpSize : jumpSize),
          -(
            sliderElement.getBoundingClientRect().width -
            sliderContainerElement.getBoundingClientRect().width
          )
        )
      );
    }
  };

  return (
    <div
      id={sliderContainerId}
      className="flex relative items-center overflow-hidden"
    >
      <div className="flex flex-col absolute left-0 z-[1] h-full justify-center p-2 bg-gradient-to-r from-white to-[#ffffff00]">
        <IoIosArrowBack
          className={`${
            isMoreLeft && !disabled
              ? "hover:scale-125 cursor-pointer duration-200"
              : "opacity-50"
          }`}
          size={26}
          onClick={() => moveLeft()}
        />
      </div>
      <Swipe
        onSwipeLeft={() => moveRight(250)}
        onSwipeRight={() => moveLeft(250)}
        allowMouseEvents
      >
        <div
          id={sliderId}
          className={`flex items-center px-10 duration-300 ${className}`}
          style={{ transform: `translateX(${translate}px)` }}
        >
          {children}
        </div>
      </Swipe>
      <div className="flex flex-col absolute right-0 z-[1] h-full justify-center p-2 bg-gradient-to-l from-white to-[#ffffff00]">
        <IoIosArrowForward
          className={`${
            isMoreRight && !disabled
              ? "hover:scale-125 cursor-pointer duration-200"
              : "opacity-50"
          }`}
          size={26}
          onClick={() => moveRight()}
        />
      </div>
    </div>
  );
};

export default Slider;
