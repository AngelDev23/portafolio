import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { sendAlert } from "../../../../../../store/actions";
import { useRouter } from "next/router";
import useNavigatorLanguage from "../../../../../../hooks/useNavigatorLanguage";
import Image from "next/image";
import { Formik, Form, Field, FieldArray, getIn } from "formik";
import * as yup from "yup";
import { checkAccess } from "../../../../../../api/auth";
import Error404 from "../../../../../../pages/404";
import {
  checkSerie,
  getSerie,
  editSerie,
  deleteSeason,
} from "../../../../../../api/uploads";
import { sleep } from "../../../../../../utils/utils";
import { FiEdit } from "react-icons/fi";
import {
  AiFillPicture,
  AiOutlinePicture,
  AiOutlineSave,
  AiOutlineDelete,
  AiFillTags,
} from "react-icons/ai";
import { IoIosPaper } from "react-icons/io";
import { BiAddToQueue, BiEditAlt } from "react-icons/bi";
import { BsPersonLinesFill, BsFillFileTextFill } from "react-icons/bs";
import { MdOutlineCreateNewFolder } from "react-icons/md";
import { FaListAlt } from "react-icons/fa";
import { CgSpinner } from "react-icons/cg";

const SeasonLoading = () => {
  return (
    <div className="flex flex-col md:flex-row items-center space-y-4 md:space-x-8 md:space-y-0 px-2 xms:px-4 py-2 xm:py-3 rounded-md shadow-card-5">
      <div className="w-[80px] smx:w-[100px] xm:w-[120px] h-[29px] bg-grey-400 rounded-sm animate-pulse" />
      <div className="flex flex-col tm:flex-row tm:items-center space-y-2 tm:space-x-2 tm:space-y-0">
        <div className="w-[124px] tm:w-[107px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
        <div className="w-[124px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
      </div>
    </div>
  );
};

const Season = ({ uuid: serieUUID, season, setSeasons, router }) => {
  const dispatch = useDispatch();
  const { uuid, title } = season;
  const language = useNavigatorLanguage();
  const formattedTitle = title[language] ? title[language] : title["default"];
  const [isDeleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    const authToken = localStorage.getItem("authToken");
    const data = await deleteSeason(uuid, serieUUID, authToken);
    const success = data.success;
    const error = data.error;
    if (success) {
      setSeasons((seasons) => seasons.filter((season) => season.uuid !== uuid));
      setDeleting(false);
      sendAlert(dispatch, "success", "¡Temporada eliminada correctamente!", 3);
    }
    if (error) {
      const errorMessage = data.message;
      if (errorMessage === "Serie not found") {
        router.push("/admin/uploads");
        sendAlert(dispatch, "error", "¡Este serie ya no existe!", 5);
        return;
      }
      if (errorMessage === "Season not found") {
        setSeasons((seasons) =>
          seasons.filter((season) => season.uuid !== uuid)
        );
        setDeleting(false);
        sendAlert(
          dispatch,
          "success",
          "¡Temporada eliminada correctamente!",
          3
        );
        return;
      }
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
    <div className="flex flex-col md:flex-row md:justify-between items-center space-y-4 md:space-x-8 md:space-y-0 px-2 xms:px-4 py-2 xm:py-3 rounded-md shadow-card-5 duration-300">
      <h3 className="text-lg font-bold line-clamp-1 break-all">
        {formattedTitle}
      </h3>
      <div className="flex flex-col justify-center tm:flex-row tm:items-center space-y-2 tm:space-x-2 tm:space-y-0">
        <button
          className="button"
          onClick={() =>
            router.push(`/admin/uploads/edit/serie/${serieUUID}/season/${uuid}`)
          }
        >
          <BiEditAlt size={20} />
          <span className="text-sm font-bold uppercase">Editar</span>
        </button>
        <button className="button" onClick={handleDelete}>
          {!isDeleting ? (
            <AiOutlineDelete size={20} />
          ) : (
            <CgSpinner className="animate-spin" size={20} />
          )}
          <span className="text-sm font-bold uppercase">Eliminar</span>
        </button>
      </div>
    </div>
  );
};

const Edit = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isRouterReady = router.isReady;
  const path = router.pathname;
  const { uuid } = router.query;
  const [isAuthing, setAuthing] = useState(true);
  const [isAuthorized, setAuthorized] = useState(false);
  const [serieExists, setSerieExists] = useState(false);
  const [isLoading, setLoading] = useState(true);
  const titleFormRef = useRef();
  const producerFormRef = useRef();
  const descriptionFormRef = useRef();
  const tagsFormRef = useRef();
  const [title, setTitle] = useState([]);
  const [formattedTitle, setFormattedTitle] = useState();
  const [producer, setProducer] = useState();
  const [description, setDescription] = useState([]);
  const [tags, setTags] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [posterFile, setPosterFile] = useState();
  const [posterFileName, setPosterFileName] = useState();
  const posterInputRef = useRef();
  const language = useNavigatorLanguage();

  useEffect(() => {
    if (isRouterReady) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const canAccess = await checkAccess(path, authToken);
        setAuthorized(canAccess);
        const serieExists = await checkSerie(uuid, authToken);
        setSerieExists(serieExists);
        setAuthing(false);
      })();
    }
  }, [isRouterReady]);

  useEffect(() => {
    if (isRouterReady && isAuthorized && serieExists) {
      (async () => {
        const authToken = localStorage.getItem("authToken");
        const data = await getSerie(uuid, authToken);
        const success = data.success;
        const error = data.error;
        if (success) {
          const serie = data.serie;
          const { title, producer, description, tags, seasons } = serie;
          setTitle(
            Object.keys(title).map((language) => ({
              language: language,
              value: title[language],
            }))
          );
          setFormattedTitle(
            title[language] ? title[language] : title["default"]
          );
          setProducer(producer);
          setDescription(
            Object.keys(description).map((language) => ({
              language: language,
              value: description[language],
            }))
          );
          setTags(tags);
          setSeasons(seasons);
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
  }, [isRouterReady, isAuthorized, serieExists]);

  useEffect(() => {
    router.prefetch("/admin/uploads");
    router.prefetch("/admin/upload/serie/[uuid]");
    router.prefetch("/admin/uploads/edit/serie/[uuid]/season/[seasonUUID]");
  }, []);

  const handleEditPoster = async (setSubmitting) => {
    const details = new FormData();
    details.append("uuid", uuid);
    details.append("poster", posterFile, posterFileName);
    const authToken = localStorage.getItem("authToken");
    const data = await editSerie(details, authToken);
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
      setSubmitting(false);
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  const handleEditTitle = async (details, status, setStatus, setSubmitting) => {
    const { title } = details;
    const formattedTitle = title.reduce((previous, current) => {
      previous[current.language] = current.value;
      return previous;
    }, {});
    const authToken = localStorage.getItem("authToken");
    const data = await editSerie(
      { uuid: uuid, title: formattedTitle },
      authToken
    );
    const success = data.success;
    const error = data.error;
    if (success) {
      setSubmitting(false);
      setStatus({});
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
      setSubmitting(false);
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  const handleEditProducer = async (details, setSubmitting) => {
    const authToken = localStorage.getItem("authToken");
    const data = await editSerie({ uuid: uuid, ...details }, authToken);
    const success = data.success;
    const error = data.error;
    if (success) {
      setSubmitting(false);
      sendAlert(
        dispatch,
        "success",
        "¡La productora ha sido editada correctamente!",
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
    const data = await editSerie(
      { uuid: uuid, description: formattedDescription },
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
      setSubmitting(false);
      sendAlert(
        dispatch,
        "error",
        "¡Ha ocurrido un error inesperado, vuelve a intentarlo!",
        5
      );
    }
  };

  const handleEditTags = async (details, setSubmitting) => {
    const authToken = localStorage.getItem("authToken");
    const data = await editSerie({ uuid: uuid, ...details }, authToken);
    const success = data.success;
    const error = data.error;
    if (success) {
      setSubmitting(false);
      sendAlert(
        dispatch,
        "success",
        "¡Las etiquetas han sido editadas correctamente!",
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

  const handleProducerErrorAlerts = async (field) => {
    await sleep(1);
    const touch = getIn(producerFormRef.current.touched, field);
    const error = getIn(producerFormRef.current.errors, field);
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

  const handleTagsErrorAlerts = async (field) => {
    await sleep(1);
    const touch = getIn(tagsFormRef.current.touched, field);
    const error = getIn(tagsFormRef.current.errors, field);
    if (touch && error) {
      sendAlert(dispatch, "error", error, 3);
    }
  };

  if (isAuthing) {
    return null;
  }

  if (!isAuthorized || !serieExists) {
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
                      <div className="w-[123px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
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
            initialValues={{ producer: producer }}
            validationSchema={yup.object().shape({
              producer: yup
                .string()
                .typeError("¡La productora es invalida!")
                .test(
                  "no-spaces",
                  "¡La productora es invalida!",
                  (value) => value && value.replaceAll(" ", "")
                )
                .required("¡Debes introducir la productora!"),
            })}
            onSubmit={(values, { setSubmitting }) => {
              handleEditProducer(values, setSubmitting);
            }}
            enableReinitialize
            innerRef={producerFormRef}
          >
            {({ handleBlur, touched, errors, isSubmitting }) => (
              <>
                <div
                  className={`flex items-center space-x-2 ${
                    touched.producer && errors.producer ? "text-red-600" : ""
                  } duration-300`}
                >
                  {!isLoading ? (
                    <>
                      <BsPersonLinesFill size={24} />
                      <h3 className="text-lg font-bold">Productora</h3>
                    </>
                  ) : (
                    <div className="w-[124px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
                  )}
                </div>
                <Form
                  className={`flex flex-col ${
                    !isLoading ? "space-y-6" : "space-y-2"
                  }`}
                >
                  <div className="flex flex-col items-center">
                    {!isLoading ? (
                      <Field
                        className="w-full max-w-[230px] px-2 py-1 bg-grey-200 rounded-md shadow-card-3 outline-none"
                        type="text"
                        name="producer"
                        onBlur={(event) => {
                          handleBlur(event);
                          handleProducerErrorAlerts("producer");
                        }}
                      />
                    ) : (
                      <div className="w-[180px] smx:w-[230px] h-[32px] bg-grey-400 rounded-md animate-pulse" />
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
                      <div className="w-[123px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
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
                            <div className="w-[123px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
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
            initialValues={{ tags: tags }}
            validationSchema={yup.object().shape({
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
                    .required(
                      "¡Debes introducir el lenguaje de la descripcion!"
                    )
                )
                .required("¡Debes introducir alguna etiquetas!"),
            })}
            onSubmit={(values, { setSubmitting }) => {
              handleEditTags(values, setSubmitting);
            }}
            enableReinitialize
            innerRef={tagsFormRef}
          >
            {({ values, handleBlur, touched, errors, isSubmitting }) => (
              <>
                <div
                  className={`flex items-center space-x-2 ${
                    touched.tags &&
                    touched.tags.length === values.tags.length &&
                    errors.tags
                      ? "text-red-600"
                      : ""
                  } duration-300`}
                >
                  {!isLoading ? (
                    <>
                      <AiFillTags size={24} />
                      <h3 className="text-lg font-bold">Etiquetas</h3>
                    </>
                  ) : (
                    <div className="w-[110px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
                  )}
                </div>
                <Form
                  className={`flex flex-col items-center ${
                    !isLoading ? "space-y-6" : "space-y-2"
                  }`}
                >
                  <FieldArray
                    name="tags"
                    render={(arrayHelpers) => (
                      <>
                        <div className="flex flex-wrap justify-center items-center gap-4 tm:gap-2">
                          {!isLoading ? (
                            values.tags.map((_, index) => (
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
                                    handleTagsErrorAlerts(`tags.${index}`);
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
                            ))
                          ) : (
                            <div className="flex flex-col tm:flex-row items-center tm:items-stretch space-y-2 tm:space-x-2 tm:space-y-0">
                              <div className="w-[180px] smx:w-[230px] h-[32px] bg-grey-400 rounded-md animate-pulse" />
                              <div className="w-[36px] h-[32px] bg-grey-400 rounded-md animate-pulse" />
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col ms:flex-row items-center space-y-2 ms:space-x-2 ms:space-y-0">
                          {!isLoading ? (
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
                            <div className="w-[123px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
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
        <div className="flex flex-col space-y-4 p-4 rounded-md shadow-card-2">
          <div className="flex justify-center items-center space-x-2">
            {!isLoading ? (
              <>
                <FaListAlt size={24} />
                <h3 className="text-lg font-bold">Temporadas</h3>
              </>
            ) : (
              <div className="w-[109px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
            )}
          </div>
          <div className="flex flex-col items-center">
            {!isLoading ? (
              <button
                className="button"
                onClick={() => router.push(`/admin/upload/serie/${uuid}`)}
              >
                <MdOutlineCreateNewFolder size={20} />
                <span className="text-sm font-bold uppercase">
                  Crear temporada
                </span>
              </button>
            ) : (
              <div className="w-[200px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
            )}
          </div>
          <div className="flex flex-col space-y-3">
            {!isLoading ? (
              seasons.length !== 0 ? (
                seasons.map((season) => (
                  <Season
                    uuid={uuid}
                    season={season}
                    setSeasons={setSeasons}
                    router={router}
                    key={season.uuid}
                  />
                ))
              ) : (
                <span className="text-sm font-bold text-center mb-4">
                  No hay temporadas creadas
                </span>
              )
            ) : (
              <>
                <SeasonLoading />
                <SeasonLoading />
                <SeasonLoading />
                <SeasonLoading />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Edit;
