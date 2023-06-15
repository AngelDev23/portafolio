import { useState, useEffect, useCallback, useRef, Fragment } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateWritting, updateLogging, sendAlert } from "../store/actions";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import Head from "next/head";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import useBreakpoint from "../hooks/useBreakpoint";
import useNavigatorLanguage from "../hooks/useNavigatorLanguage";
// const Player = dynamic(() => import("../components/player/Player"), {
//   ssr: false,
//   loading: () => <PlayerLoading />,
// });
import Player from "../components/player/Player";
import Rating from "../components/complements/Rating";
import { Formik, Form, Field } from "formik";
import * as yup from "yup";
import Error404 from "./404";
import {
  checkMedia,
  getRecommendeds,
  getMovie,
  getSerie,
  getMovieComments,
  getChapterComments,
  getMovieCommentReplies,
  getChapterCommentReplies,
  logMovieView,
  logChapterView,
  sendMovieRating,
  sendSerieRating,
  sendMovieComment,
  sendChapterComment,
  sendMovieReply,
  sendChapterReply,
  sendMovieCommentLike,
  sendMovieCommentDislike,
  sendChapterCommentLike,
  sendChapterCommentDislike,
  sendMovieReplyLike,
  sendMovieReplyDislike,
  sendChapterReplyLike,
  sendChapterReplyDislike,
  deleteMovieComment,
  deleteChapterComment,
  deleteMovieAdminComment,
  deleteChapterAdminComment,
  deleteMovieReply,
  deleteChapterReply,
  deleteMovieAdminReply,
  deleteChapterAdminReply,
} from "../api/data";
import { checkAdmin } from "../api/auth";
import { formatNumber, formatDate } from "../utils/utils";
import {
  AiFillEye,
  AiFillLike,
  AiOutlineLike,
  AiFillDislike,
  AiOutlineDislike,
  AiOutlineDelete,
} from "react-icons/ai";
import { FaPlay } from "react-icons/fa";
import { BsArrowLeftShort, BsArrowRightShort } from "react-icons/bs";
import { BiCommentDots } from "react-icons/bi";
import { IoSendSharp } from "react-icons/io5";
import { MdCancelPresentation } from "react-icons/md";
import { VscTriangleDown } from "react-icons/vsc";
import { CgSpinner } from "react-icons/cg";

const PlayerLoading = () => {
  return (
    <div className="w-full h-full aspect-video bg-grey-400 rounded-md animate-pulse" />
  );
};

const RecommendedLoading = () => {
  return (
    <div className="flex flex-col txms:flex-row items-center txms:space-x-4 space-y-4 txms:space-y-0 p-6 txms:p-2 xl:rounded-sm shadow-card-4">
      <div className="w-[150px] h-[95px] bg-grey-400 rounded-md animate-pulse" />
      <div className="flex flex-col items-center txms:items-start">
        <div className="w-[100px] h-[16px] bg-grey-400 rounded-sm animate-pulse" />
        <div className="w-[80px] h-[13px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
        <div className="flex flex-col tmsm:flex-row xl:flex-col xlm:flex-row items-center txms:items-start tmsm:items-center xl:items-start xlm:items-center tmsm:space-x-3 xl:space-x-0 xlm:space-x-3 space-y-1 tmsm:space-y-0 xl:space-y-1 xlm:space-y-0 mt-1">
          <div className="w-[86px] h-[16px] bg-grey-400 rounded-sm animate-pulse" />
          <div className="w-[50px] h-[16px] bg-grey-400 rounded-sm animate-pulse" />
        </div>
      </div>
    </div>
  );
};

const SerieChapterLoading = () => {
  return (
    <div className="flex flex-col txms:flex-row items-center txms:space-x-2.5 space-y-4 txms:space-y-0 p-6 txms:p-2 txms:pr-6 bg-white">
      <div className="shrink-0 w-[150px] h-[95px] bg-grey-400 rounded-md animate-pulse" />
      <div className="flex flex-col items-center txms:items-start w-full">
        <div className="w-[100px] h-[16px] bg-grey-400 rounded-sm animate-pulse" />
        <div className="w-[50px] h-[16px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
        <div className="w-full h-[20px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
      </div>
    </div>
  );
};

const CommentLoading = () => {
  return (
    <div className="flex items-start space-x-4">
      <div className="shrink-0 w-[45px] h-[45px] bg-grey-400 rounded-full animate-pulse" />
      <div className="flex flex-col">
        <div className="w-[130px] h-[15px] bg-grey-400 rounded-sm animate-pulse" />
        <div className="w-[150px] smx:w-[200px] xm:w-[250px] tm:w-[300px] sm:w-[400px] md:w-[500px] h-[50px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
        <div className="w-[100px] h-[13px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
      </div>
    </div>
  );
};

const Recommended = ({ details, router }) => {
  const { uuid, id, title, producer, views, viewed, rating, type } = details;
  const [poster] = useState(
    type === "movie"
      ? `${process.env.MEDIA_API_URL}/uploads/movies/${uuid}/${uuid}_poster`
      : type === "serie"
      ? `${process.env.MEDIA_API_URL}/uploads/series/${uuid}/${uuid}_poster`
      : null
  );
  const language = useNavigatorLanguage();
  const formattedTitle = title[language] ? title[language] : title["default"];
  const formattedViews = formatNumber(views);

  return (
    <div
      className="flex flex-col txms:flex-row items-center txms:space-x-4 space-y-4 txms:space-y-0 p-6 txms:p-2 xl:rounded-sm shadow-card-4 hover:bg-grey-300 cursor-pointer duration-300"
      title={formattedTitle}
      onClick={() => router.push(`/watch?id=${id}`)}
    >
      <div className="relative shrink-0 w-[150px] h-[95px] bg-grey-500 rounded-md">
        <Image
          className="rounded-md"
          src={poster}
          alt=""
          layout="fill"
          priority
        />
      </div>
      <div className="flex flex-col items-center txms:items-start">
        <h3 className="text-xs xm:text-sm font-bold text-center txms:text-left line-clamp-1 break-all">
          {formattedTitle}
        </h3>
        <span className="text-xs font-semibold text-center txms:text-left text-grey-600">
          {producer}
        </span>
        <div className="flex flex-col tmsm:flex-row xl:flex-col xlm:flex-row items-center txms:items-start tmsm:items-center xl:items-start xlm:items-center tmsm:space-x-3 xl:space-x-0 xlm:space-x-3 space-y-1 tmsm:space-y-0 xl:space-y-1 xlm:space-y-0">
          <Rating rating={rating} size={14} readOnly />
          <div
            className={`flex items-center space-x-1 ${
              viewed === true
                ? "text-light-green-400-accent"
                : viewed === "seeing"
                ? "text-yellow-700"
                : ""
            }`}
          >
            <AiFillEye size={16} />
            <span className="text-xs font-semibold">
              {formattedViews} vistas
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const SerieChapter = ({ season, serie, chapterUUID, chapter, router }) => {
  const { uuid, id, title, description, views, viewed, historyTime, duration } =
    chapter;
  const [poster] = useState(
    `${process.env.MEDIA_API_URL}/uploads/series/${serie}/seasons/${season}/${uuid}/${uuid}_poster`
  );
  const [viewProgress, setViewProgress] = useState(0);
  const language = useNavigatorLanguage();
  const formattedTitle = title[language] ? title[language] : title["default"];
  const formattedDescription = description[language]
    ? description[language]
    : description["default"];
  const formattedViews = formatNumber(views);
  const isCurrentChapter = chapterUUID === uuid;

  useEffect(() => {
    setViewProgress(
      historyTime != "full" ? (historyTime / duration) * 100 : 100
    );
  }, []);

  const content = (
    <Fragment>
      <div className="relative shrink-0 w-[150px] h-[95px] bg-grey-500 rounded-md overflow-hidden">
        <Image
          className="rounded-md"
          src={poster}
          alt=""
          layout="fill"
          priority
        />
        {isCurrentChapter ? (
          <div className="flex flex-col justify-center items-center absolute inset-0 bg-black bg-opacity-40 rounded-md">
            <FaPlay className="text-white" size={30} />
          </div>
        ) : null}
        {viewProgress > 0 ? (
          <div className="absolute bottom-0 z-10 w-full h-1.5 bg-grey-300 bg-opacity-40" />
        ) : null}
        <div
          className="absolute bottom-0 z-10 h-1.5 bg-default"
          style={{ width: `${viewProgress}%` }}
        />
      </div>
      <div className="flex flex-col items-center txms:items-start">
        <h3 className="text-sm font-bold text-center txms:text-left line-clamp-1 break-all">
          {formattedTitle}
        </h3>
        <div
          className={`flex items-center space-x-1 mt-[0.10rem] ${
            viewed
              ? viewed === "full"
                ? "text-light-green-400-accent"
                : "text-yellow-700"
              : ""
          }`}
        >
          <AiFillEye size={16} />
          <span className="text-xs font-semibold">{formattedViews} vistas</span>
        </div>
        <p className="text-sm text-center txms:text-left mt-1 line-clamp-1 break-all">
          {formattedDescription}
        </p>
      </div>
    </Fragment>
  );

  return !isCurrentChapter ? (
    <div
      className="flex flex-col txms:flex-row items-center txms:space-x-2.5 space-y-4 txms:space-y-0 p-6 txms:p-2 txms:pr-6 bg-white hover:bg-grey-350 cursor-pointer duration-300"
      title={formattedTitle}
      onClick={() => router.push(`/watch?id=${id}`)}
    >
      {content}
    </div>
  ) : (
    <div className="flex flex-col txms:flex-row items-center txms:space-x-2.5 space-y-4 txms:space-y-0 p-6 txms:p-2 txms:pr-6 bg-grey-300 duration-300">
      {content}
    </div>
  );
};

const Comment = ({ mediaUUID, chapter, mode, details, setComments }) => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const isLogged = state.profile.logged;
  const avatarImageCache = state.profile.avatarImageCache;
  const [isReplying, setReplying] = useState(false);
  const [isReplyingWritting, setReplyingWritting] = useState(false);
  const [isShowReplies, setShowReplies] = useState(false);
  const { uuid, user, comment, self: selfComment, createdAt } = details;
  const { uuid: userUUID, username, roles } = user;
  const [replies, setReplies] = useState([]);
  const [likes, setLikes] = useState();
  const [dislikes, setDislikes] = useState();
  const [liked, setLiked] = useState();
  const [disliked, setDisliked] = useState();
  const [avatar, setAvatar] = useState("/");
  const formattedLikes = formatNumber(likes);
  const formattedDislikes = formatNumber(dislikes);
  const [isAdmin, setAdmin] = useState(false);
  const [date, setDate] = useState();
  const [repliesPage, setRepliesPage] = useState(1);
  const [isMoreReplies, setMoreReplies] = useState(false);
  const [isDeleting, setDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      const authToken = localStorage.getItem("authToken");
      const repliesData =
        mode === "movie"
          ? await getMovieCommentReplies(
              mediaUUID,
              uuid,
              repliesPage,
              replies.length,
              authToken
            )
          : mode === "serie"
          ? await getChapterCommentReplies(
              chapter,
              mediaUUID,
              uuid,
              repliesPage,
              replies.length,
              authToken
            )
          : null;
      const success = repliesData.success;
      if (success) {
        const newReplies = repliesData.replies;
        const isMoreReplies = repliesData.isMoreReplies;
        setReplies(
          newReplies.sort(
            (firstEl, secondEl) =>
              secondEl.likes -
              secondEl.dislikes -
              (firstEl.likes - firstEl.dislikes)
          )
        );
        setMoreReplies(isMoreReplies);
      }
      const { likes, dislikes, liked, disliked } = details;
      const avatar = `${process.env.MEDIA_API_URL}/avatars/${userUUID}${
        selfComment ? `?random=${avatarImageCache}` : ""
      }`;
      const isAdmin = await checkAdmin(authToken);
      setLikes(likes);
      setDislikes(dislikes);
      setLiked(liked);
      setDisliked(disliked);
      setAvatar(avatar);
      setAdmin(isAdmin);
      setDate(formatDate(Date.parse(createdAt)));
    })();
  }, []);

  const updateReplying = () => {
    setReplying((isReplying) => !isReplying);
  };

  const updateShowReplies = () => {
    setShowReplies((isShowReplies) => !isShowReplies);
  };

  const handleLike = async () => {
    setLikes((likes) => (!liked ? likes + 1 : likes - 1));
    setLiked((liked) => !liked);
    const authToken = localStorage.getItem("authToken");
    const error = null;
    if (mode === "movie") {
      const data = await sendMovieCommentLike(mediaUUID, uuid, authToken);
      error = data.error;
    }
    if (mode === "serie") {
      const data = await sendChapterCommentLike(
        chapter,
        mediaUUID,
        uuid,
        authToken
      );
      error = data.error;
    }
    if (error) {
      setLikes((likes) => likes.filter((like) => like !== userUUID));
    }
  };

  const handleDislike = async () => {
    setDislikes((dislikes) => (!disliked ? dislikes + 1 : dislikes - 1));
    setDisliked((disliked) => !disliked);
    const authToken = localStorage.getItem("authToken");
    const error = null;
    if (mode === "movie") {
      const data = await sendMovieCommentDislike(mediaUUID, uuid, authToken);
      error = data.error;
    }
    if (mode === "serie") {
      const data = await sendChapterCommentDislike(
        chapter,
        mediaUUID,
        uuid,
        authToken
      );
      error = data.error;
    }
    if (error) {
      setDislikes((dislikes) =>
        dislikes.filter((dislike) => dislike !== userUUID)
      );
    }
  };

  const handleReply = async (details, setSubmitting) => {
    if (!isLogged) {
      updateLogging(dispatch);
      setSubmitting(false);
      return;
    }
    const authToken = localStorage.getItem("authToken");
    const { reply } = details;
    const data =
      mode == "movie"
        ? await sendMovieReply(mediaUUID, uuid, userUUID, reply, authToken)
        : mode === "serie"
        ? await sendChapterReply(
            chapter,
            mediaUUID,
            uuid,
            userUUID,
            reply,
            authToken
          )
        : null;
    const success = data.success;
    const error = data.error;
    if (success) {
      const newReply = data.reply;
      setReplies((replies) => {
        replies.unshift(newReply);
        return replies;
      });
      updateReplying();
      if (!isShowReplies) {
        updateShowReplies();
      }
      sendAlert(dispatch, "success", "¡Has respondido correctamente!", 3);
    }
    if (error) {
      setSubmitting(false);
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  const handlePage = () => {
    (async () => {
      const authToken = localStorage.getItem("authToken");
      const data =
        mode === "movie"
          ? await getMovieCommentReplies(
              mediaUUID,
              uuid,
              repliesPage + 1,
              replies.length,
              authToken
            )
          : mode === "serie"
          ? await getChapterCommentReplies(
              chapter,
              mediaUUID,
              uuid,
              repliesPage + 1,
              replies.length,
              authToken
            )
          : null;
      const success = data.success;
      const error = data.error;
      if (success) {
        const newReplies = data.replies.filter(
          (newReply) => !replies.some((reply) => reply.uuid === newReply.uuid)
        );
        if (newReplies.length !== 0) {
          const isMoreReplies = data.isMoreReplies;
          setRepliesPage((repliesPage) => repliesPage + 1);
          setReplies((replies) =>
            replies.concat(
              newReplies.sort(
                (firstEl, secondEl) =>
                  secondEl.likes -
                  secondEl.dislikes -
                  (firstEl.likes - firstEl.dislikes)
              )
            )
          );
          setMoreReplies(isMoreReplies);
        }
      }
      if (error) {
        sendAlert(
          dispatch,
          "error",
          "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
          5
        );
      }
    })();
  };

  const handleDelete = async () => {
    setDeleting(true);
    const authToken = localStorage.getItem("authToken");
    const data =
      mode === "movie"
        ? await deleteMovieComment(mediaUUID, uuid, authToken)
        : mode === "serie"
        ? await deleteChapterComment(chapter, mediaUUID, uuid, authToken)
        : null;
    const success = data.success;
    const error = data.error;
    if (success) {
      setComments((comments) =>
        comments.filter((comment) => comment.uuid !== uuid)
      );
      setDeleting(false);
      sendAlert(dispatch, "success", "¡Comentario eliminado correctamente!", 3);
    }
    if (error) {
      setDeleting(false);
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  const handleAdminDelete = async () => {
    setDeleting(true);
    const authToken = localStorage.getItem("authToken");
    const data =
      mode === "movie"
        ? await deleteMovieAdminComment(mediaUUID, uuid, authToken)
        : mode === "serie"
        ? await deleteChapterAdminComment(chapter, mediaUUID, uuid, authToken)
        : null;
    const success = data.success;
    const error = data.error;
    if (success) {
      setComments((comments) =>
        comments.filter((comment) => comment.uuid !== uuid)
      );
      setDeleting(false);
      sendAlert(dispatch, "success", "¡Comentario eliminado correctamente!", 3);
    }
    if (error) {
      setDeleting(false);
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  return (
    <div className="flex items-start space-x-4">
      <div className="relative shrink-0 w-[45px] h-[45px] bg-grey-500 rounded-full">
        <Image
          className="rounded-full"
          src={avatar}
          alt=""
          layout="fill"
          objectFit="cover"
          priority
        />
      </div>
      <div className="flex flex-col w-full">
        <div className="flex items-center space-x-2">
          <h4 className="text-sm font-bold break-all">{username}</h4>
          {roles.includes("STAFF") || roles.includes("ADMIN") ? (
            <div className="flex items-center space-x-1">
              {roles.includes("STAFF") ? (
                <span className="text-xs font-bold uppercase px-[0.35rem] py-[0.1rem] rounded-md bg-blue-500">
                  STAFF
                </span>
              ) : null}
              {roles.includes("ADMIN") ? (
                <span className="text-xs font-bold uppercase px-[0.35rem] p-[0.1rem] rounded-md bg-red-600">
                  ADMIN
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
        <p className="break-all">{comment}</p>
        <span className="text-xs font-semibold uppercase mt-1">{date}</span>
        <div className="flex flex-col flex-grow mt-2">
          <div className="flex flex-col space-y-1 smx:flex-row smx:space-x-4 smx:space-y-0">
            <div className="flex space-x-3">
              <div className="flex items-center space-x-1">
                {liked ? (
                  <AiFillLike
                    className="hover:text-grey-800 cursor-pointer duration-300"
                    onClick={handleLike}
                    size={18}
                  />
                ) : (
                  <AiOutlineLike
                    className="hover:text-grey-800 cursor-pointer duration-300"
                    onClick={handleLike}
                    size={18}
                  />
                )}
                <span className="text-sm font-bold">{formattedLikes}</span>
              </div>
              <div className="flex items-center space-x-1">
                {disliked ? (
                  <AiFillDislike
                    className="hover:text-grey-800 cursor-pointer duration-300"
                    onClick={handleDislike}
                    size={18}
                  />
                ) : (
                  <AiOutlineDislike
                    className="hover:text-grey-800 cursor-pointer duration-300"
                    onClick={handleDislike}
                    size={18}
                  />
                )}
                <span className="text-sm font-bold">{formattedDislikes}</span>
              </div>
            </div>
            <button
              className={`flex text-sm font-semibold uppercase ${
                !isReplying ? "hover:text-grey-800" : "text-grey-800"
              } duration-300`}
              onClick={updateReplying}
            >
              Responder
            </button>
          </div>
          {selfComment ? (
            <div className="flex items-start mt-2">
              <button
                className="button space-x-1 px-2 py-1"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {!isDeleting ? (
                  <AiOutlineDelete size={18} />
                ) : (
                  <CgSpinner className="animate-spin" size={18} />
                )}
                <span className="text-xs font-bold uppercase">Eliminar</span>
              </button>
            </div>
          ) : null}
          {isAdmin && !selfComment ? (
            <div className="flex items-start mt-2">
              <button
                className="button space-x-1 px-2 py-1"
                onClick={handleAdminDelete}
                disabled={isDeleting}
              >
                {!isDeleting ? (
                  <AiOutlineDelete size={18} />
                ) : (
                  <CgSpinner className="animate-spin" size={18} />
                )}
                <span className="text-xs font-bold uppercase">Eliminar</span>
              </button>
            </div>
          ) : null}
          {isReplying ? (
            <Formik
              initialValues={{ reply: "" }}
              validationSchema={yup.object().shape({
                reply: yup
                  .string()
                  .test(
                    "no-spaces",
                    "Invalid reply",
                    (value) => value && value.replaceAll(" ", "")
                  )
                  .max(200)
                  .required(),
              })}
              onSubmit={(values, { setSubmitting }) => {
                handleReply(values, setSubmitting);
              }}
            >
              {({ values, handleChange, handleBlur, isSubmitting }) => (
                <Form className="flex flex-col mt-4">
                  <div
                    className={`flex flex-col border-b-2 border-solid border-default ${
                      !isReplyingWritting
                        ? "border-opacity-50"
                        : "border-opacity-100"
                    } duration-300`}
                  >
                    <Field
                      className="mt-1 px-[1px] pb-1 h-[28px] resize-none rounded-none outline-none bg-transparent overflow-y-hidden transition-colors duration-1000"
                      type="text"
                      as="textarea"
                      name="reply"
                      placeholder="Escribe tu respuesta"
                      maxLength={200}
                      rows={1}
                      onChange={(event) => {
                        handleChange(event);
                        const replyInput = event.target;
                        replyInput.style.height = "auto";
                        replyInput.style.height = `${replyInput.scrollHeight}px`;
                      }}
                      onFocus={() => {
                        setReplyingWritting(true);
                        updateWritting(dispatch);
                      }}
                      onBlur={(event) => {
                        handleBlur(event);
                        setReplyingWritting(false);
                        updateWritting(dispatch);
                      }}
                    />
                  </div>
                  <div className="flex items-center space-x-2 mt-2">
                    <button
                      className="button px-3 py-2"
                      type="button"
                      onClick={updateReplying}
                    >
                      <MdCancelPresentation size={16} />
                      <span className="text-xs font-bold uppercase">
                        Cancelar
                      </span>
                    </button>
                    {values.reply ? (
                      <button
                        className="button px-3 py-2"
                        type="submit"
                        disabled={isSubmitting}
                      >
                        {!isSubmitting ? (
                          <IoSendSharp size={16} />
                        ) : (
                          <CgSpinner className="animate-spin" size={16} />
                        )}
                        <span className="text-xs font-bold uppercase">
                          Enviar
                        </span>
                      </button>
                    ) : null}
                  </div>
                </Form>
              )}
            </Formik>
          ) : null}
          {replies.length !== 0 ? (
            <>
              <button
                className={`flex items-center space-x-1 mt-3 ${
                  !isShowReplies
                    ? "text-default-300 hover:text-default-400"
                    : "text-default-400"
                }`}
                onClick={updateShowReplies}
              >
                <span className="text-sm font-bold uppercase">
                  Ver respuestas
                </span>
                <VscTriangleDown
                  className={`${
                    isShowReplies ? "rotate-180" : ""
                  } duration-300`}
                  size={18}
                />
              </button>
              {isShowReplies ? (
                <>
                  <div className="flex flex-col space-y-6 mt-5">
                    {replies.map((reply, index) => (
                      <Reply
                        comment={uuid}
                        mediaUUID={mediaUUID}
                        chapter={chapter}
                        mode={mode}
                        details={reply}
                        index={index}
                        setReplies={setReplies}
                        isShowReplies={isShowReplies}
                        updateShowReplies={updateShowReplies}
                        key={reply.uuid}
                      />
                    ))}
                  </div>
                  {isMoreReplies ? (
                    <button
                      className="flex items-center space-x-1 mt-4 text-default-300 hover:text-default-400"
                      onClick={handlePage}
                    >
                      <span className="text-sm font-bold uppercase">
                        Ver mas respuestas
                      </span>
                      <VscTriangleDown size={18} />
                    </button>
                  ) : null}
                </>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};

const Reply = ({
  comment,
  mediaUUID,
  chapter,
  mode,
  details,
  index,
  setReplies,
  isShowReplies,
  updateShowReplies,
}) => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const isLogged = state.profile.logged;
  const avatarImageCache = state.profile.avatarImageCache;
  const [isReplying, setReplying] = useState(false);
  const [isReplyingWritting, setReplyingWritting] = useState(false);
  const { uuid, user, to, reply, self: selfReply, createdAt } = details;
  const { uuid: userUUID, username, roles } = user;
  const [likes, setLikes] = useState();
  const [dislikes, setDislikes] = useState();
  const [liked, setLiked] = useState();
  const [disliked, setDisliked] = useState();
  const [avatar, setAvatar] = useState("/");
  const toUsername = to.username;
  const formattedLikes = formatNumber(likes);
  const formattedDislikes = formatNumber(dislikes);
  const [isAdmin, setAdmin] = useState(false);
  const [date, setDate] = useState();
  const [isDeleting, setDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      const authToken = localStorage.getItem("authToken");
      const { likes, dislikes, liked, disliked } = details;
      const avatar = `${process.env.MEDIA_API_URL}/avatars/${userUUID}${
        selfReply ? `?random=${avatarImageCache}` : ""
      }`;
      const isAdmin = await checkAdmin(authToken);
      setLikes(likes);
      setDislikes(dislikes);
      setLiked(liked);
      setDisliked(disliked);
      setAvatar(avatar);
      setAdmin(isAdmin);
      setDate(formatDate(Date.parse(createdAt)));
    })();
  }, []);

  const updateReplying = () => {
    setReplying((isReplying) => !isReplying);
  };

  const handleLike = async () => {
    setLikes((likes) => (!liked ? likes + 1 : likes - 1));
    setLiked((liked) => !liked);
    const authToken = localStorage.getItem("authToken");
    const error = null;
    if (mode === "movie") {
      const data = await sendMovieReplyLike(
        mediaUUID,
        comment,
        uuid,
        authToken
      );
      error = data.error;
    }
    if (mode === "serie") {
      const data = await sendChapterReplyLike(
        chapter,
        mediaUUID,
        comment,
        uuid,
        authToken
      );
      error = data.error;
    }
    if (error) {
      setLikes((likes) => likes.filter((like) => like !== userUUID));
    }
  };

  const handleDislike = async () => {
    setDislikes((dislikes) => (!disliked ? dislikes + 1 : dislikes - 1));
    setDisliked((disliked) => !disliked);
    const authToken = localStorage.getItem("authToken");
    const error = null;
    if (mode === "movie") {
      const data = await sendMovieReplyDislike(
        mediaUUID,
        comment,
        uuid,
        authToken
      );
      error = data.error;
    }
    if (mode === "serie") {
      const data = await sendChapterReplyDislike(
        chapter,
        mediaUUID,
        comment,
        uuid,
        authToken
      );
      error = data.error;
    }
    if (error) {
      setDislikes((dislikes) =>
        dislikes.filter((dislike) => dislike !== userUUID)
      );
    }
  };

  const handleReply = async (details, setSubmitting) => {
    if (!isLogged) {
      updateLogging(dispatch);
      setSubmitting(false);
      return;
    }
    const authToken = localStorage.getItem("authToken");
    const { reply } = details;
    const data =
      mode === "movie"
        ? await sendMovieReply(mediaUUID, comment, userUUID, reply, authToken)
        : mode === "serie"
        ? await sendChapterReply(
            chapter,
            mediaUUID,
            comment,
            userUUID,
            reply,
            authToken
          )
        : null;
    const success = data.success;
    const error = data.error;
    if (success) {
      const newReply = data.reply;
      setReplies((replies) => {
        replies.splice(index + 1, 0, newReply);
        return replies;
      });
      updateReplying();
      if (!isShowReplies) {
        updateShowReplies();
      }
      sendAlert(dispatch, "success", "¡Has respondido correctamente!", 3);
    }
    if (error) {
      setSubmitting(false);
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    const authToken = localStorage.getItem("authToken");
    const data =
      mode === "movie"
        ? await deleteMovieReply(mediaUUID, comment, uuid, authToken)
        : mode === "serie"
        ? await deleteChapterReply(chapter, mediaUUID, comment, uuid, authToken)
        : null;
    const success = data.success;
    const error = data.error;
    if (success) {
      setReplies((replies) => replies.filter((reply) => reply.uuid !== uuid));
      setDeleting(false);
      sendAlert(dispatch, "success", "¡Respuesta eliminada correctamente!", 3);
    }
    if (error) {
      setDeleting(false);
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  const handleAdminDelete = async () => {
    setDeleting(true);
    const authToken = localStorage.getItem("authToken");
    const data =
      mode === "movie"
        ? await deleteMovieAdminReply(mediaUUID, comment, uuid, authToken)
        : mode === "serie"
        ? await deleteChapterAdminReply(
            chapter,
            mediaUUID,
            comment,
            uuid,
            authToken
          )
        : null;
    const success = data.success;
    const error = data.error;
    if (success) {
      setReplies((replies) => replies.filter((reply) => reply.uuid !== uuid));
      setDeleting(false);
      sendAlert(dispatch, "success", "¡Respuesta eliminada correctamente!", 3);
    }
    if (error) {
      setDeleting(false);
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  return (
    <div className="flex items-start space-x-4">
      <div className="relative shrink-0 w-[40px] h-[40px] bg-grey-500 rounded-full">
        <Image
          className="rounded-full"
          src={avatar}
          alt=""
          layout="fill"
          objectFit="cover"
        />
      </div>
      <div className="flex flex-col w-full">
        <div className="flex items-center space-x-2">
          <h4 className="text-sm font-bold break-all">{username}</h4>
          {roles.includes("STAFF") || roles.includes("ADMIN") ? (
            <div className="flex items-center space-x-1">
              {roles.includes("STAFF") ? (
                <span className="text-xs font-bold uppercase px-[0.35rem] py-[0.1rem] rounded-md bg-blue-500">
                  STAFF
                </span>
              ) : null}
              {roles.includes("ADMIN") ? (
                <span className="text-xs font-bold uppercase px-[0.35rem] p-[0.1rem] rounded-md bg-red-600">
                  ADMIN
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
        <p className="break-all">
          <span className="text-light-blue-300 break-all">@{toUsername}</span>{" "}
          {reply}
        </p>
        <span className="text-xs font-semibold uppercase mt-1">{date}</span>
        <div className="flex flex-col flex-grow mt-2">
          <div className="flex flex-col space-y-1 xm:flex-row xm:space-x-4 xm:flex-y-0">
            <div className="flex space-x-3">
              <div className="flex items-center space-x-1">
                {liked ? (
                  <AiFillLike
                    className="hover:text-grey-800 cursor-pointer duration-300"
                    onClick={handleLike}
                    size={18}
                  />
                ) : (
                  <AiOutlineLike
                    className="hover:text-grey-800 cursor-pointer duration-300"
                    onClick={handleLike}
                    size={18}
                  />
                )}
                <span className="text-sm font-bold">{formattedLikes}</span>
              </div>
              <div className="flex items-center space-x-1">
                {disliked ? (
                  <AiFillDislike
                    className="hover:text-grey-800 cursor-pointer duration-300"
                    onClick={handleDislike}
                    size={18}
                  />
                ) : (
                  <AiOutlineDislike
                    className="hover:text-grey-800 cursor-pointer duration-300"
                    onClick={handleDislike}
                    size={18}
                  />
                )}
                <span className="text-sm font-bold">{formattedDislikes}</span>
              </div>
            </div>
            <button
              className={`flex text-sm font-semibold uppercase ${
                !isReplying ? "hover:text-grey-800" : "text-grey-800"
              } duration-300`}
              onClick={updateReplying}
            >
              Responder
            </button>
          </div>
          {selfReply ? (
            <div className="flex items-start mt-2">
              <button
                className="button space-x-1 px-2 py-1"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {!isDeleting ? (
                  <AiOutlineDelete size={18} />
                ) : (
                  <CgSpinner className="animate-spin" size={18} />
                )}
                <span className="text-xs font-bold uppercase">Eliminar</span>
              </button>
            </div>
          ) : null}
          {isAdmin && !selfReply ? (
            <div className="flex items-start mt-2">
              <button
                className="button space-x-1 px-2 py-1"
                onClick={handleAdminDelete}
                disabled={isDeleting}
              >
                {!isDeleting ? (
                  <AiOutlineDelete size={18} />
                ) : (
                  <CgSpinner className="animate-spin" size={18} />
                )}
                <span className="text-xs font-bold uppercase">Eliminar</span>
              </button>
            </div>
          ) : null}
          {isReplying ? (
            <Formik
              initialValues={{ reply: "" }}
              validationSchema={yup.object().shape({
                reply: yup
                  .string()
                  .test(
                    "no-spaces",
                    "Invalid reply",
                    (value) => value && value.replaceAll(" ", "")
                  )
                  .max(200)
                  .required(),
              })}
              onSubmit={(values, { setSubmitting }) => {
                handleReply(values, setSubmitting);
              }}
            >
              {({ values, handleChange, handleBlur, isSubmitting }) => (
                <Form className="flex flex-col mt-4">
                  <div
                    className={`flex flex-col border-b-2 border-solid border-default ${
                      !isReplyingWritting
                        ? "border-opacity-50"
                        : "border-opacity-100"
                    } duration-300`}
                  >
                    <Field
                      className="mt-1 px-[1px] pb-1 h-[28px] resize-none rounded-none outline-none bg-transparent overflow-y-hidden transition-colors duration-1000"
                      type="text"
                      as="textarea"
                      name="reply"
                      placeholder="Escribe tu respuesta"
                      maxLength={200}
                      rows={1}
                      onChange={(event) => {
                        handleChange(event);
                        const replyInput = event.target;
                        replyInput.style.height = "auto";
                        replyInput.style.height = `${replyInput.scrollHeight}px`;
                      }}
                      onFocus={() => {
                        setReplyingWritting(true);
                        updateWritting(dispatch);
                      }}
                      onBlur={(event) => {
                        handleBlur(event);
                        setReplyingWritting(false);
                        updateWritting(dispatch);
                      }}
                    />
                  </div>
                  <div className="flex items-center space-x-2 mt-2">
                    <button
                      className="button px-3 py-2"
                      type="button"
                      onClick={updateReplying}
                    >
                      <MdCancelPresentation size={16} />
                      <span className="text-xs font-bold uppercase">
                        Cancelar
                      </span>
                    </button>
                    {values.reply ? (
                      <button
                        className="button px-3 py-2"
                        type="submit"
                        disabled={isSubmitting}
                      >
                        {!isSubmitting ? (
                          <IoSendSharp size={16} />
                        ) : (
                          <CgSpinner className="animate-spin" size={16} />
                        )}
                        <span className="text-xs font-bold uppercase">
                          Enviar
                        </span>
                      </button>
                    ) : null}
                  </div>
                </Form>
              )}
            </Formik>
          ) : null}
        </div>
      </div>
    </div>
  );
};

const Watch = () => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const isLogged = state.profile.logged;
  const isRouterReady = router.isReady;
  const { id } = router.query;
  const [uuid, setUUID] = useState();
  const [realID, setRealID] = useState();
  const [seasons, setSeasons] = useState([]);
  const [season, setSeason] = useState();
  const [chapters, setChapters] = useState([]);
  const [chapter, setChapter] = useState();
  const [isPreviousSeason, setIsPreviousSeason] = useState(false);
  const [isNextSeason, setIsNextSeason] = useState(false);
  const [previousSeason, setPreviousSeason] = useState();
  const [nextSeason, setNextSeason] = useState();
  const [mediaExists, setMediaExists] = useState(false);
  const [mediaType, setMediaType] = useState();
  const [isLoading, setLoading] = useState(true);
  const [isLoadingProps, setLoadingProps] = useState(true);
  const [isLoadingComments, setLoadingComments] = useState(false);
  const [title, setTitle] = useState();
  const [seasonTitle, setSeasonTitle] = useState();
  const [serieTitle, setSerieTitle] = useState();
  const [producer, setProducer] = useState();
  const [description, setDescription] = useState();
  const [views, setViews] = useState();
  const [rating, setRating] = useState();
  const [isRating, setIsRating] = useState(false);
  const [historyTime, setHistoryTime] = useState();
  const [comments, setComments] = useState([]);
  const [isCommenting, setCommenting] = useState(false);
  const [commentsPage, setCommentsPage] = useState(1);
  const [canHandleCommentsPage, setCanHandleCommentsPage] = useState(true);
  const commentInputRef = useRef();
  const [recommendeds, setRecommendeds] = useState([]);
  const [noMoreRecommendeds, setNoMoreRecommendeds] = useState(false);
  const [canHandleRecommendeds, setCanHandleRecommendeds] = useState(true);
  const [serieChaptersXLSize, setSerieChaptersXLSize] = useState(0);
  const [serieChaptersSize, setSerieChaptersSize] = useState(0);
  const [serieChaptersAnimationDirection, setSerieChaptersAnimationDirection] =
    useState();
  const language = useNavigatorLanguage();
  const isXLWidth = useBreakpoint(1280, false);

  const serieChaptersXLRef = useCallback((node) => {
    if (node) {
      setSerieChaptersXLSize(node.getBoundingClientRect().width);
    }
  }, []);

  const serieChaptersRef = useCallback((node) => {
    if (node) {
      setSerieChaptersSize(node.getBoundingClientRect().width);
    }
  }, []);

  useEffect(() => {
    if (isRouterReady) {
      (async () => {
        if (!mediaExists) {
          setLoading(true);
        }
        const authToken = localStorage.getItem("authToken");
        const data = await checkMedia(id);
        const success = data.success;
        const error = data.error;
        if (success) {
          const { mediaUUID, nativeMediaUUID, mediaType, nativeMediaType } =
            data;
          setUUID(mediaUUID);
          setMediaType(mediaType);
          if (mediaType === "movie") {
            setLoading(true);
            setLoadingComments(false);
            setSeasons([]);
            setSeason();
            setChapters([]);
            setChapter();
            setIsPreviousSeason(false);
            setIsNextSeason(false);
            setPreviousSeason();
            setNextSeason();
            setSeasonTitle();
            setSerieTitle();
            setIsRating(false);
            setCommenting(false);
            setCommentsPage(1);
            setCanHandleCommentsPage(true);
            setCanHandleRecommendeds(true);
            setSerieChaptersXLSize(0);
            setSerieChaptersSize(0);
            setSerieChaptersAnimationDirection();
            const uuid = mediaUUID;
            const movieData = await getMovie(uuid, authToken);
            const commentsData = await getMovieComments(uuid, 1, authToken);
            const recommendedsData = await getRecommendeds(authToken);
            const success =
              movieData.success &&
              commentsData.success &&
              recommendedsData.success;
            const error =
              movieData.error || commentsData.error || recommendedsData.error;
            if (success) {
              const {
                id,
                title,
                producer,
                description,
                views,
                rating,
                historyTime,
              } = movieData.movie;
              const { comments } = commentsData;
              const { recommendeds, noMoreRecommendeds } = recommendedsData;
              setRealID(id);
              setTitle(title[language] || title.default);
              setProducer(producer);
              setDescription(description[language] || description.default);
              setViews(formatNumber(views));
              setRating(rating);
              setHistoryTime(historyTime);
              setComments(
                comments.sort(
                  (firstEl, secondEl) =>
                    secondEl.likes -
                    secondEl.dislikes -
                    (firstEl.likes - firstEl.dislikes)
                )
              );
              setRecommendeds(
                recommendeds.filter((recommended) => recommended.uuid !== uuid)
              );
              setNoMoreRecommendeds(noMoreRecommendeds);
              setMediaExists(true);
              setLoading(false);
              await logMovieView(uuid, authToken);
            }
            if (error) {
              sendAlert(
                dispatch,
                "error",
                "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
                5
              );
            }
          }
          if (mediaType === "serie") {
            if (mediaUUID !== uuid) {
              setLoading(true);
              setLoadingComments(false);
              setSeasons([]);
              setSeason();
              setChapters([]);
              setChapter();
              setIsPreviousSeason(false);
              setIsNextSeason(false);
              setPreviousSeason();
              setNextSeason();
              setSeasonTitle();
              setSerieTitle();
              setIsRating(false);
              setCommenting(false);
              setCommentsPage(1);
              setCanHandleCommentsPage(true);
              setCanHandleRecommendeds(true);
              setSerieChaptersXLSize(0);
              setSerieChaptersSize(0);
              setSerieChaptersAnimationDirection();
              const uuid = mediaUUID;
              const serieData = await getSerie(
                uuid,
                nativeMediaType === "serie"
                  ? 1
                  : nativeMediaType === "season"
                  ? 2
                  : nativeMediaType === "chapter"
                  ? 3
                  : undefined,
                nativeMediaType === "season"
                  ? nativeMediaUUID
                  : nativeMediaType === "chapter"
                  ? nativeMediaUUID
                  : undefined,
                authToken
              );
              const success = serieData.success;
              const error = serieData.error;
              if (success) {
                const {
                  title: serieTitle,
                  producer,
                  rating,
                  seasons,
                } = serieData.serie;
                const { season, chapter } = serieData.nextChapter;
                const commentsData = await getChapterComments(
                  chapter,
                  season,
                  uuid,
                  1,
                  authToken
                );
                const recommendedsData = await getRecommendeds(authToken);
                const success =
                  commentsData.success && recommendedsData.success;
                const error = commentsData.error || recommendedsData.error;
                if (success) {
                  const currentSeason = seasons.find(
                    (findSeason) => findSeason.uuid === season
                  );
                  const currentChapter = currentSeason.chapters.find(
                    (findChapter) => findChapter.uuid === chapter
                  );
                  if (!currentSeason || !currentChapter) {
                    sendAlert(
                      dispatch,
                      "error",
                      "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
                      5
                    );
                    return;
                  }
                  const { title: seasonTitle } = currentSeason;
                  const { id, title, description, views, historyTime } =
                    currentChapter;
                  const { comments } = commentsData;
                  const { recommendeds, noMoreRecommendeds } = recommendedsData;
                  const seasonIndex = seasons.indexOf(currentSeason);
                  const isPreviousSeason = seasonIndex !== 0;
                  const isNextSeason = seasonIndex !== seasons.length - 1;
                  setRealID(id);
                  setSeasons(seasons);
                  setSeason(currentSeason);
                  setChapters(currentSeason.chapters);
                  setChapter(currentChapter.uuid);
                  setIsPreviousSeason(isPreviousSeason);
                  setIsNextSeason(isNextSeason);
                  setPreviousSeason(
                    isPreviousSeason
                      ? seasons[seasonIndex - 1].chapters[0].id
                      : undefined
                  );
                  setNextSeason(
                    isNextSeason
                      ? seasons[seasonIndex + 1].chapters[0].id
                      : undefined
                  );
                  setTitle(title[language] || title.default);
                  setSeasonTitle(seasonTitle[language] || seasonTitle.default);
                  setSerieTitle(serieTitle[language] || serieTitle.default);
                  setProducer(producer);
                  setDescription(description[language] || description.default);
                  setViews(formatNumber(views));
                  setRating(rating);
                  setHistoryTime(historyTime);
                  setComments(
                    comments.sort(
                      (firstEl, secondEl) =>
                        secondEl.likes -
                        secondEl.dislikes -
                        (firstEl.likes - firstEl.dislikes)
                    )
                  );
                  setRecommendeds(
                    recommendeds.filter(
                      (recommended) => recommended.uuid !== uuid
                    )
                  );
                  setNoMoreRecommendeds(noMoreRecommendeds);
                  setMediaExists(true);
                  setLoading(false);
                  await logChapterView(chapter, season, uuid, authToken);
                }
                if (error) {
                  sendAlert(
                    dispatch,
                    "error",
                    "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
                    5
                  );
                }
              }
              if (error) {
                sendAlert(
                  dispatch,
                  "error",
                  "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
                  5
                );
              }
            } else {
              setLoadingProps(true);
              if (nativeMediaType === "season") {
                const uuid = nativeMediaUUID;
                const currentSeason = seasons.find(
                  (season) => season.uuid === uuid
                );
                const currentChapter = currentSeason.chapters[0];
                if (!currentSeason || !currentChapter) {
                  setLoading(true);
                  sendAlert(
                    dispatch,
                    "error",
                    "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
                    5
                  );
                  return;
                }
                const { title: seasonTitle } = currentSeason;
                const { title, description, historyTime } = currentChapter;
                const seasonIndex = seasons.indexOf(currentSeason);
                const isPreviousSeason = seasonIndex !== 0;
                const isNextSeason = seasonIndex !== seasons.length - 1;
                setSeason(currentSeason);
                setChapters(currentSeason.chapters);
                setChapter(currentChapter.uuid);
                setIsPreviousSeason(isPreviousSeason);
                setIsNextSeason(isNextSeason);
                setPreviousSeason(
                  isPreviousSeason
                    ? seasons[seasonIndex - 1].chapters[0].id
                    : undefined
                );
                setNextSeason(
                  isNextSeason
                    ? seasons[seasonIndex + 1].chapters[0].id
                    : undefined
                );
                setSeasonTitle(seasonTitle[language] || seasonTitle.default);
                setTitle(title[language] || title.default);
                setDescription(description[language] || description.default);
                setHistoryTime(historyTime);
                setLoadingComments(true);
                setCommenting(false);
                setCommentsPage(1);
                setCanHandleCommentsPage(true);
                const commentsData = await getChapterComments(
                  currentChapter.uuid,
                  currentSeason.uuid,
                  mediaUUID,
                  1,
                  authToken
                );
                const success = commentsData.success;
                const error = commentsData.error;
                if (success) {
                  setComments(
                    comments.sort(
                      (firstEl, secondEl) =>
                        secondEl.likes -
                        secondEl.dislikes -
                        (firstEl.likes - firstEl.dislikes)
                    )
                  );
                  setLoadingComments(false);
                }
                if (error) {
                  sendAlert(
                    dispatch,
                    "error",
                    "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
                    5
                  );
                }
              }
              if (nativeMediaType === "chapter") {
                const uuid = nativeMediaUUID;
                const currentSeason = seasons.find((season) =>
                  season.chapters.some((chapter) => chapter.uuid === uuid)
                );
                const currentChapter = currentSeason.chapters.find(
                  (chapter) => chapter.uuid === uuid
                );
                if (!currentSeason || !currentChapter) {
                  setLoading(true);
                  sendAlert(
                    dispatch,
                    "error",
                    "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
                    5
                  );
                  return;
                }
                const { title: seasonTitle } = currentSeason;
                const { title, description, historyTime } = currentChapter;
                const seasonIndex = seasons.indexOf(currentSeason);
                const isPreviousSeason = seasonIndex !== 0;
                const isNextSeason = seasonIndex !== seasons.length - 1;
                setSeason(currentSeason);
                setChapters(currentSeason.chapters);
                setChapter(currentChapter.uuid);
                setIsPreviousSeason(isPreviousSeason);
                setIsNextSeason(isNextSeason);
                setPreviousSeason(
                  isPreviousSeason
                    ? seasons[seasonIndex - 1].chapters[0].id
                    : undefined
                );
                setNextSeason(
                  isNextSeason
                    ? seasons[seasonIndex + 1].chapters[0].id
                    : undefined
                );
                setTitle(title[language] || title.default);
                setSeasonTitle(seasonTitle[language] || seasonTitle.default);
                setDescription(description[language] || description.default);
                setHistoryTime(historyTime);
                setLoadingComments(true);
                setCommenting(false);
                setCommentsPage(1);
                setCanHandleCommentsPage(true);
                const commentsData = await getChapterComments(
                  currentChapter.uuid,
                  currentSeason.uuid,
                  mediaUUID,
                  1,
                  authToken
                );
                const success = commentsData.success;
                const error = commentsData.error;
                if (success) {
                  setComments(
                    comments.sort(
                      (firstEl, secondEl) =>
                        secondEl.likes -
                        secondEl.dislikes -
                        (firstEl.likes - firstEl.dislikes)
                    )
                  );
                  setLoadingComments(false);
                }
                if (error) {
                  sendAlert(
                    dispatch,
                    "error",
                    "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
                    5
                  );
                }
              }
              setLoadingProps(false);
            }
          }
        }
        if (error) {
          setMediaExists(false);
          setLoading(false);
        }
      })();
    }
  }, [id]);

  const handleRating = async (rate) => {
    if (!isLogged) {
      updateLogging(dispatch);
      return;
    }
    setIsRating(true);
    const authToken = localStorage.getItem("authToken");
    const data =
      mediaType === "movie"
        ? await sendMovieRating(uuid, rate, authToken)
        : mediaType === "serie"
        ? await sendSerieRating(uuid, rate, authToken)
        : null;
    const success = data.success;
    const error = data.error;
    if (success) {
      const rating = data.rating;
      setRating(rating);
      setIsRating(false);
      sendAlert(
        dispatch,
        "success",
        "¡Has dado tu calificacion correctamente!",
        3
      );
    }
    if (error) {
      setIsRating(false);
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  const handleComment = async (details, resetForm, setSubmitting) => {
    if (!isLogged) {
      updateLogging(dispatch);
      setSubmitting(false);
      return;
    }
    const authToken = localStorage.getItem("authToken");
    const { comment } = details;
    const data =
      mediaType === "movie"
        ? await sendMovieComment(uuid, comment, authToken)
        : mediaType === "serie"
        ? await sendChapterComment(chapter, uuid, comment, authToken)
        : null;
    const success = data.success;
    const error = data.error;
    if (success) {
      const newComment = data.comment;
      setComments((comments) => {
        comments.unshift(newComment);
        return comments;
      });
      resetForm();
      setSubmitting(false);
      sendAlert(dispatch, "success", "¡Has comentado correctamente!", 3);
    }
    if (error) {
      setSubmitting(false);
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", handleRecommendeds);
    window.addEventListener("scroll", handleCommentsPage);
    return () => {
      window.removeEventListener("scroll", handleRecommendeds);
      window.removeEventListener("scroll", handleCommentsPage);
    };
  }, [
    isLoading,
    isXLWidth,
    canHandleRecommendeds,
    commentsPage,
    canHandleCommentsPage,
  ]);

  const handleRecommendeds = (byButton) => {
    if (
      !isLoading &&
      canHandleRecommendeds &&
      !noMoreRecommendeds &&
      (isXLWidth || byButton === true)
    ) {
      const scroll =
        ((document.documentElement.scrollTop || document.body.scrollTop) /
          ((document.documentElement.scrollHeight ||
            document.body.scrollHeight) -
            document.documentElement.clientHeight)) *
        100;
      if (scroll >= 85 || byButton === true) {
        (async () => {
          setCanHandleRecommendeds(false);
          const authToken = localStorage.getItem("authToken");
          const data = await getRecommendeds(authToken, recommendeds.length);
          const success = data.success;
          const error = data.error;
          if (success) {
            const newRecommendeds = data.recommendeds;
            const noMoreRecommendeds = data.noMoreRecommendeds;
            setRecommendeds((recommendeds) =>
              recommendeds.concat(
                newRecommendeds.filter(
                  (newRecommended) =>
                    newRecommended.uuid !== uuid &&
                    !recommendeds.some(
                      (recommended) => recommended.uuid === newRecommended.uuid
                    )
                )
              )
            );
            setNoMoreRecommendeds(noMoreRecommendeds);
          }
          if (error && byButton) {
            sendAlert(
              dispatch,
              "error",
              "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
              5
            );
          }
          setCanHandleRecommendeds(true);
        })();
      }
    }
  };

  const handleCommentsPage = () => {
    if (!isLoading && canHandleCommentsPage) {
      const scroll =
        ((document.documentElement.scrollTop || document.body.scrollTop) /
          ((document.documentElement.scrollHeight ||
            document.body.scrollHeight) -
            document.documentElement.clientHeight)) *
        100;
      if (scroll >= 85 && commentsPage !== 0) {
        (async () => {
          setCanHandleCommentsPage(false);
          const authToken = localStorage.getItem("authToken");
          const data =
            mediaType === "movie"
              ? await getMovieComments(uuid, commentsPage + 1, authToken)
              : mediaType === "serie"
              ? await getChapterComments(
                  chapter,
                  uuid,
                  commentsPage + 1,
                  authToken
                )
              : null;
          const success = data.success;
          if (success) {
            const newComments = data.comments.filter(
              (newComment) =>
                !comments.some((comment) => comment.uuid === newComment.uuid)
            );
            if (newComments.length !== 0) {
              setCommentsPage((commentsPage) => commentsPage + 1);
              setComments((comments) =>
                comments.concat(
                  newComments.sort(
                    (firstEl, secondEl) =>
                      secondEl.likes -
                      secondEl.dislikes -
                      (firstEl.likes - firstEl.dislikes)
                  )
                )
              );
            } else {
              setCommentsPage(0);
            }
          }
          setCanHandleCommentsPage(true);
        })();
      }
    }
  };

  useEffect(() => {
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [isXLWidth]);

  const handleResize = () => {
    if (isXLWidth) {
      const serieChaptersXLElement = document.getElementById("serieChaptersXL");
      if (serieChaptersXLElement) {
        setSerieChaptersXLSize(
          serieChaptersXLElement.getBoundingClientRect().width
        );
      }
    } else {
      const serieChaptersElement = document.getElementById("serieChapters");
      if (serieChaptersElement) {
        setSerieChaptersSize(
          serieChaptersElement.getBoundingClientRect().width
        );
      }
    }
  };

  if (isRouterReady && !isLoading && !mediaExists) {
    return <Error404 />;
  }

  return (
    <>
      {!isLoading ? (
        <Head>
          <title>
            {mediaType === "movie"
              ? title
              : mediaType === "serie"
              ? `${serieTitle}: ${title} (${seasonTitle})`
              : undefined}{" "}
            | Sidenoon
          </title>
          <meta name="description" content={description} />
          <meta
            property="og:title"
            content={
              mediaType === "movie"
                ? title
                : mediaType === "serie"
                ? `${serieTitle}: ${title} (${seasonTitle})`
                : undefined
            }
          />
          <meta property="og:type" content="video.movie" />
          <meta
            property="og:url"
            content={`https://sidenoon.com/watch?id=${realID}`}
          />
          <meta
            property="og:image"
            content={
              mediaType === "movie"
                ? `${process.env.MEDIA_API_URL}/uploads/movies/${uuid}/${uuid}_poster`
                : mediaType === "serie"
                ? `${process.env.MEDIA_API_URL}/uploads/series/${uuid}/seasons/${season.uuid}/${chapter}/${chapter}_poster`
                : undefined
            }
          />
          <link
            rel="canonical"
            href={`https://sidenoon.com/watch?id=${realID}`}
            key="canonical"
          />
        </Head>
      ) : null}
      <div className="flex flex-col xl:flex-row pt-4 xms:pt-6 sm:pt-8 pb-8 select-none">
        <div className="flex flex-col xl:w-[65%] mx-4 xms:mx-6 sm:mx-8 xl:mr-0">
          <div className="flex">
            {!isLoading ? (
              <Player
                uuid={uuid}
                seasonUUID={season?.uuid}
                chapterUUID={chapter}
                seasons={seasons}
                chapters={chapters}
                title={
                  mediaType === "movie"
                    ? title
                    : mediaType === "serie"
                    ? `${serieTitle}: ${title} (${seasonTitle})`
                    : undefined
                }
                producer={producer}
                historyTime={historyTime}
                mode={mediaType}
                isLoadingProps={isLoadingProps}
              />
            ) : (
              <PlayerLoading />
            )}
          </div>
          <div className="flex flex-col mt-6">
            <div className="flex xl:justify-between items-center">
              {!isLoading ? (
                <h3 className="text-xl font-bold">
                  {mediaType === "movie"
                    ? title
                    : mediaType === "serie"
                    ? `${serieTitle}: ${title} (${seasonTitle})`
                    : undefined}
                </h3>
              ) : (
                <div className="w-[350px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
              )}
              <div className="hidden xl:flex items-center space-x-4">
                {!isLoading ? (
                  <div className="flex items-center space-x-1">
                    <AiFillEye size={20} />
                    <span className="text-sm font-semibold">
                      {views} vistas
                    </span>
                  </div>
                ) : (
                  <div className="w-[90px] h-[25px] bg-grey-400 rounded-sm animate-pulse" />
                )}
                {!isLoading ? (
                  <Rating
                    rating={rating}
                    size={20}
                    handleRating={handleRating}
                    readOnly={isRating}
                  />
                ) : (
                  <div className="w-[116px] h-[25px] bg-grey-400 rounded-sm animate-pulse" />
                )}
              </div>
            </div>
            {!isLoading ? (
              <span className="text-sm font-bold text-grey-600">
                {producer}
              </span>
            ) : (
              <div className="w-[100px] h-[20px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
            )}
            <div className="xl:hidden flex flex-col space-y-1 xm:flex-row xm:justify-between xm:space-y-0 mt-2">
              {!isLoading ? (
                <Rating
                  rating={rating}
                  size={20}
                  handleRating={handleRating}
                  readOnly={isRating}
                />
              ) : (
                <div className="w-[116px] h-[25px] bg-grey-400 rounded-sm animate-pulse" />
              )}
              {!isLoading ? (
                <div className="flex items-center space-x-1">
                  <AiFillEye size={20} />
                  <span className="text-sm font-semibold">{views} vistas</span>
                </div>
              ) : (
                <div className="w-[90px] h-[25px] bg-grey-400 rounded-sm animate-pulse" />
              )}
            </div>
            {!isLoading ? (
              <p className="mt-2 break-all">{description}</p>
            ) : (
              <div className="h-[70px] mt-2 bg-grey-400 rounded-sm animate-pulse" />
            )}
          </div>
          {mediaType === "serie" ? (
            <div
              id="serieChapters"
              className="xl:hidden flex flex-col mt-6 bg-background rounded-sm shadow-card-5 overflow-hidden"
              ref={serieChaptersRef}
            >
              <div className="flex relative z-10 justify-between items-center p-2 shadow-md">
                <button
                  className="absoluite z-10"
                  onClick={() => {
                    setSerieChaptersAnimationDirection("left");
                    router.push(`/watch?id=${previousSeason}`);
                  }}
                  disabled={isLoading || !isPreviousSeason}
                >
                  <BsArrowLeftShort
                    className={`${!isPreviousSeason ? "opacity-40" : ""}`}
                    size={28}
                  />
                </button>
                <AnimatePresence initial={false}>
                  <motion.div
                    className="flex flex-col items-center w-full"
                    initial={{
                      x:
                        serieChaptersAnimationDirection === "left"
                          ? -serieChaptersSize
                          : serieChaptersAnimationDirection === "right"
                          ? serieChaptersSize
                          : null,
                      position: "absolute",
                    }}
                    animate={{ x: 0, position: "static" }}
                    exit={{
                      x:
                        serieChaptersAnimationDirection === "left"
                          ? serieChaptersSize
                          : serieChaptersAnimationDirection === "right"
                          ? -serieChaptersSize
                          : null,
                      position: "absolute",
                    }}
                    key={season?.uuid}
                  >
                    {!isLoading ? (
                      <span className="font-bold line-clamp-1 break-all">
                        {seasonTitle}
                      </span>
                    ) : (
                      <div className="w-[106px] h-[24px] bg-grey-400 rounded-sm animate-pulse" />
                    )}
                    {!isLoading ? (
                      <span className="text-sm line-clamp-1 break-all">
                        {chapters.length} capitulo
                        {chapters.length !== 1 ? "s" : ""}
                      </span>
                    ) : (
                      <div className="w-[77px] h-[20px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
                    )}
                  </motion.div>
                </AnimatePresence>
                <button
                  className="absoluite z-10"
                  onClick={() => {
                    setSerieChaptersAnimationDirection("right");
                    router.push(`/watch?id=${nextSeason}`);
                  }}
                  disabled={isLoading || !isNextSeason}
                >
                  <BsArrowRightShort
                    className={`${!isNextSeason ? "opacity-40" : ""}`}
                    size={28}
                  />
                </button>
              </div>
              <div className="flex relative">
                <AnimatePresence initial={false}>
                  <motion.div
                    className="flex flex-col divide-y divide-black/30 w-full h-[448px] overflow-y-auto"
                    initial={{
                      x:
                        serieChaptersAnimationDirection === "left"
                          ? -serieChaptersSize
                          : serieChaptersAnimationDirection === "right"
                          ? serieChaptersSize
                          : null,
                      position: "absolute",
                    }}
                    animate={{ x: 0, position: "static" }}
                    exit={{
                      x:
                        serieChaptersAnimationDirection === "left"
                          ? serieChaptersSize
                          : serieChaptersAnimationDirection === "right"
                          ? -serieChaptersSize
                          : null,
                      position: "absolute",
                    }}
                    key={season?.uuid}
                  >
                    {!isLoading ? (
                      chapters.map((chapterDetails) => (
                        <SerieChapter
                          season={season.uuid}
                          serie={uuid}
                          chapterUUID={chapter}
                          chapter={chapterDetails}
                          router={router}
                          key={chapterDetails.uuid}
                        />
                      ))
                    ) : (
                      <>
                        <SerieChapterLoading />
                        <SerieChapterLoading />
                        <SerieChapterLoading />
                        <SerieChapterLoading />
                        <SerieChapterLoading />
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          ) : null}
          {isLoading || recommendeds.length !== 0 ? (
            <div className="xl:hidden flex flex-col space-y-3 mt-6">
              {!isLoading ? (
                <>
                  {recommendeds.map((recommended) => (
                    <Recommended
                      details={recommended}
                      router={router}
                      key={recommended.uuid}
                    />
                  ))}
                  {!noMoreRecommendeds ? (
                    <div className="flex justify-center">
                      <button
                        className="flex items-center space-x-1 mt-4 text-default-300 hover:text-default-400"
                        onClick={() => handleRecommendeds(true)}
                        disabled={noMoreRecommendeds}
                      >
                        <span className="text-sm font-bold uppercase">
                          Ver mas recomendados
                        </span>
                        <VscTriangleDown size={18} />
                      </button>
                    </div>
                  ) : null}
                </>
              ) : (
                <>
                  <RecommendedLoading />
                  <RecommendedLoading />
                  <RecommendedLoading />
                  <RecommendedLoading />
                  <RecommendedLoading />
                </>
              )}
            </div>
          ) : null}
          <div className="flex flex-col mt-10 xl:mt-12">
            <div className="flex items-center space-x-2">
              {!isLoading && !isLoadingComments ? (
                <>
                  <BiCommentDots size={26} />
                  <h3 className="text-xl font-bold uppercase">Comentarios</h3>
                </>
              ) : (
                <div className="w-[165px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
              )}
            </div>
            {!isLoading && !isLoadingComments ? (
              <Formik
                initialValues={{ comment: "" }}
                validationSchema={yup.object().shape({
                  comment: yup
                    .string()
                    .test(
                      "no-spaces",
                      "Invalid comment",
                      (value) => value && value.replaceAll(" ", "")
                    )
                    .max(200)
                    .required(),
                })}
                onSubmit={(values, { resetForm, setSubmitting }) => {
                  handleComment(values, resetForm, setSubmitting);
                }}
              >
                {({ values, handleChange, handleBlur, isSubmitting }) => (
                  <Form className="flex flex-col mt-4">
                    <div
                      className={`flex flex-col border-b-2 border-solid border-default ${
                        !isCommenting
                          ? "border-opacity-50"
                          : "border-opacity-80"
                      } duration-300`}
                    >
                      <Field
                        className="mt-1 px-[1px] pb-1 h-[28px] resize-none rounded-none outline-none bg-transparent overflow-y-hidden transition-colors duration-1000"
                        type="text"
                        as="textarea"
                        name="comment"
                        placeholder="Escribe tu comentario"
                        maxLength={200}
                        rows={1}
                        onChange={(event) => {
                          handleChange(event);
                          commentInputRef.current.style.height = "auto";
                          commentInputRef.current.style.height = `${commentInputRef.current.scrollHeight}px`;
                        }}
                        onFocus={() => {
                          setCommenting(true);
                          updateWritting(dispatch);
                        }}
                        onBlur={(event) => {
                          handleBlur(event);
                          setCommenting(false);
                          updateWritting(dispatch);
                        }}
                        innerRef={commentInputRef}
                      />
                    </div>
                    {values.comment ? (
                      <div className="flex mt-2">
                        <button
                          className="button px-3 py-2"
                          type="submit"
                          disabled={isSubmitting}
                        >
                          {!isSubmitting ? (
                            <IoSendSharp size={16} />
                          ) : (
                            <CgSpinner className="animate-spin" size={16} />
                          )}
                          <span className="text-sm font-bold uppercase">
                            Enviar
                          </span>
                        </button>
                      </div>
                    ) : null}
                  </Form>
                )}
              </Formik>
            ) : null}
            {isLoading || isLoadingComments || comments.length !== 0 ? (
              <div className="flex flex-col space-y-7 mt-8">
                {!isLoading && !isLoadingComments ? (
                  comments.map((comment) => (
                    <Comment
                      mediaUUID={uuid}
                      chapter={chapter}
                      mode={mediaType}
                      details={comment}
                      setComments={setComments}
                      key={comment.uuid}
                    />
                  ))
                ) : (
                  <>
                    <CommentLoading />
                    <CommentLoading />
                    <CommentLoading />
                    <CommentLoading />
                    <CommentLoading />
                  </>
                )}
              </div>
            ) : null}
          </div>
        </div>
        <div className="flex flex-col space-y-6 xl:w-[35%] ml-4 mr-8">
          {mediaType === "serie" ? (
            <div
              id="serieChaptersXL"
              className="hidden xl:flex flex-col bg-background rounded-sm shadow-card-5 overflow-hidden"
              ref={serieChaptersXLRef}
            >
              <div className="flex relative z-10 justify-between items-center p-2 shadow-md">
                <button
                  className="absoluite z-10"
                  onClick={() => {
                    setSerieChaptersAnimationDirection("left");
                    router.push(`/watch?id=${previousSeason}`);
                  }}
                  disabled={isLoading || !isPreviousSeason}
                >
                  <BsArrowLeftShort
                    className={`${!isPreviousSeason ? "opacity-40" : ""}`}
                    size={28}
                  />
                </button>
                <AnimatePresence initial={false}>
                  <motion.div
                    className="flex flex-col items-center w-full"
                    initial={{
                      x:
                        serieChaptersAnimationDirection === "left"
                          ? -serieChaptersXLSize
                          : serieChaptersAnimationDirection === "right"
                          ? serieChaptersXLSize
                          : null,
                      position: "absolute",
                    }}
                    animate={{ x: 0, position: "static" }}
                    exit={{
                      x:
                        serieChaptersAnimationDirection === "left"
                          ? serieChaptersXLSize
                          : serieChaptersAnimationDirection === "right"
                          ? -serieChaptersXLSize
                          : null,
                      position: "absolute",
                    }}
                    key={season?.uuid}
                  >
                    {!isLoading ? (
                      <span className="font-bold line-clamp-1 break-all">
                        {seasonTitle}
                      </span>
                    ) : (
                      <div className="w-[106px] h-[24px] bg-grey-400 rounded-sm animate-pulse" />
                    )}
                    {!isLoading ? (
                      <span className="text-sm line-clamp-1 break-all">
                        {chapters.length} capitulo
                        {chapters.length !== 1 ? "s" : ""}
                      </span>
                    ) : (
                      <div className="w-[77px] h-[20px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
                    )}
                  </motion.div>
                </AnimatePresence>
                <button
                  className="absoluite z-10"
                  onClick={() => {
                    setSerieChaptersAnimationDirection("right");
                    router.push(`/watch?id=${nextSeason}`);
                  }}
                  disabled={isLoading || !isNextSeason}
                >
                  <BsArrowRightShort
                    className={`${!isNextSeason ? "opacity-40" : ""}`}
                    size={28}
                  />
                </button>
              </div>
              <div className="flex relative">
                <AnimatePresence initial={false}>
                  <motion.div
                    className="flex flex-col divide-y divide-black/30 w-full h-[448px] overflow-y-auto"
                    initial={{
                      x:
                        serieChaptersAnimationDirection === "left"
                          ? -serieChaptersXLSize
                          : serieChaptersAnimationDirection === "right"
                          ? serieChaptersXLSize
                          : null,
                      position: "absolute",
                    }}
                    animate={{ x: 0, position: "static" }}
                    exit={{
                      x:
                        serieChaptersAnimationDirection === "left"
                          ? serieChaptersXLSize
                          : serieChaptersAnimationDirection === "right"
                          ? -serieChaptersXLSize
                          : null,
                      position: "absolute",
                    }}
                    key={season?.uuid}
                  >
                    {!isLoading ? (
                      chapters.map((chapterDetails) => (
                        <SerieChapter
                          season={season.uuid}
                          serie={uuid}
                          chapterUUID={chapter}
                          chapter={chapterDetails}
                          router={router}
                          key={chapterDetails.uuid}
                        />
                      ))
                    ) : (
                      <>
                        <SerieChapterLoading />
                        <SerieChapterLoading />
                        <SerieChapterLoading />
                        <SerieChapterLoading />
                        <SerieChapterLoading />
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          ) : null}
          {isLoading || recommendeds.length !== 0 ? (
            <div className="hidden xl:flex flex-col space-y-3">
              {!isLoading ? (
                recommendeds.map((recommended) => (
                  <Recommended
                    details={recommended}
                    router={router}
                    key={recommended.uuid}
                  />
                ))
              ) : (
                <>
                  <RecommendedLoading />
                  <RecommendedLoading />
                  <RecommendedLoading />
                  <RecommendedLoading />
                  <RecommendedLoading />
                  <RecommendedLoading />
                  <RecommendedLoading />
                  <RecommendedLoading />
                  <RecommendedLoading />
                  <RecommendedLoading />
                  <RecommendedLoading />
                  <RecommendedLoading />
                </>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
};

export default Watch;
