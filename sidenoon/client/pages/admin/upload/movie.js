import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { sendAlert } from "../../../store/actions";
import { useRouter } from "next/router";
import { io } from "socket.io-client";
import { Formik, Form, Field, FieldArray, getIn } from "formik";
import * as yup from "yup";
import Error404 from "../../../pages/404";
import { checkAccess } from "../../../api/auth";
import { uploadMovie } from "../../../api/upload";
import { sleep } from "../../../utils/utils";
import { FiUploadCloud } from "react-icons/fi";
import {
  AiFillPicture,
  AiOutlinePicture,
  AiOutlineFileText,
  AiFillSave,
  AiOutlineSave,
  AiOutlineDelete,
  AiFillTags,
} from "react-icons/ai";
import { RiMovie2Fill } from "react-icons/ri";
import { IoIosPaper } from "react-icons/io";
import { BiAddToQueue } from "react-icons/bi";
import { BsPersonLinesFill, BsFillFileTextFill } from "react-icons/bs";
import { CgSpinner } from "react-icons/cg";

const Upload = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isRouterReady = router.isReady;
  const path = router.pathname;
  const [isAuthing, setAuthing] = useState(true);
  const [isAuthorized, setAuthorized] = useState(false);
  const formRef = useRef();
  const [posterFile, setPosterFile] = useState();
  const [posterFileName, setPosterFileName] = useState();
  const posterInputRef = useRef();
  const [movieFile, setMovieFile] = useState();
  const [movieFileName, setMovieFileName] = useState();
  const movieInputRef = useRef();
  const [saveStatus, setSaveStatus] = useState();
  const [saveStatusProgress, setSaveStatusProgress] = useState(0);
  const [socket, setSocket] = useState();

  useEffect(() => {
    if (isRouterReady) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const canAccess = await checkAccess(path, authToken);
        setAuthorized(canAccess);
        setAuthing(false);
      })();
    }
  }, [isRouterReady]);

  useEffect(() => {
    router.prefetch("/admin/uploads");
  }, []);

  const handleUploadMovie = async (values, setSubmitting) => {
    const title = values.title;
    const formattedTitle = title.reduce((previous, current) => {
      previous[current.language] = current.value;
      return previous;
    }, {});
    const producer = values.producer;
    const description = values.description;
    const formattedDescription = description.reduce((previous, current) => {
      previous[current.language] = current.value;
      return previous;
    }, {});
    const tags = values.tags;
    const details = new FormData();
    details.append("poster", posterFile, posterFileName);
    details.append("movie", movieFile, movieFileName);
    details.append("title", JSON.stringify(formattedTitle));
    details.append("producer", producer);
    details.append("description", JSON.stringify(formattedDescription));
    details.append("tags", tags);
    setSaveStatus("Subiendo");
    const authToken = localStorage.getItem("authToken");
    const data = await uploadMovie(details, handleUploadProgress, authToken);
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
        router.push("/admin/uploads");
        sendAlert(
          dispatch,
          "success",
          "¡La pelicula ha sido subida correctamente!",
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

  if (!isAuthorized) {
    return <Error404 />;
  }

  return (
    <div className="flex flex-col space-y-10 m-4 xms:m-6 md:m-10 select-none">
      <div className="flex justify-center items-center space-x-2">
        <FiUploadCloud size={34} />
        <h1 className="text-2xl font-bold uppercase">Subir</h1>
      </div>
      <Formik
        initialValues={{
          poster: "",
          movie: "",
          title: [{ language: "default", value: "" }],
          producer: "",
          description: [{ language: "default", value: "" }],
          tags: [""],
        }}
        validationSchema={yup.object().shape({
          poster: yup.mixed().required("¡Debes seleccionar el poster!"),
          movie: yup.mixed().required("¡Debes seleccionar la pelicula!"),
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
          producer: yup
            .string()
            .typeError("¡La productora es invalida!")
            .test(
              "no-spaces",
              "¡La productora es invalida!",
              (value) => value && value.replaceAll(" ", "")
            )
            .required("¡Debes introducir la productora!"),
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
          tags: yup
            .array()
            .of(
              yup
                .string()
                .typeError("¡La etiqueta es invalida!")
                .test(
                  "no-spaces",
                  "¡La etiqueta es invalida!",
                  (value) => value && value.replaceAll(" ", "")
                )
                .required("¡Debes introducir el lenguaje de la descripcion!")
            )
            .required("¡Debes introducir alguna etiquetas!"),
        })}
        onSubmit={(values, { setSubmitting }) => {
          handleUploadMovie(values, setSubmitting);
        }}
        innerRef={formRef}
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
                <AiFillPicture size={24} />
                <h3 className="text-lg font-bold">Poster</h3>
              </div>
              <div className="flex flex-col items-center space-y-1">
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
                <span className="text-sm font-bold text-center line-clamp-1 break-all">
                  {posterFileName
                    ? posterFileName
                    : "Ningun archivo seleccionado"}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-center space-y-2 p-4 rounded-md shadow-card-2">
              <div
                className={`flex items-center space-x-2 ${
                  touched.movie && errors.movie ? "text-red-600" : ""
                } duration-300`}
              >
                <RiMovie2Fill size={24} />
                <h3 className="text-lg font-bold">Pelicula</h3>
              </div>
              <div className="flex flex-col items-center space-y-1">
                <button
                  className="button"
                  type="button"
                  onClick={() => movieInputRef.current.click()}
                >
                  <AiOutlineFileText size={20} />
                  <span className="text-sm font-bold uppercase">
                    Selecciona el archivo
                  </span>
                  <input
                    className="hidden"
                    type="file"
                    name="movie"
                    onChange={(event) => {
                      handleChange(event);
                      const movieFile = movieInputRef.current.files[0];
                      if (movieFile) {
                        const movieType = movieFile.type;
                        if (
                          movieType !== "video/mp4" &&
                          movieType !== "video/mov" &&
                          movieType !== "video/wmv" &&
                          movieType !== "video/avi" &&
                          movieType !== "video/mkv" &&
                          movieType !== "video/flv" &&
                          movieType !== "video/webm"
                        ) {
                          movieInputRef.current.value =
                            movieInputRef.current.defaultValue;
                          sendAlert(
                            dispatch,
                            "error",
                            "¡Este tipo de archivo no esta permitido!",
                            3
                          );
                          return;
                        }
                        const movieSize = movieInputRef.size / 1e12;
                        if (movieSize >= 1) {
                          movieInputRef.current.value =
                            movieInputRef.current.defaultValue;
                          sendAlert(
                            dispatch,
                            "error",
                            "¡Este archivo es demasiado grande!",
                            3
                          );
                          return;
                        }
                      }
                      setMovieFile(movieFile);
                      setMovieFileName(movieFile?.name);
                    }}
                    ref={movieInputRef}
                  />
                </button>
                <span className="text-sm font-bold text-center line-clamp-1 break-all">
                  {movieFileName
                    ? movieFileName
                    : "Ningun archivo seleccionado"}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-center space-y-4 p-4 rounded-md shadow-card-2">
              <div
                className={`flex items-center space-x-2 ${
                  touched.title && errors.title ? "text-red-600" : ""
                } duration-300`}
              >
                <IoIosPaper size={24} />
                <h3 className="text-lg font-bold">Titulo</h3>
              </div>
              <div className="flex flex-col items-center space-y-6 w-full">
                <FieldArray
                  name="title"
                  render={(arrayHelpers) => (
                    <>
                      <div className="flex flex-col space-y-6 tm:space-y-2 w-full">
                        {values.title.map((title, index) => (
                          <div
                            className="flex flex-col tm:flex-row justify-center items-center tm:items-stretch space-y-2 tm:space-x-2 tm:space-y-0"
                            key={index}
                          >
                            <div className="flex justify-center items-center shrink-0 w-[85px] px-2 py-1 bg-default-300 rounded-md shadow-card-3">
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
                        ))}
                      </div>
                      <div className="flex flex-col items-center">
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
                      </div>
                    </>
                  )}
                />
              </div>
            </div>
            <div className="flex flex-col items-center space-y-4 p-4 rounded-md shadow-card-2">
              <div
                className={`flex items-center space-x-2 ${
                  touched.producer && errors.producer ? "text-red-600" : ""
                } duration-300`}
              >
                <BsPersonLinesFill size={24} />
                <h3 className="text-lg font-bold">Productora</h3>
              </div>
              <div className="flex flex-col items-center">
                <Field
                  className="w-full max-w-[230px] px-2 py-1 bg-grey-200 rounded-md shadow-card-3 outline-none"
                  type="text"
                  name="producer"
                  onBlur={(event) => {
                    handleBlur(event);
                    handleErrorAlerts("producer");
                  }}
                />
              </div>
            </div>
            <div className="flex flex-col items-center space-y-4 p-4 rounded-md shadow-card-2">
              <div
                className={`flex items-center space-x-2 ${
                  touched.description && errors.description
                    ? "text-red-600"
                    : ""
                } duration-300`}
              >
                <BsFillFileTextFill size={24} />
                <h3 className="text-lg font-bold">Descripcion</h3>
              </div>
              <div className="flex flex-col items-center space-y-6">
                <FieldArray
                  name="description"
                  render={(arrayHelpers) => (
                    <>
                      <div className="flex flex-col space-y-6 tm:space-y-2">
                        {values.description.map((description, index) => (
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
                                handleErrorAlerts(`description.${index}.value`);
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
                        ))}
                      </div>
                      <div className="flex flex-col items-center">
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
                      </div>
                    </>
                  )}
                />
              </div>
            </div>
            <div className="flex flex-col items-center space-y-4 p-4 rounded-md shadow-card-2">
              <div
                className={`flex items-center space-x-2 ${
                  touched.tags &&
                  touched.tags.length === values.tags.length &&
                  errors.tags
                    ? "text-red-600"
                    : ""
                } duration-300`}
              >
                <AiFillTags size={24} />
                <h3 className="text-lg font-bold">Etiquetas</h3>
              </div>
              <div className="flex flex-col items-center space-y-6">
                <FieldArray
                  name="tags"
                  render={(arrayHelpers) => (
                    <>
                      <div className="flex flex-wrap justify-center items-center gap-4 tm:gap-2">
                        {values.tags.map((_, index) => (
                          <div
                            className="flex flex-col tm:flex-row items-center tm:items-stretch space-y-2 tm:space-x-2 tm:space-y-0"
                            key={index}
                          >
                            <Field
                              className="w-full max-w-[230px] px-2 py-1 bg-grey-200 rounded-md shadow-card-3 outline-none"
                              type="text"
                              name={`tags.${index}`}
                              onBlur={(event) => {
                                handleBlur(event);
                                handleErrorAlerts(`tags.${index}`);
                              }}
                            />
                            {values.tags.length > 1 ? (
                              <button
                                className="button px-2 py-1"
                                type="button"
                                onClick={() => arrayHelpers.remove(index)}
                              >
                                <AiOutlineDelete size={20} />
                              </button>
                            ) : null}
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-col items-center">
                        <button
                          className="button"
                          type="button"
                          onClick={() => arrayHelpers.push("")}
                        >
                          <BiAddToQueue size={20} />
                          <span className="text-sm font-bold uppercase">
                            Agregar
                          </span>
                        </button>
                      </div>
                    </>
                  )}
                />
              </div>
            </div>
            <div className="flex flex-col items-center space-y-1 p-4 rounded-md shadow-card-2">
              <div className="flex items-center space-x-2">
                <AiFillSave size={24} />
                <h3 className="text-lg font-bold">Guardar</h3>
              </div>
              <div className="flex flex-col items-center space-y-4">
                <p className="text-sm font-semibold text-center mt-1">
                  Guarda la pelicula que acabas de crear
                </p>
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
                    <span className="text-sm font-bold uppercase">Guardar</span>
                  </button>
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
