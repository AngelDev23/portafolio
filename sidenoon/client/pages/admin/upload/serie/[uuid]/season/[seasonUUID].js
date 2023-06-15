import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { sendAlert } from "../../../../../../store/actions";
import { useRouter } from "next/router";
import { io } from "socket.io-client";
import { Formik, Form, Field, FieldArray, getIn } from "formik";
import * as yup from "yup";
import Error404 from "../../../../../../pages/404";
import { checkAccess } from "../../../../../../api/auth";
import { uploadChapter } from "../../../../../../api/upload";
import {
  checkSerie,
  checkSeason,
  getChaptersCount,
} from "../../../../../../api/uploads";
import { sleep } from "../../../../../../utils/utils";
import { FiUploadCloud } from "react-icons/fi";
import {
  AiFillPicture,
  AiOutlinePicture,
  AiOutlineFileText,
  AiFillSave,
  AiOutlineSave,
  AiOutlineDelete,
} from "react-icons/ai";
import { MdMovie } from "react-icons/md";
import { IoIosPaper } from "react-icons/io";
import { BiAddToQueue } from "react-icons/bi";
import { BsFillFileTextFill } from "react-icons/bs";
import { ImListNumbered } from "react-icons/im";
import { CgSpinner } from "react-icons/cg";

const Upload = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isRouterReady = router.isReady;
  const path = router.pathname;
  const [isAuthing, setAuthing] = useState(true);
  const [isAuthorized, setAuthorized] = useState(false);
  const [serieExists, setSerieExists] = useState(false);
  const [seasonExists, setSeasonExists] = useState(false);
  const { seasonUUID: uuid, uuid: serieUUID } = router.query;
  const [isLoading, setLoading] = useState(true);
  const formRef = useRef();
  const [posterFile, setPosterFile] = useState();
  const [posterFileName, setPosterFileName] = useState();
  const posterInputRef = useRef();
  const [chapterFile, setChapterFile] = useState();
  const [chapterFileName, setChapterFileName] = useState();
  const chapterInputRef = useRef();
  const [saveStatus, setSaveStatus] = useState();
  const [saveStatusProgress, setSaveStatusProgress] = useState(0);
  const [chaptersCount, setChaptersCount] = useState(1);
  const [socket, setSocket] = useState();

  useEffect(() => {
    if (isRouterReady) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const canAccess = await checkAccess(path, authToken);
        setAuthorized(canAccess);
        const serieExists = await checkSerie(serieUUID, authToken);
        setSerieExists(serieExists);
        const seasonExists = await checkSeason(uuid, serieUUID, authToken);
        setSeasonExists(seasonExists);
        setAuthing(false);
      })();
    }
  }, [isRouterReady]);

  useEffect(() => {
    if (isRouterReady && isAuthorized && serieExists && seasonExists) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const data = await getChaptersCount(uuid, serieUUID, authToken);
        const success = data.success;
        const error = data.error;
        if (success) {
          const chaptersCount = data.chaptersCount;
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
  }, [isRouterReady, isAuthorized, serieExists, seasonExists]);

  useEffect(() => {
    router.prefetch("/admin/uploads/edit/serie/[uuid]/season/[seasonUUID]");
    router.prefetch("/admin/uploads");
    router.prefetch("/admin/uploads/edit/serie/[uuid]");
  }, []);

  const handleUploadChapter = async (values, setSubmitting) => {
    const title = values.title;
    const formattedTitle = title.reduce((previous, current) => {
      previous[current.language] = current.value;
      return previous;
    }, {});
    const description = values.description;
    const formattedDescription = description.reduce((previous, current) => {
      previous[current.language] = current.value;
      return previous;
    }, {});
    const order = values.order;
    const details = new FormData();
    details.append("seasonUUID", uuid);
    details.append("serieUUID", serieUUID);
    details.append("poster", posterFile, posterFileName);
    details.append("chapter", chapterFile, chapterFileName);
    details.append("title", JSON.stringify(formattedTitle));
    details.append("description", JSON.stringify(formattedDescription));
    details.append("order", order);
    setSaveStatus("Subiendo");
    const authToken = localStorage.getItem("authToken");
    const data = await uploadChapter(details, handleUploadProgress, authToken);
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
        router.push(`/admin/uploads/edit/serie/${serieUUID}/season/${uuid}`);
        sendAlert(
          dispatch,
          "success",
          "¡El capitulo ha sido subido correctamente!",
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
        sendAlert(dispatch, "error", "¡Este serie ya no existe!", 5);
        return;
      }
      if (errorMessage === "Season not found") {
        router.push(`/admin/uploads/edit/serie/${serieUUID}`);
        sendAlert(dispatch, "error", "¡Esta temporada ya no existe!", 5);
        return;
      }
      setSubmitting(false);
      if (errorMessage === "Repeated information") {
        sendAlert(
          dispatch,
          "error",
          "¡El titulo predeterminado ya esta siendo usado!",
          5
        );
        return;
      }
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  const handleUploadProgress = (event) => {
    const loaded = event.loaded;
    const total = event.total;
    const progress = (loaded / total) * 100;
    setSaveStatusProgress(progress);
  };

  const handleErrorAlerts = async (field) => {
    await sleep(1);
    const touch = getIn(formRef.current.touched, field);
    const error = getIn(formRef.current.errors, field);
    if (touch && error) {
      sendAlert(dispatch, "error", error, 3);
    }
  };

  useEffect(() => {
    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, [socket]);

  if (isAuthing) {
    return null;
  }

  if (!isAuthorized || !serieExists || !seasonExists) {
    return <Error404 />;
  }

  return (
    <div className="flex flex-col space-y-10 m-4 xms:m-6 md:m-10 select-none">
      <div className="flex justify-center items-center space-x-2">
        {!isLoading ? (
          <>
            <FiUploadCloud size={34} />
            <h1 className="text-2xl font-bold uppercase">Subir</h1>
          </>
        ) : (
          <div className="w-[101px] h-[34px] bg-grey-400 rounded-sm animate-pulse" />
        )}
      </div>
      <Formik
        initialValues={{
          poster: "",
          chapter: "",
          title: [{ language: "default", value: "" }],
          description: [{ language: "default", value: "" }],
          order: chaptersCount + 1,
        }}
        validationSchema={yup.object().shape({
          poster: yup.mixed().required("¡Debes seleccionar el poster!"),
          chapter: yup.mixed().required("¡Debes seleccionar el capitulo!"),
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
                  .required("¡Debes introducir el lenguaje de la descripcion!"),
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
          order: yup
            .number()
            .min(1, "¡El orden es invalido!")
            .max(chaptersCount + 1, "¡El orden es invalido!")
            .typeError("¡El orden es invalido!")
            .required("¡Debes introducir el orden!"),
        })}
        onSubmit={(values, { setSubmitting }) => {
          handleUploadChapter(values, setSubmitting);
        }}
        innerRef={formRef}
        enableReinitialize
      >
        {({
          values,
          handleChange,
          handleBlur,
          touched,
          errors,
          isSubmitting,
        }) => (
          <Form className="flex flex-col space-y-8">
            <div className="flex flex-col items-center space-y-2 p-4 rounded-md shadow-card-2">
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
                          const posterSize = posterInputRef.size / 1024 / 1024;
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
            </div>
            <div className="flex flex-col items-center space-y-2 p-4 rounded-md shadow-card-2">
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
                        const chapterFile = chapterInputRef.current.files[0];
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
            </div>
            <div
              className={`flex flex-col items-center ${
                !isLoading ? "space-y-4" : "space-y-2"
              } p-4 rounded-md shadow-card-2`}
            >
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
              <div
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
                                      handleErrorAlerts(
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
                                  handleErrorAlerts(`title.${index}.value`);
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
                      <div className="flex flex-col items-center">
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
                      </div>
                    </>
                  )}
                />
              </div>
            </div>
            <div
              className={`flex flex-col items-center ${
                !isLoading ? "space-y-4" : "space-y-2"
              } p-4 rounded-md shadow-card-2`}
            >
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
              <div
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
                                      handleErrorAlerts(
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
                                  handleErrorAlerts(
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
                      <div className="flex flex-col items-center">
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
                      </div>
                    </>
                  )}
                />
              </div>
            </div>
            <div
              className={`flex flex-col items-center ${
                !isLoading ? "space-y-4" : "space-y-2"
              } p-4 rounded-md shadow-card-2`}
            >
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
              <div className="flex flex-col items-center">
                {!isLoading ? (
                  <Field
                    className="w-full max-w-[230px] px-2 py-1 bg-grey-200 rounded-md shadow-card-3 outline-none"
                    type="number"
                    name="order"
                    min={1}
                    max={chaptersCount + 1}
                    onKeyPress={(event) => event.preventDefault()}
                    onBlur={(event) => {
                      handleBlur(event);
                      handleErrorAlerts("order");
                    }}
                  />
                ) : (
                  <div className="w-[89px] h-[32px] bg-grey-400 rounded-md animate-pulse" />
                )}
              </div>
            </div>
            <div className="flex flex-col items-center space-y-1 p-4 rounded-md shadow-card-2">
              <div className="flex items-center space-x-2">
                {!isLoading ? (
                  <>
                    <AiFillSave size={24} />
                    <h3 className="text-lg font-bold">Guardar</h3>
                  </>
                ) : (
                  <div className="w-[98px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
                )}
              </div>
              <div
                className={`flex flex-col items-center ${
                  !isLoading ? "space-y-4" : "space-y-2"
                }`}
              >
                {!isLoading ? (
                  <p className="text-sm font-semibold text-center mt-1">
                    Guarda el capitulo que acabas de crear
                  </p>
                ) : (
                  <div className="w-[180px] xm:w-[244px] h-[20px] bg-grey-400 rounded-sm animate-pulse" />
                )}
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
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default Upload;
