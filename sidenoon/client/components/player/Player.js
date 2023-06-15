import { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/router";
import Image from "next/image";
import hlsjs from "hls.js";
import { Transition } from "react-transition-group";
import { logMovieHistory, logChapterHistory } from "../../api/users";
import useDidUpdate from "../../hooks/useDidUpdate";
import useDidMount from "../../hooks/useDidMount";
import useLocalStorage from "../../hooks/useLocalStorage";
import useBreakpoint from "../../hooks/useBreakpoint";
import useGetBreakpoint from "../../hooks/useGetBreakpoint";
import { formatTime } from "../../utils/utils";
import { FaPlay } from "react-icons/fa";
import { CgSpinner } from "react-icons/cg";
import { VscRunErrors } from "react-icons/vsc";
import { IoPlay, IoPlaySkipBack, IoPlaySkipForward } from "react-icons/io5";
import {
  IoMdPause,
  IoMdVolumeHigh,
  IoMdVolumeLow,
  IoMdVolumeMute,
  IoMdVolumeOff,
  IoMdSettings,
} from "react-icons/io";
import {
  MdOutlineReplay,
  MdSubtitles,
  MdSubtitlesOff,
  MdVideoSettings,
  MdOutlineSubtitles,
  MdHighQuality,
  MdPictureInPictureAlt,
} from "react-icons/md";
import { AiOutlineAudio } from "react-icons/ai";
import { SiSpeedtest } from "react-icons/si";
import { BiArrowBack, BiFullscreen, BiExitFullscreen } from "react-icons/bi";

const usePlayer = (playerRef) => {
  const [player, setPlayer] = useState();

  useEffect(() => {
    const video = playerRef.current;
    video.onplaying = () => {
      setPlayer((player) => ({
        ...player,
        loading: false,
      }));
    };
    video.onwaiting = () => {
      setPlayer((player) => ({
        ...player,
        loading: true,
      }));
    };
    video.onplay = () => {
      setPlayer((player) => ({
        ...player,
        paused: false,
        ended: false,
      }));
    };
    video.onpause = () => {
      setPlayer((player) => ({
        ...player,
        paused: true,
      }));
    };
    video.onended = () => {
      setPlayer((player) => ({
        ...player,
        ended: true,
        paused: true,
      }));
    };
    video.ontimeupdate = () => {
      setPlayer((player) => ({
        ...player,
        time: video.currentTime,
      }));
    };
    video.onvolumechange = () => {
      setPlayer((player) => ({
        ...player,
        volume: video.volume,
        muted: video.muted,
      }));
    };
    video.ondurationchange = () => {
      setPlayer((player) => ({
        ...player,
        duration: video.duration,
      }));
    };
    video.onprogress = () => {
      const buffered = video.buffered;
      setPlayer((player) => ({
        ...player,
        buffer:
          buffered.length > 0
            ? buffered.end(buffered.length - 1)
            : player.buffer,
      }));
    };
    setPlayer({
      loading: true,
      paused: video.paused,
      ended: video.ended,
      volume: video.volume,
      muted: video.muted,
      time: video.currentTime ? video.currentTime : 0,
      duration: video.duration ? video.duration : 0,
      buffer: 0,
      speed: video.playbackRate,
      play: () =>
        new Promise((resolve, reject) =>
          video.play().then(resolve).catch(reject)
        ),
      pause: () => {
        video.pause();
      },
      mute: () => {
        video.muted = true;
      },
      unmute: () => {
        video.muted = false;
      },
      setSpeed: (speed) => {
        video.playbackRate = speed;
        if ("setPositionState" in navigator.mediaSession) {
          navigator.mediaSession.setPositionState({
            duration: video.duration ? video.duration : 0,
            playbackRate: video.playbackRate ? video.playbackRate : 1,
            position: video.currentTime ? video.currentTime : 0,
          });
        }
      },
      setVolume: (volume) => {
        video.volume = volume / 100;
      },
      seek: (time) => {
        video.currentTime = time;
      },
    });
  }, []);

  return player;
};

const MainPlayButton = ({
  player,
  video,
  isFirstPlayed,
  setFirstPlayed,
  setShowControlBar,
  mainPlayButtonHide,
  setMainPlayButtonHide,
  setMuted,
}) => {
  const handleMainPlayButton = (event) => {
    event.stopPropagation();
    if (!isFirstPlayed && !mainPlayButtonHide) {
      setMainPlayButtonHide(true);
    }
  };

  return (
    <Transition
      in={!mainPlayButtonHide}
      timeout={{
        appear: 0,
        enter: 0,
        exit: 300,
      }}
      unmountOnExit
      onExited={() => {
        setFirstPlayed(true);
        setShowControlBar(true);
        player
          .play()
          .then(() => {})
          .catch(() => {
            setMuted(true);
            video.muted = true;
            player.play();
          });
      }}
    >
      {(state) => (
        <div
          className={`flex flex-col absolute inset-0 justify-center items-center h-full ${
            state === "entered" ? "opacity-100" : "opacity-0"
          } duration-300`}
        >
          <FaPlay
            className={`text-white hover:text-grey-400 text-[28px] msx:text-[40px] tm:text-[48px] md:text-[58px] ${
              state === "entered" ? "scale-100" : "scale-0"
            } drop-shadow-lg cursor-pointer duration-300`}
            onClick={handleMainPlayButton}
          />
        </div>
      )}
    </Transition>
  );
};

const Loading = ({ updatePlay }) => {
  return (
    <div
      className="flex flex-col absolute inset-0 justify-center items-center h-full"
      onClick={updatePlay}
    >
      <CgSpinner className="text-white text-[28px] msx:text-[40px] tm:text-[48px] md:text-[58px] animate-spin" />
    </div>
  );
};

const Error = () => {
  return (
    <div className="flex absolute inset-0 justify-center items-center space-x-2 h-full p-4 bg-gradient-to-t from-black to-grey-900 text-white rounded-md">
      <VscRunErrors className="text-[24px] xm:text-[30px] tm:text-[32px] sm:text-[34px] md:text-[38px]" />
      <h3 className="text-sm xm:text-base sm:text-lg md:text-xl font-bold">
        ¡Ha ocurrido un error al reproducir este contenido!
      </h3>
    </div>
  );
};

const ProgressBar = ({ source, player, updatePlay, setLastMouseMove }) => {
  const time = player.time;
  const duration = player.duration;
  const buffer = player.buffer;
  const [thumbnail, setThumbnail] = useState();
  const [progressTimeSize, setProgressTimeSize] = useState(0);
  const [bufferSize, setBufferSize] = useState(0);
  const progressBarRef = useRef();
  const [thumbnailPosition, setThumbnailPosition] = useState(0);
  const [thumbnailTime, setThumbnailTime] = useState(0);
  const [seekPosition, setSeekPosition] = useState(0);
  const [isHovering, setHovering] = useState(false);
  const isMDScreen = useBreakpoint(768, false);

  useEffect(() => {
    setProgressTimeSize((time / duration) * 100);
  }, [time]);

  useEffect(() => {
    setBufferSize((buffer / duration) * 100);
  }, [buffer]);

  const handleMouseEnter = (event) => {
    setThumbnail(
      source +
        "/thumbnails/thumbnail_" +
        (Math.ceil(
          ((event.pageX - progressBarRef.current.getBoundingClientRect().left) *
            duration) /
            progressBarRef.current.getBoundingClientRect().width /
            20
        ) +
          1) +
        ".jpeg"
    );
    setThumbnailPosition(
      Math.max(
        Math.min(
          event.pageX -
            progressBarRef.current.getBoundingClientRect().left -
            (!isMDScreen ? 125 : 155) / 2,
          progressBarRef.current.getBoundingClientRect().width -
            (!isMDScreen ? 125 : 155)
        ),
        0
      )
    );
    setThumbnailTime(
      formatTime(
        ((event.pageX - progressBarRef.current.getBoundingClientRect().left) *
          duration) /
          progressBarRef.current.getBoundingClientRect().width
      )
    );
    setSeekPosition(
      Math.min(
        event.pageX - progressBarRef.current.getBoundingClientRect().left,
        progressBarRef.current.getBoundingClientRect().width -
          0.15 * parseFloat(getComputedStyle(document.documentElement).fontSize)
      )
    );
    setHovering(true);
  };

  const handleMouseLeave = () => {
    setHovering(false);
  };

  const handleMouseMove = (event) => {
    setThumbnail(
      source +
        "/thumbnails/thumbnail_" +
        (Math.ceil(
          ((event.pageX - progressBarRef.current.getBoundingClientRect().left) *
            duration) /
            progressBarRef.current.getBoundingClientRect().width /
            20
        ) +
          1) +
        ".jpeg"
    );
    setThumbnailPosition(
      Math.max(
        Math.min(
          event.pageX -
            progressBarRef.current.getBoundingClientRect().left -
            (!isMDScreen ? 125 : 155) / 2,
          progressBarRef.current.getBoundingClientRect().width -
            (!isMDScreen ? 125 : 155)
        ),
        0
      )
    );
    setThumbnailTime(
      formatTime(
        ((event.pageX - progressBarRef.current.getBoundingClientRect().left) *
          duration) /
          progressBarRef.current.getBoundingClientRect().width
      )
    );
    setSeekPosition(
      Math.min(
        event.pageX - progressBarRef.current.getBoundingClientRect().left,
        progressBarRef.current.getBoundingClientRect().width -
          0.15 * parseFloat(getComputedStyle(document.documentElement).fontSize)
      )
    );
  };

  useEffect(() => {
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleResize = (event) => {
    setThumbnail(
      source +
        "/thumbnails/thumbnail_" +
        (Math.ceil(
          ((event.pageX - progressBarRef.current.getBoundingClientRect().left) *
            duration) /
            progressBarRef.current.getBoundingClientRect().width /
            20
        ) +
          1) +
        ".jpeg"
    );
    setThumbnailPosition(
      Math.max(
        Math.min(
          event.pageX -
            progressBarRef.current.getBoundingClientRect().left -
            (!isMDScreen ? 125 : 155) / 2,
          progressBarRef.current.getBoundingClientRect().width -
            (!isMDScreen ? 125 : 155)
        ),
        0
      )
    );
    setThumbnailTime(
      formatTime(
        ((event.pageX - progressBarRef.current.getBoundingClientRect().left) *
          duration) /
          progressBarRef.current.getBoundingClientRect().width
      )
    );
    setSeekPosition(
      Math.min(
        event.pageX - progressBarRef.current.getBoundingClientRect().left,
        progressBarRef.current.getBoundingClientRect().width -
          0.15 * parseFloat(getComputedStyle(document.documentElement).fontSize)
      )
    );
  };

  const seek = (event) => {
    event.stopPropagation();
    const seekTime =
      (seekPosition * duration) /
      progressBarRef.current.getBoundingClientRect().width;
    player.seek(seekTime);
  };

  return (
    <div
      className="relative w-full h-[0.3rem] md:h-[0.4rem] bg-grey-500 bg-opacity-30 cursor-pointer duration-300"
      onClick={() => setLastMouseMove(new Date())}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      ref={progressBarRef}
    >
      <div
        className="absolute h-full bg-white bg-opacity-30"
        style={{ width: `${bufferSize}%` }}
      />
      <div
        className="absolute h-full bg-white"
        style={{ width: `${progressTimeSize}%` }}
      />
      <Transition
        in={isHovering}
        timeout={{
          appear: 0,
          enter: 0,
          exit: 300,
        }}
        appear
        mountOnEnter
        unmountOnExit
      >
        {(state) => (
          <>
            <div
              className={`flex flex-col items-center space-y-1 absolute bottom-[0.7rem] ${
                state === "entered" ? "opacity-100" : "opacity-0"
              } transition-opacity duration-300 cursor-auto`}
              style={{ left: `${thumbnailPosition}px` }}
              onClick={(event) => updatePlay(event, true)}
              onMouseEnter={handleMouseLeave}
            >
              <div className="relative w-[125px] h-[70px] md:w-[155px] md:h-[90px] bg-black rounded-sm border-2 border-solid border-white">
                <Image
                  className="rounded-sm border-2 border-solid border-white"
                  src={thumbnail}
                  alt=""
                  layout="fill"
                />
              </div>
              <span className="text-xs md:text-sm text-white">
                {thumbnailTime}
              </span>
            </div>
            <div
              className={`${
                state === "entered" ? "opacity-100" : "opacity-0"
              } absolute w-[0.15rem] h-full bg-default transition-opacity duration-300`}
              style={{ left: `${seekPosition}px` }}
              onClick={seek}
            />
          </>
        )}
      </Transition>
    </div>
  );
};

const PlayButton = ({ player, setLastMouseMove }) => {
  const isPaused = player.paused;

  const play = (event) => {
    event.stopPropagation();
    if (isPaused) {
      setLastMouseMove(new Date());
      player.play();
    }
  };

  const pause = (event) => {
    event.stopPropagation();
    if (!isPaused) {
      setLastMouseMove(new Date());
      player.pause();
    }
  };

  return (
    <div>
      {isPaused ? (
        <IoPlay
          className="text-white hover:text-grey-400 cursor-pointer duration-300"
          onClick={play}
        />
      ) : (
        <IoMdPause
          className="text-white hover:text-grey-400 cursor-pointer duration-300"
          onClick={pause}
        />
      )}
    </div>
  );
};

const ReplayButton = ({ player, setLastMouseMove }) => {
  const isEnded = player.ended;

  const replay = (event) => {
    event.stopPropagation();
    if (isEnded) {
      setLastMouseMove(new Date());
      player.play();
    }
  };

  return (
    <div>
      <MdOutlineReplay
        className="text-white hover:text-grey-400 cursor-pointer duration-300"
        onClick={replay}
      />
    </div>
  );
};

const PreviousButton = ({ previousChapter, router }) => {
  return (
    <div>
      <IoPlaySkipBack
        className="text-white hover:text-grey-400 cursor-pointer duration-300"
        onClick={(event) => {
          event.stopPropagation();
          setLastMouseMove(new Date());
          router.push(`/watch?id=${previousChapter}`);
        }}
      />
    </div>
  );
};

const NextButton = ({ nextChapter, router }) => {
  return (
    <div>
      <IoPlaySkipForward
        className="text-white hover:text-grey-400 cursor-pointer duration-300"
        onClick={(event) => {
          event.stopPropagation();
          setLastMouseMove(new Date());
          router.push(`/watch?id=${nextChapter}`);
        }}
      />
    </div>
  );
};

const VolumeControl = ({
  volume,
  setVolume,
  isMuted,
  updateMuted,
  setLastMouseMove,
}) => {
  const [volumeSize, setVolumeSize] = useState(0);
  const [isHovering, setHovering] = useState(false);

  useEffect(() => {
    setVolumeSize((volume / 100) * 100);
  }, [volume]);

  const updateVolume = (event) => {
    setLastMouseMove(new Date());
    if (isMuted) {
      updateMuted();
    }
    setVolume(parseInt(event.target.value, 10));
  };

  return (
    <div
      className="flex items-center overflow-hidden"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      {!isMuted ? (
        volume > 0 ? (
          volume >= 50 ? (
            <IoMdVolumeHigh
              className="text-white hover:text-grey-400 cursor-pointer duration-300"
              onClick={(event) => {
                event.stopPropagation();
                setLastMouseMove(new Date());
                updateMuted();
              }}
            />
          ) : (
            <IoMdVolumeLow
              className="text-white hover:text-grey-400 cursor-pointer duration-300"
              onClick={(event) => {
                event.stopPropagation();
                setLastMouseMove(new Date());
                updateMuted();
              }}
            />
          )
        ) : (
          <IoMdVolumeMute
            className="text-white hover:text-grey-400 cursor-pointer duration-300"
            onClick={(event) => {
              event.stopPropagation();
              setLastMouseMove(new Date());
              updateMuted();
            }}
          />
        )
      ) : (
        <IoMdVolumeOff
          className="text-white hover:text-grey-400 cursor-pointer duration-300"
          onClick={(event) => {
            event.stopPropagation();
            setLastMouseMove(new Date());
            updateMuted();
          }}
        />
      )}
      <Transition
        in={isHovering}
        timeout={{
          appear: 0,
          enter: 0,
          exit: 300,
        }}
      >
        {(state) => (
          <div
            className={`hidden md:flex relative ${
              state === "entered"
                ? "w-16 ml-2 opacity-100"
                : "w-0 ml-0 opacity-0"
            } duration-300`}
          >
            <div className="absolute w-full h-[0.3rem] bg-grey-500 bg-opacity-60 rounded-md" />
            <div
              className="absolute h-[0.3rem] bg-white rounded-md"
              style={{ width: `${volumeSize}%` }}
            />
            <input
              className="z-[1] appearance-none w-full h-[0.3rem] bg-transparent cursor-pointer"
              type="range"
              value={volume}
              onChange={updateVolume}
              min="0"
              max="100"
              step="0.01"
            />
          </div>
        )}
      </Transition>
    </div>
  );
};

const Duration = ({
  player,
  durationMode,
  setDurationMode,
  setLastMouseMove,
}) => {
  const time = player.time;
  const duration = player.duration;
  const formattedTime = formatTime(
    durationMode === "current"
      ? time
      : durationMode === "remaining"
      ? duration - time
      : null
  );
  const formattedDuration = formatTime(duration);

  const updateDurationMode = (event) => {
    event.stopPropagation();
    setLastMouseMove(new Date());
    setDurationMode(
      durationMode === "current"
        ? "remaining"
        : durationMode === "remaining"
        ? "current"
        : null
    );
  };

  return (
    <div className="flex text-white text-[12px] xm:text-[13px] xms:text-[15px] tm:text-[16px]">
      <span
        className="text-white hover:text-grey-400 cursor-pointer duration-300"
        onClick={updateDurationMode}
      >
        {formattedTime}
      </span>
      <span className="before:content-['•'] before:mx-[0.3rem]">
        {formattedDuration}
      </span>
    </div>
  );
};

const CaptionsToggleButton = ({ showCaptions, setLastMouseMove }) => {
  return (
    <div>
      {!showCaptions ? (
        <MdSubtitlesOff className="text-white hover:text-grey-400 cursor-pointer duration-300" />
      ) : (
        <MdSubtitles className="text-white hover:text-grey-400 cursor-pointer duration-300" />
      )}
    </div>
  );
};

const SettingsMenu = ({
  isSettingsOpen,
  setSettingsOpen,
  resolution,
  quality,
  setQuality,
  speed,
  setSpeed,
  setLastMouseMove,
}) => {
  const [isHoveringHQ, setHoveringHQ] = useState(false);
  const [activeSettingsMenuType, setActiveSettingsMenuType] = useState();
  const settingsMenuRef = useRef();
  const breakpoint = useGetBreakpoint();

  useEffect(() => {
    document.addEventListener("click", handleClick);
    return () => {
      document.removeEventListener("click", handleClick);
    };
  }, [isSettingsOpen]);

  const handleClick = (event) => {
    if (isSettingsOpen && !settingsMenuRef.current.contains(event.target)) {
      setSettingsOpen(false);
    }
  };

  const updateSettingsOpen = (event) => {
    event.stopPropagation();
    setLastMouseMove(new Date());
    setSettingsOpen((isSettingsOpen) => {
      if (!isSettingsOpen) {
        setActiveSettingsMenuType();
      }
      return !isSettingsOpen;
    });
  };

  return (
    <div className="flex flex-col-reverse relative" ref={settingsMenuRef}>
      <IoMdSettings
        className={`text-white hover:text-grey-400 ${
          isSettingsOpen ? "rotate-45" : ""
        } ${isHoveringHQ ? "text-grey-400" : ""} cursor-pointer duration-300`}
        onClick={updateSettingsOpen}
      />
      {/* {resolution === 5 ? ( */}
      {quality === 3 ? (
        <MdHighQuality
          className="text-default absolute -top-1 -right-1 cursor-pointer"
          size={20}
          onClick={updateSettingsOpen}
          onMouseEnter={() => setHoveringHQ(true)}
          onMouseLeave={() => setHoveringHQ(false)}
        />
      ) : null}
      <Transition
        in={isSettingsOpen}
        timeout={{
          appear: 0,
          enter: 0,
          exit: 300,
        }}
        appear
        mountOnEnter
        unmountOnExit
      >
        {(state) => (
          <div
            className={`flex flex-col absolute ${
              state === "entered" ? "opacity-100" : "opacity-0"
            } w-64 mb-5 xm:mb-6 tm:mb-8 md:mb-9 bg-white bg-opacity-70 text-sm rounded-[0.225rem] duration-300 scale-[0.4] smx:scale-[0.5] xm:scale-[0.6] txms:scale-[0.7] tm:scale-[0.8] sm:scale-[0.9] md:scale-100 origin-bottom-right overflow-hidden`}
            style={{
              right: -(
                (document.pictureInPictureEnabled ? 75 : 38) -
                (breakpoint > 768
                  ? 0
                  : breakpoint >= 520 && breakpoint < 768
                  ? 10
                  : breakpoint >= 360 && breakpoint < 520
                  ? 26
                  : 36)
              ),
            }}
          >
            {!activeSettingsMenuType ? (
              <>
                {/* <button
                  className="flex justify-between items-center px-4 py-[0.6rem] bg-white hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300"
                  onClick={(event) => {
                    event.stopPropagation();
                    setLastMouseMove(new Date());
                    setActiveSettingsMenuType("qualitySettings");
                  }}
                >
                  <div className="flex items-center space-x-2">
                    <MdVideoSettings size={20} />
                    <span className="font-bold">Calidad</span>
                  </div>
                  <div className="flex items-center space-x-1 text-xs font-bold">
                    {
                      {
                        "-1": "Automatica",
                        0: "144p",
                        1: "240p",
                        2: "360p",
                        3: "480p",
                        4: "720p",
                        5: (
                          <div className="flex items-center space-x-1">
                            <span>1080p</span>
                            <MdHighQuality size={20} />
                          </div>
                        ),
                      }[quality]
                    }
                  </div>
                </button> */}
                <button
                  className="flex justify-between items-center px-4 py-[0.6rem] bg-white hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300"
                  onClick={(event) => {
                    event.stopPropagation();
                    setLastMouseMove(new Date());
                    setActiveSettingsMenuType("qualitySettings");
                  }}
                >
                  <div className="flex items-center space-x-2">
                    <MdVideoSettings size={20} />
                    <span className="font-bold">Calidad</span>
                  </div>
                  <div className="flex items-center space-x-1 text-xs font-bold">
                    {
                      {
                        1: "240p",
                        2: "420p",
                        3: (
                          <div className="flex items-center space-x-1">
                            <span>1080p</span>
                            <MdHighQuality size={20} />
                          </div>
                        ),
                      }[quality]
                    }
                  </div>
                </button>
                <button
                  className="flex justify-between items-center px-4 py-[0.6rem] bg-white hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300"
                  onClick={(event) => {
                    event.stopPropagation();
                    setLastMouseMove(new Date());
                    setActiveSettingsMenuType("speedSettings");
                  }}
                >
                  <div className="flex items-center space-x-2">
                    <SiSpeedtest size={20} />
                    <span className="font-bold">Velocidad</span>
                  </div>
                  <span className="text-xs font-bold">
                    {speed === "normal" ? "Normal" : speed}
                  </span>
                </button>
                <button
                  className="flex justify-between items-center px-4 py-[0.6rem] bg-white hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300"
                  onClick={(event) => {
                    event.stopPropagation();
                    setLastMouseMove(new Date());
                    setActiveSettingsMenuType("audioSettings");
                  }}
                >
                  <div className="flex items-center space-x-2">
                    <AiOutlineAudio size={20} />
                    <span className="font-bold">Audio</span>
                  </div>
                  <span className="text-xs font-bold">Español</span>
                </button>
                <button
                  className="flex justify-between items-center px-4 py-[0.6rem] bg-white hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300"
                  onClick={(event) => {
                    event.stopPropagation();
                    setLastMouseMove(new Date());
                    setActiveSettingsMenuType("subtitlesSettings");
                  }}
                >
                  <div className="flex items-center space-x-2">
                    <MdOutlineSubtitles size={22} />
                    <span className="font-bold">Subtitulos</span>
                  </div>
                  <span className="text-xs font-bold">Español</span>
                </button>
              </>
            ) : activeSettingsMenuType === "qualitySettings" ? (
              // <>
              //   <button
              //     className="flex px-4 py-[0.6rem] bg-white hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300"
              //     onClick={(event) => {
              //       event.stopPropagation();
              //       setLastMouseMove(new Date());
              //       setActiveSettingsMenuType();
              //     }}
              //   >
              //     <BiArrowBack size={20} />
              //   </button>
              //   <div className="flex flex-col max-h-[158.667px] mdlg:max-h-full overflow-y-auto">
              //     <button
              //       className={`flex items-center space-x-1 px-4 py-[0.6rem] ${
              //         quality !== 5 ? "bg-white" : "bg-grey-350"
              //       } hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300`}
              //       onClick={() => setQuality(5)}
              //     >
              //       <span className="font-bold">1080p</span>
              //       <MdHighQuality size={20} />
              //     </button>
              //     <button
              //       className={`flex items-center px-4 py-[0.6rem] ${
              //         quality !== 4 ? "bg-white" : "bg-grey-350"
              //       } hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300`}
              //       onClick={() => setQuality(4)}
              //     >
              //       <span className="font-bold">720p</span>
              //     </button>
              //     <button
              //       className={`flex px-4 py-[0.6rem] ${
              //         quality !== 3 ? "bg-white" : "bg-grey-350"
              //       } hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300`}
              //       onClick={() => setQuality(3)}
              //     >
              //       <span className="font-bold">480p</span>
              //     </button>
              //     <button
              //       className={`flex px-4 py-[0.6rem] ${
              //         quality !== 2 ? "bg-white" : "bg-grey-350"
              //       } hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300`}
              //       onClick={() => setQuality(2)}
              //     >
              //       <span className="font-bold">360p</span>
              //     </button>
              //     <button
              //       className={`flex px-4 py-[0.6rem] ${
              //         quality !== 1 ? "bg-white" : "bg-grey-350"
              //       } hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300`}
              //       onClick={() => setQuality(1)}
              //     >
              //       <span className="font-bold">240p</span>
              //     </button>
              //     <button
              //       className={`flex px-4 py-[0.6rem] ${
              //         quality !== 0 ? "bg-white" : "bg-grey-350"
              //       } hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300`}
              //       onClick={() => setQuality(0)}
              //     >
              //       <span className="font-bold">144p</span>
              //     </button>
              //     <button
              //       className={`flex px-4 py-[0.6rem] ${
              //         quality !== -1 ? "bg-white" : "bg-grey-350"
              //       } hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300`}
              //       onClick={() => setQuality(-1)}
              //     >
              //       <span className="font-bold">Automatica</span>
              //     </button>
              //   </div>
              // </>
              <>
                <button
                  className="flex px-4 py-[0.6rem] bg-white hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300"
                  onClick={(event) => {
                    event.stopPropagation();
                    setLastMouseMove(new Date());
                    setActiveSettingsMenuType();
                  }}
                >
                  <BiArrowBack size={20} />
                </button>
                <div className="flex flex-col max-h-[158.667px] mdlg:max-h-full overflow-y-auto">
                  <button
                    className={`flex items-center space-x-1 px-4 py-[0.6rem] ${
                      quality !== 3 ? "bg-white" : "bg-grey-350"
                    } hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300`}
                    onClick={() => setQuality(3)}
                  >
                    <span className="font-bold">1080p</span>
                    <MdHighQuality size={20} />
                  </button>
                  <button
                    className={`flex px-4 py-[0.6rem] ${
                      quality !== 2 ? "bg-white" : "bg-grey-350"
                    } hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300`}
                    onClick={() => setQuality(2)}
                  >
                    <span className="font-bold">420p</span>
                  </button>
                  <button
                    className={`flex px-4 py-[0.6rem] ${
                      quality !== 1 ? "bg-white" : "bg-grey-350"
                    } hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300`}
                    onClick={() => setQuality(1)}
                  >
                    <span className="font-bold">240p</span>
                  </button>
                </div>
              </>
            ) : activeSettingsMenuType === "speedSettings" ? (
              <>
                <button
                  className="flex px-4 py-[0.6rem] bg-white hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300"
                  onClick={(event) => {
                    event.stopPropagation();
                    setLastMouseMove(new Date());
                    setActiveSettingsMenuType();
                  }}
                >
                  <BiArrowBack size={20} />
                </button>
                <div className="flex flex-col max-h-[158.667px] mdlg:max-h-full overflow-y-auto">
                  <button
                    className={`flex px-4 py-[0.6rem] ${
                      speed !== 2 ? "bg-white" : "bg-grey-350"
                    } hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300`}
                    onClick={() => setSpeed(2)}
                  >
                    <span className="font-bold">2</span>
                  </button>
                  <button
                    className={`flex px-4 py-[0.6rem] ${
                      speed !== 1.5 ? "bg-white" : "bg-grey-350"
                    } hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300`}
                    onClick={() => setSpeed(1.5)}
                  >
                    <span className="font-bold">1.5</span>
                  </button>
                  <button
                    className={`flex px-4 py-[0.6rem] ${
                      speed !== "normal" ? "bg-white" : "bg-grey-350"
                    } hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300`}
                    onClick={() => setSpeed("normal")}
                  >
                    <span className="font-bold">Normal</span>
                  </button>
                  <button
                    className={`flex px-4 py-[0.6rem] ${
                      speed !== 0.5 ? "bg-white" : "bg-grey-350"
                    } hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300`}
                    onClick={() => setSpeed(0.5)}
                  >
                    <span className="font-bold">0.5</span>
                  </button>
                  <button
                    className={`flex px-4 py-[0.6rem] ${
                      speed !== 0.25 ? "bg-white" : "bg-grey-350"
                    } hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300`}
                    onClick={() => setSpeed(0.25)}
                  >
                    <span className="font-bold">0.25</span>
                  </button>
                </div>
              </>
            ) : activeSettingsMenuType === "audioSettings" ? (
              <>
                <button
                  className="flex px-4 py-[0.6rem] bg-white hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300"
                  onClick={(event) => {
                    event.stopPropagation();
                    setLastMouseMove(new Date());
                    setActiveSettingsMenuType();
                  }}
                >
                  <BiArrowBack size={20} />
                </button>
                <div className="flex flex-col max-h-[158.667px] mdlg:max-h-full overflow-y-auto">
                  <button className="flex px-4 py-[0.6rem] bg-grey-300 hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300">
                    <span className="font-bold">Español</span>
                  </button>
                </div>
              </>
            ) : activeSettingsMenuType === "subtitlesSettings" ? (
              <>
                <button
                  className="flex px-4 py-[0.6rem] bg-white hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300"
                  onClick={(event) => {
                    event.stopPropagation();
                    setLastMouseMove(new Date());
                    setActiveSettingsMenuType();
                  }}
                >
                  <BiArrowBack size={20} />
                </button>
                <div className="flex flex-col max-h-[158.667px] mdlg:max-h-full overflow-y-auto">
                  <button className="flex px-4 py-[0.6rem] bg-grey-300 hover:bg-grey-400 bg-opacity-70 hover:shadow-inner duration-300">
                    <span className="font-bold">Español</span>
                  </button>
                </div>
              </>
            ) : null}
          </div>
        )}
      </Transition>
    </div>
  );
};

const PictureInPictureToggleButton = ({
  updatePictureInPicture,
  setLastMouseMove,
}) => {
  return (
    <div>
      <MdPictureInPictureAlt
        className="text-white hover:text-grey-400 cursor-pointer duration-300"
        onClick={(event) => {
          event.stopPropagation();
          setLastMouseMove(new Date());
          updatePictureInPicture();
        }}
      />
    </div>
  );
};

const FullscreenToggleButton = ({
  isFullscreen,
  updateFullscreen,
  setLastMouseMove,
}) => {
  return (
    <div>
      {!isFullscreen ? (
        <BiFullscreen
          className="text-white hover:text-grey-400 cursor-pointer duration-300"
          onClick={(event) => {
            event.stopPropagation();
            setLastMouseMove(new Date());
            updateFullscreen();
          }}
        />
      ) : (
        <BiExitFullscreen
          className="text-white hover:text-grey-400 cursor-pointer duration-300"
          onClick={(event) => {
            event.stopPropagation();
            setLastMouseMove(new Date());
            updateFullscreen();
          }}
        />
      )}
    </div>
  );
};

const ControlBar = ({
  source,
  mode,
  player,
  resolution,
  quality,
  setQuality,
  speed,
  setSpeed,
  volume,
  setVolume,
  isMuted,
  updatePlay,
  updateMuted,
  previousChapter,
  nextChapter,
  durationMode,
  setDurationMode,
  isSettingsOpen,
  setSettingsOpen,
  showCaptions,
  updatePictureInPicture,
  isFullscreen,
  updateFullscreen,
  isShowControlBar,
  setLastMouseMove,
  router,
}) => {
  const isEnded = player?.ended;

  return (
    <Transition
      in={isShowControlBar}
      timeout={{
        appear: 0,
        enter: 0,
        exit: 300,
      }}
      mountOnEnter
      unmountOnExit
    >
      {(state) => (
        <>
          <div
            className={`absolute inset-x-0 bottom-0 w-full h-1/4 rounded-b-md bg-gradient-to-t from-black ${
              state === "entered" ? "opacity-100" : "opacity-0"
            } duration-300`}
            onClick={updatePlay}
          />
          <div
            className={`flex flex-col space-y-1 tm:space-y-2 md:space-y-3 px-2 pb-1 xm:px-2 xm:pb-2 tm:px-3 tm:pb-3 md:px-4 md:pb-4 z-[1] text-[14px] xm:text-[18px] xms:text-[20px] tm:text-[24px] md:text-[25px] rounded-b-md ${
              state === "entered" ? "opacity-100" : "opacity-0"
            } duration-300`}
          >
            <ProgressBar
              source={source}
              player={player}
              updatePlay={updatePlay}
              setLastMouseMove={setLastMouseMove}
            />
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1 tm:space-x-2 md:space-x-3">
                {mode === "serie" && previousChapter ? (
                  <PreviousButton
                    previousChapter={previousChapter}
                    setLastMouseMove={setLastMouseMove}
                    router={router}
                  />
                ) : null}
                {!isEnded ? (
                  <PlayButton
                    player={player}
                    setLastMouseMove={setLastMouseMove}
                  />
                ) : (
                  <ReplayButton
                    player={player}
                    setLastMouseMove={setLastMouseMove}
                  />
                )}
                {mode === "serie" && nextChapter ? (
                  <NextButton
                    nextChapter={nextChapter}
                    setLastMouseMove={setLastMouseMove}
                    router={router}
                  />
                ) : null}
                <VolumeControl
                  volume={volume}
                  setVolume={setVolume}
                  isMuted={isMuted}
                  updateMuted={updateMuted}
                  setLastMouseMove={setLastMouseMove}
                />
                <Duration
                  player={player}
                  durationMode={durationMode}
                  setDurationMode={setDurationMode}
                  setLastMouseMove={setLastMouseMove}
                />
              </div>
              <div className="flex items-center space-x-1 tm:space-x-2 md:space-x-3">
                <CaptionsToggleButton
                  showCaptions={showCaptions}
                  setLastMouseMove={setLastMouseMove}
                />
                {hlsjs.isSupported() ? (
                  <SettingsMenu
                    isSettingsOpen={isSettingsOpen}
                    setSettingsOpen={setSettingsOpen}
                    resolution={resolution}
                    quality={quality}
                    setQuality={setQuality}
                    speed={speed}
                    setSpeed={setSpeed}
                    setLastMouseMove={setLastMouseMove}
                  />
                ) : null}
                {document.pictureInPictureEnabled ? (
                  <PictureInPictureToggleButton
                    updatePictureInPicture={updatePictureInPicture}
                    setLastMouseMove={setLastMouseMove}
                  />
                ) : null}
                <FullscreenToggleButton
                  isFullscreen={isFullscreen}
                  updateFullscreen={updateFullscreen}
                  setLastMouseMove={setLastMouseMove}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </Transition>
  );
};

const Player = ({
  uuid,
  seasonUUID,
  chapterUUID,
  title,
  producer,
  seasons,
  chapters,
  historyTime,
  mode,
  isLoadingProps,
}) => {
  const state = useSelector((state) => state);
  const router = useRouter();
  const [source, setSource] = useState();
  // const masterPlaylist = `${source}/master.m3u8`;
  const masterPlaylist = `${source}/${
    mode === "movie"
      ? `${uuid}_original`
      : mode === "serie"
      ? `${chapterUUID}_original`
      : null
  }`;
  const [poster, setPoster] = useState("/");
  const isWritting = state.app.writting;
  const isHelping = state.app.helping;
  const isRegistering = state.profile.registering;
  const isLogging = state.profile.logging;
  const isVerificating = state.profile.verificating;
  const isRecoveringPassword = state.profile.recoveringPassword;
  const isChangingPassword = state.profile.changingPassword;
  const isFloating =
    isHelping ||
    isRegistering ||
    isLogging ||
    isVerificating ||
    isRecoveringPassword ||
    isChangingPassword;
  const playerRef = useRef();
  const [hls, setHls] = useState();
  const player = usePlayer(playerRef);
  const playerContainerRef = useRef();
  const playerContainer = playerContainerRef.current;
  const video = playerRef.current;
  const [isFirstPlayed, setFirstPlayed] = useState(false);
  const [mainPlayButtonHide, setMainPlayButtonHide] = useState(false);
  const loading = player?.loading;
  const isPaused = player?.paused;
  const ended = player?.ended;
  const playerVolume = player?.volume;
  const playerIsMuted = player?.muted;
  const time = player?.time;
  const duration = player?.duration;
  const [isError, setError] = useState(false);
  const [volume, setVolume, isVolumeReady] = useLocalStorage("volume", 100);
  const [isMuted, setMuted, isMutedReady] = useLocalStorage("muted", false);
  const [durationMode, setDurationMode, isDurationModeReady] = useLocalStorage(
    "durationMode",
    "current"
  );
  const [isSettingsOpen, setSettingsOpen] = useState(false);
  const [showCaptions, setShowCaptions, isShowCaptionsReady] = useLocalStorage(
    "showCaptions",
    false
  );
  // const [quality, setQuality, isQualityReady] = useLocalStorage("quality", -1);
  const [quality, setQuality, isQualityReady] = useLocalStorage("quality", 3);
  const [speed, setSpeed, isSpeedReady] = useLocalStorage("speed", "normal");
  const [isFullscreen, setFullScreen] = useState(false);
  const [isShowControlBar, setShowControlBar] = useState(false);
  const [previousChapter, setPreviousChapter] = useState();
  const [nextChapter, setNextChapter] = useState();
  const [lastMouseMove, setLastMouseMove] = useState(0);
  const [lastBackward, setLastBackward] = useState(0);
  const [lastForward, setLastForward] = useState(0);
  const [canChangeQuality, setCanChangeQuality] = useState(false);

  useDidMount(() => {
    setSource(
      `${process.env.MEDIA_API_URL}/uploads/${
        mode === "movie"
          ? `movies/${uuid}`
          : mode === "serie"
          ? `series/${uuid}/seasons/${seasonUUID}/${chapterUUID}`
          : null
      }/media`
    );
    if (mode === "serie") {
      const chapterIndex = chapters.findIndex(
        (chapter) => chapter.uuid === chapterUUID
      );
      const seasonIndex = seasons.findIndex(
        (season) => season.uuid === seasonUUID
      );
      const isPreviousChapter = seasonIndex !== 0 || chapterIndex !== 0;
      const isNextChapter =
        seasonIndex !== seasons.length - 1 ||
        chapterIndex !== chapters.length - 1;
      const previousChapter = isPreviousChapter
        ? chapterIndex !== 0
          ? chapters[chapterIndex - 1].id
          : seasons[seasonIndex - 1].chapters[
              seasons[seasonIndex - 1].chapters.length - 1
            ].id
        : false;
      const nextChapter = isNextChapter
        ? chapterIndex !== chapters.length - 1
          ? chapters[chapterIndex + 1].id
          : seasons[seasonIndex + 1].chapters[0].id
        : false;
      setPreviousChapter(previousChapter);
      setNextChapter(nextChapter);
    }
  });

  useEffect(() => {
    const poster =
      mode === "movie"
        ? `${process.env.MEDIA_API_URL}/uploads/movies/${uuid}/${uuid}_poster`
        : mode === "serie"
        ? `${process.env.MEDIA_API_URL}/uploads/series/${uuid}/seasons/${seasonUUID}/${chapterUUID}/${chapterUUID}_poster`
        : null;
    setPoster(poster);
  }, [uuid, chapterUUID]);

  useEffect(() => {
    if (!isLoadingProps && mode === "serie") {
      setSource(
        `${process.env.MEDIA_API_URL}/uploads/series/${uuid}/seasons/${seasonUUID}/${chapterUUID}`
      );
      const chapterIndex = chapters.findIndex(
        (chapter) => chapter.uuid === chapterUUID
      );
      const seasonIndex = seasons.findIndex(
        (season) => season.uuid === seasonUUID
      );
      const isPreviousChapter = seasonIndex !== 0 || chapterIndex !== 0;
      const isNextChapter =
        seasonIndex !== seasons.length - 1 ||
        chapterIndex !== chapters.length - 1;
      const previousChapter = isPreviousChapter
        ? chapterIndex !== 0
          ? chapters[chapterIndex - 1].id
          : seasons[seasonIndex - 1].chapters[
              seasons[seasonIndex - 1].chapters.length - 1
            ].id
        : false;
      const nextChapter = isNextChapter
        ? chapterIndex !== chapters.length - 1
          ? chapters[chapterIndex + 1].id
          : seasons[seasonIndex + 1].chapters[0].id
        : false;
      setPreviousChapter(previousChapter);
      setNextChapter(nextChapter);
    }
  }, [isLoadingProps]);

  useEffect(() => {
    const isReady =
      isVolumeReady &&
      isMutedReady &&
      isDurationModeReady &&
      isShowCaptionsReady &&
      isQualityReady &&
      isSpeedReady;
    if (isReady) {
      const video = playerRef.current;
      video.src =
        quality == 1
          ? `${masterPlaylist}_low.mp4`
          : quality == 2
          ? `${masterPlaylist}_medium.mp4`
          : masterPlaylist;
      video.playbackRate = speed === "normal" ? 1 : speed;
      video.volume = volume / 100;
      video.muted = isMuted;
      video
        .play()
        .then(() => {
          setMainPlayButtonHide(true);
        })
        .catch((_) => {});
      const canPlayVideoEvent = () => {
        video.currentTime = historyTime;
        video.removeEventListener("canplay", canPlayVideoEvent);
      };
      video.addEventListener("canplay", canPlayVideoEvent);
      setError(false);
      setCanChangeQuality(true);
      // if (hlsjs.isSupported()) {
      //   const hls = new hlsjs({
      //     autoStartLoad: false,
      //   });
      //   setHls(hls);
      //   hls.attachMedia(video);
      //   hls.on(hlsjs.Events.MEDIA_ATTACHED, () => {
      //     hls.loadSource(masterPlaylist);
      //     hls.on(hlsjs.Events.MANIFEST_PARSED, () => {
      //       hls.currentLevel = quality;
      //       hls.startLoad(historyTime);
      //       video.playbackRate = speed === "normal" ? 1 : speed;
      //       video.volume = volume / 100;
      //       video.muted = isMuted;
      //       video
      //         .play()
      //         .then(() => setMainPlayButtonHide(true))
      //         .catch((_) => {});
      //     });
      //   });
      //   hls.on(hlsjs.Events.ERROR, (_, data) => {
      //     const errorFatal = data.fatal;
      //     if (errorFatal) {
      //       if (data.type === hlsjs.ErrorTypes.NETWORK_ERROR) {
      //         hls.startLoad();
      //         return;
      //       }
      //       if (data.type === hlsjs.ErrorTypes.MEDIA_ERROR) {
      //         hls.recoverMediaError();
      //         return;
      //       }
      //       setError(true);
      //       hls.destroy();
      //     }
      //   });
      // } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      //   video.src = masterPlaylist;
      //   video.playbackRate = speed === "normal" ? 1 : speed;
      //   video.volume = volume / 100;
      //   video.muted = isMuted;
      //   video
      //     .play()
      //     .then(() => setMainPlayButtonHide(true))
      //     .catch((_) => {});
      // }
    }
  }, [
    source,
    isVolumeReady,
    isMutedReady,
    isDurationModeReady,
    isShowCaptionsReady,
    isQualityReady,
    isSpeedReady,
  ]);

  useEffect(() => {
    return () => {
      if (hls) {
        hls.destroy();
      }
    };
  }, [hls]);

  useEffect(() => {
    if (video && poster !== "/") {
      updateMediaSession();
    }
  }, [poster]);

  useEffect(() => {
    if (ended && mode == "serie" && nextChapter) {
      router.push(`/watch?id=${nextChapter}`);
    }
  }, [ended]);

  useEffect(() => {
    document.addEventListener("click", handleMouseLeaveTouch);
    document.addEventListener("ontouchstart", handleMouseLeaveTouch);
    return () => {
      document.removeEventListener("click", handleMouseLeaveTouch);
      document.removeEventListener("ontouchstart", handleMouseLeaveTouch);
    };
  }, [isFirstPlayed, isShowControlBar, isSettingsOpen]);

  const handleMouseMove = () => {
    if (isFirstPlayed) {
      if (!isShowControlBar) {
        setShowControlBar(true);
      }
      setLastMouseMove(new Date());
    }
  };

  const handleMouseLeave = () => {
    if (isFirstPlayed && !isSettingsOpen) {
      setShowControlBar(false);
    }
  };

  const handleMouseLeaveTouch = (event) => {
    if (
      isFirstPlayed &&
      playerContainer &&
      !playerContainer.contains(event.target)
    ) {
      if (isShowControlBar && !isSettingsOpen) {
        setShowControlBar(false);
      }
    }
  };

  useEffect(() => {
    const hideControlBarTimeout = null;
    if (isShowControlBar && !isSettingsOpen) {
      hideControlBarTimeout = setTimeout(() => {
        setShowControlBar(false);
      }, 2 * 1000);
    }
    return () => {
      if (hideControlBarTimeout) {
        clearTimeout(hideControlBarTimeout);
      }
    };
  }, [lastMouseMove, isShowControlBar, isSettingsOpen]);

  const updatePlay = (event, force) => {
    if (isFirstPlayed && (event.target === event.currentTarget || force)) {
      event.stopPropagation();
      setLastMouseMove(new Date());
      if (isPaused) {
        player.play();
      } else {
        player.pause();
      }
    }
  };

  useDidUpdate(() => {
    if (volume !== player.volume) {
      setVolume(player.volume * 100);
    }
    if (isMuted !== player.muted) {
      setMuted(player.muted);
    }
  }, [playerVolume, playerIsMuted]);

  useDidUpdate(() => {
    isMuted ? player.mute() : player.unmute();
  }, [isMuted]);

  // useDidUpdate(() => {
  //   if (hls) {
  //     hls.currentLevel = quality;
  //   }
  // }, [quality]);

  useDidUpdate(() => {
    if (canChangeQuality) {
      const time = player.time;
      video.src =
        quality == 1
          ? `${masterPlaylist}_low.mp4`
          : quality == 2
          ? `${masterPlaylist}_medium.mp4`
          : masterPlaylist;
      player.seek(time);
      if (!isPaused) {
        player.play();
      }
    }
  }, [quality, canChangeQuality]);

  useDidUpdate(() => {
    player.setSpeed(speed === "normal" ? 1 : speed);
  }, [speed]);

  const updateMuted = () => {
    setMuted(!isMuted);
  };

  const updatePictureInPicture = () => {
    if (!document.pictureInPictureElement) {
      if (
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement ||
        document.webkitFullscreenElement ||
        document.webkitFullscreenElement
      ) {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        } else if (document.mozCancelFullScreen) {
          document.mozCancelFullScreen();
        } else if (document.msExitFullscreen) {
          document.msExitFullscreen();
        }
        screen.orientation.unlock();
        setFullScreen(false);
      }
      video.requestPictureInPicture().catch((_) => {});
    } else {
      document.exitPictureInPicture();
    }
  };

  const updateFullscreen = () => {
    if (
      !document.fullscreenElement &&
      !document.webkitFullscreenElement &&
      !document.mozFullScreenElement &&
      !document.msFullscreenElement &&
      !document.webkitFullscreenElement &&
      !document.webkitFullscreenElement
    ) {
      if (playerContainer.requestFullscreen) {
        playerContainer.requestFullscreen();
      } else if (playerContainer.webkitRequestFullscreen) {
        playerContainer.webkitRequestFullscreen();
      } else if (playerContainer.mozRequestFullScreen) {
        playerContainer.mozRequestFullScreen();
      } else if (playerContainer.msRequestFullscreen) {
        playerContainer.msRequestFullscreen();
      } else {
        video.webkitEnterFullScreen();
        return;
      }
      screen.orientation.lock("landscape").then(
        (_) => {},
        (_) => {}
      );
      setFullScreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      } else if (document.mozCancelFullScreen) {
        document.mozCancelFullScreen();
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
      }
      screen.orientation.unlock();
      setFullScreen(false);
    }
  };

  useEffect(() => {
    window.addEventListener("fullscreenchange", handleFullScreenChange);
    return () => {
      window.removeEventListener("fullscreenchange", handleFullScreenChange);
    };
  }, []);

  const handleFullScreenChange = () => {
    if (!document.fullscreenElement) {
      screen.orientation.unlock();
      setFullScreen(false);
    }
  };

  useEffect(() => {
    window.addEventListener("keydown", handleKeyBindings);
    return () => {
      window.removeEventListener("keydown", handleKeyBindings);
    };
  }, [player, volume, isWritting, isFloating]);

  const handleKeyBindings = (event) => {
    if (!isWritting && !isFloating) {
      const isCtrlKey = event.ctrlKey;
      const isShiftKey = event.shiftKey;
      const isAltKey = event.altKey;
      if (!isCtrlKey && !isShiftKey && !isAltKey) {
        const key = event.key.toLowerCase();
        if (key === " ") {
          event.preventDefault();
          if (isPaused) {
            if (!isFirstPlayed) {
              setMainPlayButtonHide(true);
            } else {
              player.play();
            }
          } else {
            player.pause();
          }
        }
        if (key === "arrowleft") {
          event.preventDefault();
          if (!ended && new Date() - lastBackward >= 300) {
            player.seek(Math.max(time - 5, 0));
            setLastBackward(new Date());
          }
        }
        if (key == "arrowright") {
          event.preventDefault();
          if (!ended && new Date() - lastForward >= 300) {
            player.seek(Math.min(time + 5, player.duration));
            setLastForward(new Date());
          }
        }
        if (key === "arrowup") {
          event.preventDefault();
          if (isMuted) {
            setMuted(false);
          }
          player.setVolume(Math.min(volume + 1, 100));
        }
        if (key == "arrowdown") {
          event.preventDefault();
          if (isMuted) {
            setMuted(false);
          }
          player.setVolume(Math.max(volume - 1, 0));
        }
        if (key === "m") {
          event.preventDefault();
          updateMuted();
        }
        if (key === "c") {
          event.preventDefault();
        }
        if (key === "p") {
          event.preventDefault();
          updatePictureInPicture();
        }
        if (key === "f") {
          event.preventDefault();
          updateFullscreen();
        }
      }
    }
  };

  const updateMediaSession = () => {
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: title,
        artist: producer,
        artwork: [
          {
            src: poster,
            sizes: "512x512",
            type: "image/jpeg",
          },
        ],
      });
      if ("setPositionState" in navigator.mediaSession) {
        navigator.mediaSession.setPositionState({
          duration: video.duration ? video.duration : 0,
          playbackRate: video.playbackRate ? video.playbackRate : 1,
          position: video.currentTime ? video.currentTime : 0,
        });
      }
      navigator.mediaSession.setActionHandler("play", () => {
        if (!isFirstPlayed) {
          setMainPlayButtonHide(true);
        } else {
          video.play();
        }
      });
      navigator.mediaSession.setActionHandler("pause", () => {
        video.pause();
      });
      if (mode === "movie") {
        navigator.mediaSession.setActionHandler("previoustrack", null);
        navigator.mediaSession.setActionHandler("nexttrack", null);
      }
      if (mode === "serie") {
        if (previousChapter) {
          navigator.mediaSession.setActionHandler("previoustrack", () =>
            router.push(`/watch?id=${previousChapter}`)
          );
        }
        if (nextChapter) {
          navigator.mediaSession.setActionHandler("nexttrack", () =>
            router.push(`/watch?id=${nextChapter}`)
          );
        }
      }
      navigator.mediaSession.setActionHandler("seekbackward", (details) => {
        const skipTime = details.seekOffset || 5;
        video.currentTime = Math.max(video.currentTime - skipTime, 0);
        if ("setPositionState" in navigator.mediaSession) {
          navigator.mediaSession.setPositionState({
            duration: video.duration,
            playbackRate: video.playbackRate,
            position: video.currentTime,
          });
        }
      });
      navigator.mediaSession.setActionHandler("seekforward", (details) => {
        const skipTime = details.seekOffset || 5;
        video.currentTime = Math.min(
          video.currentTime + skipTime,
          video.duration
        );
        if ("setPositionState" in navigator.mediaSession) {
          navigator.mediaSession.setPositionState({
            duration: video.duration,
            playbackRate: video.playbackRate,
            position: video.currentTime,
          });
        }
      });
      navigator.mediaSession.setActionHandler("seekto", (details) => {
        const { seekTime } = details;
        if (details.fastSeek && "fastSeek" in video) {
          video.fastSeek(seekTime);
        } else {
          video.currentTime = seekTime;
        }
        if ("setPositionState" in navigator.mediaSession) {
          navigator.mediaSession.setPositionState({
            duration: video.duration,
            playbackRate: video.playbackRate,
            position: video.currentTime,
          });
        }
      });
    }
  };

  useDidUpdate(() => {
    (async () => {
      const authToken = localStorage.getItem("authToken");
      if (authToken) {
        const historyTime = time !== duration ? time : "full";
        const date = new Date();
        if (mode === "movie") {
          await logMovieHistory(uuid, historyTime, duration, date, authToken);
        }
        if (mode === "serie") {
          await logChapterHistory(
            chapterUUID,
            seasonUUID,
            uuid,
            historyTime,
            duration,
            date,
            authToken
          );
        }
      }
    })();
  }, [time]);

  return (
    <div
      className="relative w-full h-full aspect-video bg-black rounded-md select-none"
      ref={playerContainerRef}
    >
      {!isFirstPlayed ? (
        <Image
          className="rounded-md"
          src={poster}
          alt=""
          layout="fill"
          priority
        />
      ) : null}
      <video className="w-full h-full rounded-md" playsInline ref={playerRef} />
      <>
        {!isError ? (
          <div
            className={`player flex flex-col justify-end absolute inset-0 ${
              isFirstPlayed && !isShowControlBar ? "cursor-none" : ""
            }`}
            onMouseLeave={handleMouseLeave}
            onMouseMove={handleMouseMove}
            onClick={updatePlay}
          >
            <MainPlayButton
              player={player}
              video={video}
              isFirstPlayed={isFirstPlayed}
              setFirstPlayed={setFirstPlayed}
              setShowControlBar={setShowControlBar}
              mainPlayButtonHide={mainPlayButtonHide}
              setMainPlayButtonHide={setMainPlayButtonHide}
              setMuted={setMuted}
            />
            {loading && isFirstPlayed ? (
              <Loading updatePlay={updatePlay} />
            ) : null}
            <ControlBar
              source={source}
              mode={mode}
              player={player}
              resolution={hls?.currentLevel}
              quality={quality}
              setQuality={setQuality}
              speed={speed}
              setSpeed={setSpeed}
              volume={volume}
              setVolume={player?.setVolume}
              isMuted={isMuted}
              previousChapter={previousChapter}
              nextChapter={nextChapter}
              updatePlay={updatePlay}
              updateMuted={updateMuted}
              durationMode={durationMode}
              setDurationMode={setDurationMode}
              isSettingsOpen={isSettingsOpen}
              setSettingsOpen={setSettingsOpen}
              showCaptions={showCaptions}
              updatePictureInPicture={updatePictureInPicture}
              isFullscreen={isFullscreen}
              updateFullscreen={updateFullscreen}
              isShowControlBar={isShowControlBar}
              setLastMouseMove={setLastMouseMove}
              router={router}
            />
          </div>
        ) : (
          <Error />
        )}
      </>
    </div>
  );
};

export default Player;
