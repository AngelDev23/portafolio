import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { sendAlert } from "../../../../../../../../../store/actions";
import { useRouter } from "next/router";
import useNavigatorLanguage from "../../../../../../../../../hooks/useNavigatorLanguage";
import { io } from "socket.io-client";
import { Formik, Form, Field, FieldArray, getIn } from "formik";
import * as yup from "yup";
import Error404 from "../../../../../../../../../pages/404";
import { checkAccess } from "../../../../../../../../../api/auth";
import {
  checkSerie,
  checkSeason,
  checkChapter,
  getChapter,
  editChapter,
} from "../../../../../../../../../api/uploads";
import { editChapterFile } from "../../../../../../../../../api/upload";
import { sleep } from "../../../../../../../../../utils/utils";
import { FiEdit } from "react-icons/fi";
import {
  AiFillPicture,
  AiOutlineFileText,
  AiOutlinePicture,
  AiOutlineSave,
  AiOutlineDelete,
} from "react-icons/ai";
import { MdMovie } from "react-icons/md";
import { IoIosPaper } from "react-icons/io";
import { BiAddToQueue } from "react-icons/bi";
import { BsFillFileTextFill } from "react-icons/bs";
import { ImListNumbered } from "react-icons/im";
import { CgSpinner } from "react-icons/cg";

const Edit = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isRouterReady = router.isReady;
  const path = router.pathname;
  const { chapterUUID: uuid, seasonUUID, uuid: serieUUID } = router.query;
  const [isAuthing, setAuthing] = useState(true);
  const [isAuthorized, setAuthorized] = useState(false);
  const [serieExists, setSerieExists] = useState(false);
  const [seasonExists, setSeasonExists] = useState(false);
  const [chapterExists, setChapterExists] = useState(false);
  const [isLoading, setLoading] = useState(true);
  const titleFormRef = useRef();
  const descriptionFormRef = useRef();
  const orderFormRef = useRef();
  const [title, setTitle] = useState([]);
  const [formattedTitle, setFormattedTitle] = useState();
  const [description, setDescription] = useState([]);
  const [order, setOrder] = useState([]);
  const [chaptersCount, setChaptersCount] = useState(1);
  const [posterFile, setPosterFile] = useState();
  const [posterFileName, setPosterFileName] = useState();
  const posterInputRef = useRef();
  const [chapterFile, setChapterFile] = useState();
  const [chapterFileName, setChapterFileName] = useState();
  const chapterInputRef = useRef();
  const [saveStatus, setSaveStatus] = useState();
  const [saveStatusProgress, setSaveStatusProgress] = useState(0);
  const [socket, setSocket] = useState();
  const language = useNavigatorLanguage();

  useEffect(() => {
    if (isRouterReady) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const canAccess = await checkAccess(path, authToken);
        setAuthorized(canAccess);
        const serieExists = await checkSerie(serieUUID, authToken);
        setSerieExists(serieExists);
        const seasonExists = await checkSeason(
          seasonUUID,
          serieUUID,
          authToken
        );
        setSeasonExists(seasonExists);
        const chapterExists = await checkChapter(
          uuid,
          seasonUUID,
          serieUUID,
          authToken
        );
        setChapterExists(chapterExists);
        setAuthing(false);
      })();
    }
  }, [isRouterReady]);

  useEffect(() => {
    if (
      isRouterReady &&
      isAuthorized &&
      serieExists &&
      seasonExists &&
      chapterExists
    ) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const data = await getChapter(uuid, seasonUUID, serieUUID, authToken);
        const success = data.success;
        const error = data.error;
        if (success) {
          const chapter = data.chapter;
          const { title, description, order, chaptersCount } = chapter;
          setTitle(
            Object.keys(title).map((language) => ({
              language: language,
              value: title[language],
            }))
          );
          setFormattedTitle(
            title[language] ? title[language] : title["default"]
          );
          setDescription(
            Object.keys(description).map((language) => ({
              language: language,
              value: description[language],
            }))
          );
          setOrder(order);
          setChaptersCount(chaptersCount);
          setLoading(false);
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
    }
  }, [isRouterReady, isAuthorized, serieExists, seasonExists, chapterExists]);

  useEffect(() => {
    router.prefetch("/admin/uploads");
    router.prefetch("/admin/uploads/edit/serie/[uuid]");
    router.prefetch("/admin/uploads/edit/serie/[uuid]/season/[seasonUUID]");
  }, []);

  useEffect(() => {
    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, [socket]);

  const handleEditPoster = async (setSubmitting) => {
    const details = new FormData();
    details.append("uuid", uuid);
    details.append("seasonUUID", seasonUUID);
    details.append("serieUUID", serieUUID);
    details.append("poster", posterFile, posterFileName);
    const authToken = localStorage.getItem("authToken");
    const data = await editChapter(details, authToken);
    const success = data.success;
    const error = data.error;
    if (success) {
      setSubmitting(false);
      sendAlert(
        dispatch,
        "success",
        "¡El poster ha sido editado correctamente!",
        3
      );
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "Serie not found") {
        router.push("/admin/uploads");
        sendAlert(dispatch, "error", "¡Esta serie ya no existe!", 5);
        return;
      }
      if (errorMessage === "Season not found") {
        router.push(`/admin/uploads/edit/serie/${serieUUID}`);
        sendAlert(dispatch, "error", "¡Esta temporada ya no existe!", 5);
        return;
      }
      if (errorMessage === "Chapter not found") {
        router.push(
          `/admin/uploads/edit/serie/${serieUUID}/season/${seasonUUID}`
        );
        sendAlert(dispatch, "error", "¡Este capitulo ya no existe!", 5);
        return;
      }
      setSubmitting(false);
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  const handleEditChapter = async (setSubmitting) => {
    const details = new FormData();
    details.append("uuid", uuid);
    details.append("seasonUUID", seasonUUID);
    details.append("serieUUID", serieUUID);
    details.append("chapter", chapterFile, chapterFileName);
    setSaveStatus("Subiendo");
    const authToken = localStorage.getItem("authToken");
    const data = await editChapterFile(
      details,
      handleEditChapterUploadProgress,
      authToken
    );
    const success = data.success;
    const error = data.error;
    if (success) {
      const { token } = data;
      setSaveStatus("Procesando");
      setSaveStatusProgress(0);
      const socket = io(process.env.SOCKET_URL, {
        path: "/socket/",
        reconnection: false,
      });
      socket.emit(`verification-${token}`);
      socket.on("progress", (progress) => {
        setSaveStatusProgress(progress);
      });
      socket.on("end", () => {
        socket.disconnect();
        setSaveStatus();
        setSaveStatusProgress(0);
        setSubmitting(false);
        sendAlert(
          dispatch,
          "success",
          "¡El capitulo ha sido editado correctamente!",
          3
        );
      });
      socket.on("connect_error", () => {
        setSaveStatus();
        setSaveStatusProgress(0);
        setSubmitting(false);
        sendAlert(
          dispatch,
          "error",
          "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
          5
        );
      });
      socket.on("error", () => {
        socket.disconnect();
        setSaveStatus();
        setSaveStatusProgress(0);
        setSubmitting(false);
        sendAlert(
          dispatch,
          "error",
          "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
          5
        );
      });
      socket.on("disconnect", (reason) => {
        if (reason !== "io client disconnect") {
          setSaveStatus();
          setSaveStatusProgress(0);
          setSubmitting(false);
          sendAlert(
            dispatch,
            "error",
            "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
            5
          );
        }
      });
      setSocket(socket);
    }
    if (error) {
      const errorMessage = data.message;
      setSaveStatus();
      setSaveStatusProgress(0);
      if (errorMessage === "Serie not found") {
        router.push("/admin/uploads");
        sendAlert(dispatch, "error", "¡Esta serie ya no existe!", 5);
        return;
      }
      if (errorMessage === "Season not found") {
        router.push(`/admin/uploads/edit/serie/${serieUUID}`);
        sendAlert(dispatch, "error", "¡Esta temporada ya no existe!", 5);
        return;
      }
      if (errorMessage === "Chapter not found") {
        router.push(
          `/admin/uploads/edit/serie/${serieUUID}/season/${seasonUUID}`
        );
        sendAlert(dispatch, "error", "¡Este capitulo ya no existe!", 5);
        return;
      }
      setSubmitting(false);
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  const handleEditChapterUploadProgress = (event) => {
    const loaded = event.loaded;
    const total = event.total;
    const progress = (loaded / total) * 100;
    setSaveStatusProgress(progress);
  };

  const handleEditTitle = async (details, status, setStatus, setSubmitting) => {
    const { title } = details;
    const formattedTitle = title.reduce((previous, current) => {
      previous[current.language] = current.value;
      return previous;
    }, {});
    const authToken = localStorage.getItem("authToken");
    const data = await editChapter(
      {
        uuid: uuid,
        seasonUUID: seasonUUID,
        serieUUID: serieUUID,
        title: formattedTitle,
      },
      authToken
    );
    const success = data.success;
    const error = data.error;
    if (success) {
      setStatus({});
      setSubmitting(false);
      sendAlert(
        dispatch,
        "success",
        "¡El titulo ha sido editado correctamente!",
        3
      );
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "Repeated information") {
        setStatus({
          ...status,
          title: "Repeated information",
        });
        setSubmitting(false);
        sendAlert(
          dispatch,
          "error",
          "¡El titulo predeterminado ya esta siendo usado!",
          5
        );
        return;
      }
      if (errorMessage === "Serie not found") {
        router.push("/admin/uploads");
        sendAlert(dispatch, "error", "¡Esta serie ya no existe!", 5);
        return;
      }
      if (errorMessage === "Season not found") {
        router.push(`/admin/uploads/edit/serie/${serieUUID}`);
        sendAlert(dispatch, "error", "¡Esta temporada ya no existe!", 5);
        return;
      }
      if (errorMessage === "Chapter not found") {
        router.push(
          `/admin/uploads/edit/serie/${serieUUID}/season/${seasonUUID}`
        );
        sendAlert(dispatch, "error", "¡Este capitulo ya no existe!", 5);
        return;
      }
      setSubmitting(false);
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  const handleEditDescription = async (details, setSubmitting) => {
    const { description } = details;
    const formattedDescription = description.reduce((previous, current) => {
      previous[current.language] = current.value;
      return previous;
    }, {});
    const authToken = localStorage.getItem("authToken");
    const data = await editChapter(
      {
        uuid: uuid,
        seasonUUID: seasonUUID,
        serieUUID: serieUUID,
        description: formattedDescription,
      },
      authToken
    );
    const success = data.success;
    const error = data.error;
    if (success) {
      setSubmitting(false);
      sendAlert(
        dispatch,
        "success",
        "¡La descripcion ha sido editada correctamente!",
        3
      );
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "Serie not found") {
        router.push("/admin/uploads");
        sendAlert(dispatch, "error", "¡Esta serie ya no existe!", 5);
        return;
      }
      if (errorMessage === "Season not found") {
        router.push(`/admin/uploads/edit/serie/${serieUUID}`);
        sendAlert(dispatch, "error", "¡Esta temporada ya no existe!", 5);
        return;
      }
      if (errorMessage === "Chapter not found") {
        router.push(`/admin/uploads/edit/serie/${uuid}/season/${seasonUUID}`);
        sendAlert(dispatch, "error", "¡Este capitulo ya no existe!", 5);
        return;
      }
      setSubmitting(false);
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  const handleEditOrder = async (details, setSubmitting) => {
    const authToken = localStorage.getItem("authToken");
    const data = await editChapter(
      { uuid: uuid, seasonUUID: seasonUUID, serieUUID: serieUUID, ...details },
      authToken
    );
    const success = data.success;
    const error = data.error;
    if (success) {
      setSubmitting(false);
      sendAlert(
        dispatch,
        "success",
        "¡El order ha sido editado correctamente!",
        3
      );
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "Serie not found") {
        router.push("/admin/uploads");
        sendAlert(dispatch, "error", "¡Esta serie ya no existe!", 5);
        return;
      }
      if (errorMessage === "Season not found") {
        router.push(`/admin/uploads/edit/serie/${serieUUID}`);
        sendAlert(dispatch, "error", "¡Esta temporada ya no existe!", 5);
        return;
      }
      if (errorMessage === "Chapter not found") {
        router.push(`/admin/uploads/edit/serie/${uuid}/season/${seasonUUID}`);
        sendAlert(dispatch, "error", "¡Este capitulo ya no existe!", 5);
        return;
      }
      setSubmitting(false);
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  const handleTitleErrorAlerts = async (field) => {
    await sleep(1);
    const touch = getIn(titleFormRef.current.touched, field);
    const error = getIn(titleFormRef.current.errors, field);
    if (touch && error) {
      sendAlert(dispatch, "error", error, 3);
    }
  };

  const handleDescriptionErrorAlerts = async (field) => {
    await sleep(1);
    const touch = getIn(descriptionFormRef.current.touched, field);
    const error = getIn(descriptionFormRef.current.errors, field);
    if (touch && error) {
      sendAlert(dispatch, "error", error, 3);
    }
  };

  const handleOrderErrorAlerts = async (field) => {
    await sleep(1);
    const touch = getIn(orderFormRef.current.touched, field);
    const error = getIn(orderFormRef.current.errors, field);
    if (touch && error) {
      sendAlert(dispatch, "error", error, 3);
    }
  };

  if (isAuthing) {
    return null;
  }

  if (!isAuthorized || !chapterExists) {
    return <Error404 />;
  }

  return (
    <div className="flex flex-col space-y-10 m-4 xms:m-6 md:m-10 select-none">
      <div className="flex justify-center items-center space-x-2">
        {!isLoading ? (
          <>
            <FiEdit size={34} />
            <h1 className="text-2xl font-bold uppercase line-clamp-1 break-all">
              Editando a{" "}
              <span className="normal-case">&apos;{formattedTitle}&apos;</span>
            </h1>
          </>
        ) : (
          <div className="w-[220px] smx:w-[225px] h-[34px] bg-grey-400 rounded-sm animate-pulse" />
        )}
      </div>
      <div className="flex flex-col space-y-8">
        <div
          className={`flex flex-col items-center ${
            !isLoading ? "space-y-4" : "space-y-2"
          } p-4 rounded-md shadow-card-2`}
        >
          <Formik
            initialValues={{ poster: "" }}
            validationSchema={yup.object().shape({
              poster: yup.mixed().required("¡Debes seleccionar el poster!"),
            })}
            onSubmit={(_, { setSubmitting }) => {
              handleEditPoster(setSubmitting);
            }}
          >
            {({ handleChange, touched, errors, isSubmitting }) => (
              <>
                <div
                  className={`flex items-center space-x-2 ${
                    touched.poster && errors.poster ? "text-red-600" : ""
                  } duration-300`}
                >
                  {!isLoading ? (
                    <>
                      <AiFillPicture size={24} />
                      <h3 className="text-lg font-bold">Poster</h3>
                    </>
                  ) : (
                    <div className="w-[86px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
                  )}
                </div>
                <Form
                  className={`flex flex-col ${
                    !isLoading ? "space-y-4" : "space-y-2"
                  }`}
                >
                  <div className="flex flex-col items-center space-y-1">
                    {!isLoading ? (
                      <button
                        className="button"
                        type="button"
                        onClick={() => posterInputRef.current.click()}
                      >
                        <AiOutlinePicture size={20} />
                        <span className="text-sm font-bold uppercase">
                          Selecciona el archivo
                        </span>
                        <input
                          className="hidden"
                          type="file"
                          name="poster"
                          onChange={(event) => {
                            handleChange(event);
                            const posterFile = posterInputRef.current.files[0];
                            if (posterFile) {
                              const posterType = posterFile.type;
                              if (
                                posterType !== "image/jpeg" &&
                                posterType !== "image/jpg" &&
                                posterType !== "image/png"
                              ) {
                                posterInputRef.current.value =
                                  posterInputRef.current.defaultValue;
                                sendAlert(
                                  dispatch,
                                  "error",
                                  "¡Este tipo de archivo no esta permitido!",
                                  3
                                );
                                return;
                              }
                              const posterSize =
                                posterInputRef.size / 1024 / 1024;
                              if (posterSize > 50) {
                                posterInputRef.current.value =
                                  posterInputRef.current.defaultValue;
                                sendAlert(
                                  dispatch,
                                  "error",
                                  "¡Este archivo es demasiado grande!",
                                  3
                                );
                                return;
                              }
                            }
                            setPosterFile(posterFile);
                            setPosterFileName(posterFile?.name);
                          }}
                          ref={posterInputRef}
                        />
                      </button>
                    ) : (
                      <div className="w-[185px] smx:w-[224px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
                    )}
                    {!isLoading ? (
                      <span className="text-sm font-bold text-center line-clamp-1 break-all">
                        {posterFileName
                          ? posterFileName
                          : "Ningun archivo seleccionado"}
                      </span>
                    ) : (
                      <div className="w-[140px] smx:w-[180px] h-[20px] bg-grey-400 rounded-sm animate-pulse" />
                    )}
                  </div>
                  <div className="flex flex-col items-center">
                    {!isLoading ? (
                      <button
                        className="button"
                        type="submit"
                        disabled={isSubmitting}
                      >
                        {!isSubmitting ? (
                          <AiOutlineSave size={20} />
                        ) : (
                          <CgSpinner className="animate-spin" size={20} />
                        )}
                        <span className="text-sm font-bold uppercase">
                          Guardar
                        </span>
                      </button>
                    ) : (
                      <div className="w-[125px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
                    )}
                  </div>
                </Form>
              </>
            )}
          </Formik>
        </div>
        <div
          className={`flex flex-col items-center ${
            !isLoading ? "space-y-4" : "space-y-2"
          } p-4 rounded-md shadow-card-2`}
        >
          <Formik
            initialValues={{ chapter: "" }}
            validationSchema={yup.object().shape({
              chapter: yup.mixed().required("¡Debes seleccionar el capitulo!"),
            })}
            onSubmit={(_, { setSubmitting }) => {
              handleEditChapter(setSubmitting);
            }}
          >
            {({ handleChange, touched, errors, isSubmitting }) => (
              <>
                <div
                  className={`flex items-center space-x-2 ${
                    touched.chapter && errors.chapter ? "text-red-600" : ""
                  } duration-300`}
                >
                  {!isLoading ? (
                    <>
                      <MdMovie size={24} />
                      <h3 className="text-lg font-bold">Capitulo</h3>
                    </>
                  ) : (
                    <div className="w-[101px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
                  )}
                </div>
                <Form
                  className={`flex flex-col ${
                    !isLoading ? "space-y-4" : "space-y-2"
                  }`}
                >
                  <div className="flex flex-col items-center space-y-1">
                    {!isLoading ? (
                      <button
                        className="button"
                        type="button"
                        onClick={() => chapterInputRef.current.click()}
                      >
                        <AiOutlineFileText size={20} />
                        <span className="text-sm font-bold uppercase">
                          Selecciona el archivo
                        </span>
                        <input
                          className="hidden"
                          type="file"
                          name="chapter"
                          onChange={(event) => {
                            handleChange(event);
                            const chapterFile =
                              chapterInputRef.current.files[0];
                            if (chapterFile) {
                              const chapterType = chapterFile.type;
                              if (
                                chapterType !== "video/mp4" &&
                                chapterType !== "video/mov" &&
                                chapterType !== "video/wmv" &&
                                chapterType !== "video/avi" &&
                                chapterType !== "video/mkv" &&
                                chapterType !== "video/flv" &&
                                chapterType !== "video/webm"
                              ) {
                                chapterInputRef.current.value =
                                  chapterInputRef.current.defaultValue;
                                sendAlert(
                                  dispatch,
                                  "error",
                                  "¡Este tipo de archivo no esta permitido!",
                                  3
                                );
                                return;
                              }
                              const chapterSize = chapterInputRef.size / 1e12;
                              if (chapterSize >= 1) {
                                chapterInputRef.current.value =
                                  chapterInputRef.current.defaultValue;
                                sendAlert(
                                  dispatch,
                                  "error",
                                  "¡Este archivo es demasiado grande!",
                                  3
                                );
                                return;
                              }
                            }
                            setChapterFile(chapterFile);
                            setChapterFileName(chapterFile?.name);
                          }}
                          ref={chapterInputRef}
                        />
                      </button>
                    ) : (
                      <div className="w-[185px] smx:w-[224px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
                    )}
                    {!isLoading ? (
                      <span className="text-sm font-bold text-center line-clamp-1 break-all">
                        {chapterFileName
                          ? chapterFileName
                          : "Ningun archivo seleccionado"}
                      </span>
                    ) : (
                      <div className="w-[140px] smx:w-[180px] h-[20px] bg-grey-400 rounded-sm animate-pulse" />
                    )}
                  </div>
                  {saveStatus ? (
                    <div className="flex flex-col items-center space-y-2">
                      <div className="relative w-44 smx:w-52 xm:w-60 msx:w-64 tm:w-72 h-2 bg-default-100 rounded-md">
                        <div
                          className="absolute h-full bg-default rounded-md animate-pulse"
                          style={{ width: `${saveStatusProgress}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold uppercase">
                        {saveStatus}... {Math.round(saveStatusProgress)}%
                      </span>
                    </div>
                  ) : null}
                  <div className="flex flex-col items-center">
                    {!isLoading ? (
                      <button
                        className="button"
                        type="submit"
                        disabled={isSubmitting}
                      >
                        {!isSubmitting ? (
                          <AiOutlineSave size={20} />
                        ) : (
                          <CgSpinner className="animate-spin" size={20} />
                        )}
                        <span className="text-sm font-bold uppercase">
                          Guardar
                        </span>
                      </button>
                    ) : (
                      <div className="w-[125px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
                    )}
                  </div>
                </Form>
              </>
            )}
          </Formik>
        </div>
        <div
          className={`flex flex-col items-center ${
            !isLoading ? "space-y-4" : "space-y-2"
          } p-4 rounded-md shadow-card-2`}
        >
          <Formik
            initialValues={{ title: title }}
            validationSchema={yup.object().shape({
              title: yup
                .array()
                .of(
                  yup.object().shape({
                    language: yup
                      .string()
                      .typeError("¡El languaje del titulo es invalido!")
                      .test(
                        "no-spaces",
                        "¡El languaje del titulo es invalido!",
                        (value) => value && value.replaceAll(" ", "")
                      )
                      .required("¡Debes introducir el lenguaje del titulo!"),
                    value: yup
                      .string()
                      .typeError("¡El titulo es invalido!")
                      .test(
                        "no-spaces",
                        "¡El titulo es invalido!",
                        (value) => value && value.replaceAll(" ", "")
                      )
                      .required("¡Debes introducir el titulo!"),
                  })
                )
                .required("¡Debes introducir algun titulo!"),
            })}
            onSubmit={(values, { status, setStatus, setSubmitting }) => {
              handleEditTitle(values, status, setStatus, setSubmitting);
            }}
            enableReinitialize
            innerRef={titleFormRef}
          >
            {({ values, handleBlur, touched, errors, isSubmitting }) => (
              <>
                <div
                  className={`flex items-center space-x-2 ${
                    touched.title && errors.title ? "text-red-600" : ""
                  } duration-300`}
                >
                  {!isLoading ? (
                    <>
                      <IoIosPaper size={24} />
                      <h3 className="text-lg font-bold">Titulo</h3>
                    </>
                  ) : (
                    <div className="w-[80px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
                  )}
                </div>
                <Form
                  className={`flex flex-col items-center ${
                    !isLoading ? "space-y-6" : "space-y-2"
                  } w-full`}
                >
                  <FieldArray
                    name="title"
                    render={(arrayHelpers) => (
                      <>
                        <div className="flex flex-col space-y-6 tm:space-y-2 w-full">
                          {!isLoading ? (
                            values.title.map((title, index) => (
                              <div
                                className="flex flex-col tm:flex-row justify-center items-center tm:items-stretch space-y-2 tm:space-x-2 tm:space-y-0"
                                key={index}
                              >
                                <div className="flex justify-center items-center shrink-0 w-[85px] p-2 bg-default-300 rounded-md shadow-card-3">
                                  {title.language === "default" ? (
                                    <span className="text-sm font-bold">
                                      Principal
                                    </span>
                                  ) : (
                                    <Field
                                      className="w-full bg-transparent rounded-none text-sm text-center font-bold outline-none"
                                      type="text"
                                      name={`title.${index}.language`}
                                      onBlur={(event) => {
                                        handleBlur(event);
                                        handleTitleErrorAlerts(
                                          `title.${index}.language`
                                        );
                                      }}
                                    />
                                  )}
                                </div>
                                <Field
                                  className="w-full shrink-0 max-w-[230px] px-2 py-1 bg-grey-200 rounded-md shadow-card-3 outline-none"
                                  type="text"
                                  name={`title.${index}.value`}
                                  onBlur={(event) => {
                                    handleBlur(event);
                                    handleTitleErrorAlerts(
                                      `title.${index}.value`
                                    );
                                  }}
                                />
                                {values.title.length > 1 ? (
                                  <button
                                    className={`${
                                      title.language === "default"
                                        ? "hidden tm:flex tm:invisible"
                                        : ""
                                    } button p-2`}
                                    type="button"
                                    onClick={() => arrayHelpers.remove(index)}
                                  >
                                    <AiOutlineDelete size={20} />
                                  </button>
                                ) : null}
                              </div>
                            ))
                          ) : (
                            <div className="flex flex-col tm:flex-row justify-center items-center tm:items-stretch space-y-2 tm:space-x-2 tm:space-y-0">
                              <div className="w-[85px] h-[32px] bg-grey-400 rounded-md animate-pulse" />
                              <div className="w-[180px] smx:w-[230px] h-[32px] bg-grey-400 rounded-md animate-pulse" />
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col ms:flex-row items-center space-y-2 ms:space-x-2 ms:space-y-0">
                          {!isLoading ? (
                            <button
                              className="button"
                              type="button"
                              onClick={() =>
                                arrayHelpers.push({ language: "", value: "" })
                              }
                            >
                              <BiAddToQueue size={20} />
                              <span className="text-sm font-bold uppercase">
                                Agregar
                              </span>
                            </button>
                          ) : (
                            <div className="w-[123px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
                          )}
                          {!isLoading ? (
                            <button
                              className="button"
                              type="submit"
                              disabled={isSubmitting}
                            >
                              {!isSubmitting ? (
                                <AiOutlineSave size={20} />
                              ) : (
                                <CgSpinner className="animate-spin" size={20} />
                              )}
                              <span className="text-sm font-bold uppercase">
                                Guardar
                              </span>
                            </button>
                          ) : (
                            <div className="w-[125px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
                          )}
                        </div>
                      </>
                    )}
                  />
                </Form>
              </>
            )}
          </Formik>
        </div>
        <div
          className={`flex flex-col items-center ${
            !isLoading ? "space-y-4" : "space-y-2"
          } p-4 rounded-md shadow-card-2`}
        >
          <Formik
            initialValues={{ description: description }}
            validationSchema={yup.object().shape({
              description: yup
                .array()
                .of(
                  yup.object().shape({
                    language: yup
                      .string()
                      .typeError("¡El languaje de la descripcion es invalido!")
                      .test(
                        "no-spaces",
                        "¡El languaje de la descripcion es invalido!",
                        (value) => value && value.replaceAll(" ", "")
                      )
                      .required(
                        "¡Debes introducir el lenguaje de la descripcion!"
                      ),
                    value: yup
                      .string()
                      .typeError("¡La descripcion es invalido!")
                      .test(
                        "no-spaces",
                        "¡La descripcion es invalido!",
                        (value) => value && value.replaceAll(" ", "")
                      )
                      .required("¡Debes introducir la descripcion!"),
                  })
                )
                .required("¡Debes introducir alguna descripcion!"),
            })}
            onSubmit={(values, { setSubmitting }) => {
              handleEditDescription(values, setSubmitting);
            }}
            enableReinitialize
            innerRef={descriptionFormRef}
          >
            {({
              values,
              handleChange,
              handleBlur,
              touched,
              errors,
              isSubmitting,
            }) => (
              <>
                <div
                  className={`flex items-center space-x-2 ${
                    touched.description && errors.description
                      ? "text-red-600"
                      : ""
                  } duration-300`}
                >
                  {!isLoading ? (
                    <>
                      <BsFillFileTextFill size={24} />
                      <h3 className="text-lg font-bold">Descripcion</h3>
                    </>
                  ) : (
                    <div className="w-[128px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
                  )}
                </div>
                <Form
                  className={`flex flex-col items-center ${
                    !isLoading ? "space-y-6" : "space-y-2"
                  }`}
                >
                  <FieldArray
                    name="description"
                    render={(arrayHelpers) => (
                      <>
                        <div className="flex flex-col space-y-6 tm:space-y-2">
                          {!isLoading ? (
                            values.description.map((description, index) => (
                              <div
                                className="flex flex-col tm:flex-row items-center tm:items-stretch space-y-2 tm:space-x-2 tm:space-y-0"
                                key={index}
                              >
                                <div className="flex justify-center items-center w-[85px] p-2 bg-default-300 rounded-md shadow-card-3">
                                  {description.language === "default" ? (
                                    <span className="text-sm font-bold">
                                      Principal
                                    </span>
                                  ) : (
                                    <Field
                                      className="w-full bg-transparent rounded-none text-sm text-center font-bold outline-none"
                                      type="text"
                                      name={`description.${index}.language`}
                                      onBlur={(event) => {
                                        handleBlur(event);
                                        handleDescriptionErrorAlerts(
                                          `description.${index}.language`
                                        );
                                      }}
                                    />
                                  )}
                                </div>
                                <Field
                                  className="w-full max-w-[197px] px-2 py-1 bg-grey-200 rounded-md shadow-card-3 resize-none outline-none"
                                  type="text"
                                  as="textarea"
                                  name={`description.${index}.value`}
                                  rows={3}
                                  onChange={(event) => {
                                    handleChange(event);
                                    const descriptionInput = event.target;
                                    descriptionInput.style.height = "auto";
                                    descriptionInput.style.height = `${descriptionInput.scrollHeight}px`;
                                  }}
                                  onBlur={(event) => {
                                    handleBlur(event);
                                    handleDescriptionErrorAlerts(
                                      `description.${index}.value`
                                    );
                                  }}
                                />
                                {description.language !== "default" ? (
                                  <button
                                    className="button p-2"
                                    type="button"
                                    onClick={() => arrayHelpers.remove(index)}
                                  >
                                    <AiOutlineDelete size={20} />
                                  </button>
                                ) : null}
                              </div>
                            ))
                          ) : (
                            <div className="flex flex-col tm:flex-row items-center tm:items-stretch space-y-2 tm:space-x-2 tm:space-y-0">
                              <div className="w-[85px] h-[80px] bg-grey-400 rounded-md animate-pulse" />
                              <div className="w-[177px] smx:w-[197px] h-[80px] bg-grey-400 rounded-md animate-pulse" />
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col ms:flex-row items-center space-y-2 ms:space-x-2 ms:space-y-0">
                          {!isLoading ? (
                            <button
                              className="button"
                              type="button"
                              onClick={() =>
                                arrayHelpers.push({ language: "", value: "" })
                              }
                            >
                              <BiAddToQueue size={20} />
                              <span className="text-sm font-bold uppercase">
                                Agregar
                              </span>
                            </button>
                          ) : (
                            <div className="w-[123px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
                          )}
                          {!isLoading ? (
                            <button
                              className="button"
                              type="submit"
                              disabled={isSubmitting}
                            >
                              {!isSubmitting ? (
                                <AiOutlineSave size={20} />
                              ) : (
                                <CgSpinner className="animate-spin" size={20} />
                              )}
                              <span className="text-sm font-bold uppercase">
                                Guardar
                              </span>
                            </button>
                          ) : (
                            <div className="w-[125px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
                          )}
                        </div>
                      </>
                    )}
                  />
                </Form>
              </>
            )}
          </Formik>
        </div>
        <div
          className={`flex flex-col items-center ${
            !isLoading ? "space-y-4" : "space-y-2"
          } p-4 rounded-md shadow-card-2`}
        >
          <Formik
            initialValues={{ order: order }}
            validationSchema={yup.object().shape({
              order: yup
                .number()
                .min(1, "¡El orden es invalido!")
                .max(chaptersCount, "¡El orden es invalido!")
                .typeError("¡El orden es invalido!")
                .required("¡Debes introducir el orden!"),
            })}
            onSubmit={(values, { setSubmitting }) => {
              handleEditOrder(values, setSubmitting);
            }}
            enableReinitialize
            innerRef={orderFormRef}
          >
            {({ handleBlur, touched, errors, isSubmitting }) => (
              <>
                <div
                  className={`flex items-center space-x-2 ${
                    touched.order && errors.order ? "text-red-600" : ""
                  } duration-300`}
                >
                  {!isLoading ? (
                    <>
                      <ImListNumbered size={24} />
                      <h3 className="text-lg font-bold">Orden</h3>
                    </>
                  ) : (
                    <div className="w-[84px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
                  )}
                </div>
                <Form
                  className={`flex flex-col items-center ${
                    !isLoading ? "space-y-6" : "space-y-2"
                  }`}
                >
                  <div className="flex flex-col items-center">
                    {!isLoading ? (
                      <Field
                        className="w-full max-w-[230px] px-2 py-1 bg-grey-200 rounded-md shadow-card-3 outline-none"
                        type="number"
                        name="order"
                        min={1}
                        max={chaptersCount}
                        onKeyPress={(event) => event.preventDefault()}
                        onBlur={(event) => {
                          handleBlur(event);
                          handleOrderErrorAlerts("order");
                        }}
                      />
                    ) : (
                      <div className="w-[89px] h-[32px] bg-grey-400 rounded-md animate-pulse" />
                    )}
                  </div>
                  <div className="flex flex-col items-center">
                    {!isLoading ? (
                      <button
                        className="button"
                        type="submit"
                        disabled={isSubmitting}
                      >
                        {!isSubmitting ? (
                          <AiOutlineSave size={20} />
                        ) : (
                          <CgSpinner className="animate-spin" size={20} />
                        )}
                        <span className="text-sm font-bold uppercase">
                          Guardar
                        </span>
                      </button>
                    ) : (
                      <div className="w-[125px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
                    )}
                  </div>
                </Form>
              </>
            )}
          </Formik>
        </div>
      </div>
    </div>
  );
};

export default Edit;
