import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { sendAlert } from "../../../../../../../../store/actions";
import { useRouter } from "next/router";
import useNavigatorLanguage from "../../../../../../../../hooks/useNavigatorLanguage";
import Image from "next/image";
import { Formik, Form, Field, FieldArray, getIn } from "formik";
import * as yup from "yup";
import Error404 from "../../../../../../../../pages/404";
import { checkAccess } from "../../../../../../../../api/auth";
import { deleteChapter } from "../../../../../../../../api/uploads";
import {
  checkSerie,
  checkSeason,
  getSeason,
  editSeason,
} from "../../../../../../../../api/uploads";
import { sleep } from "../../../../../../../../utils/utils";
import { FiEdit, FiUploadCloud } from "react-icons/fi";
import { AiOutlineSave, AiOutlineDelete } from "react-icons/ai";
import { IoIosPaper } from "react-icons/io";
import { BiAddToQueue, BiEditAlt } from "react-icons/bi";
import { ImListNumbered } from "react-icons/im";
import { FaListAlt } from "react-icons/fa";
import { CgSpinner } from "react-icons/cg";

const ChapterLoading = () => {
  return (
    <div className="flex flex-col md:flex-row items-center space-y-4 md:space-x-8 md:space-y-0 px-2 xms:px-4 py-2 xm:py-3 rounded-md shadow-card-5">
      <div className="flex items-center space-x-2 w-full">
        <div className="shrink-0 w-[120px] h-[80px] bg-grey-400 rounded-md animate-pulse" />
        <div className="flex flex-col w-full">
          <div className="w-[80px] smx:w-[100px] xm:w-[120px] h-[20px] bg-grey-400 rounded-sm animate-pulse" />
          <div className="w-full h-[40px] mt-1 bg-grey-400 rounded-sm animate-pulse" />
        </div>
      </div>
      <div className="flex flex-col tm:flex-row tm:items-center space-y-2 tm:space-x-2 tm:space-y-0">
        <div className="w-[124px] tm:w-[107px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
        <div className="w-[124px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
      </div>
    </div>
  );
};

const Chapter = ({ serieUUID, seasonUUID, chapter, setChapters, router }) => {
  const dispatch = useDispatch();
  const { uuid, title, description } = chapter;
  const [poster] = useState(
    `${process.env.MEDIA_API_URL}/uploads/series/${serieUUID}/seasons/${seasonUUID}/${uuid}/${uuid}_poster`
  );
  const language = useNavigatorLanguage();
  const formattedTitle = title[language] ? title[language] : title["default"];
  const formattedDescription = description[language]
    ? description[language]
    : description["default"];
  const [isDeleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    const authToken = localStorage.getItem("authToken");
    const data = await deleteChapter(uuid, seasonUUID, serieUUID, authToken);
    const success = data.success;
    const error = data.error;
    if (success) {
      setChapters((chapters) =>
        chapters.filter((chapter) => chapter.uuid !== uuid)
      );
      setDeleting(false);
      sendAlert(dispatch, "success", "¡Capitulo eliminado correctamente!", 3);
    }
    if (error) {
      const errorMessage = data.message;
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
      if (errorMessage === "Chapter not found") {
        setChapters((chapters) =>
          chapters.filter((chapter) => chapter.uuid !== uuid)
        );
        setDeleting(false);
        sendAlert(dispatch, "success", "¡Capitulo eliminado correctamente!", 3);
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
    <div className="flex flex-col md:flex-row md:justify-between space-y-4 md:space-x-8 md:space-y-0 px-2 xms:px-4 py-2 xm:py-3 rounded-md shadow-card-5 duration-300">
      <div className="flex items-center space-x-2">
        <div className="relative shrink-0 w-[120px] h-[80px] bg-grey-500 rounded-md">
          <Image
            className="rounded-md"
            src={poster}
            alt=""
            layout="fill"
            priority
          />
        </div>
        <div className="flex flex-col">
          <h3 className="text-sm font-bold line-clamp-1 break-all">
            {formattedTitle}
          </h3>
          <p className="text-sm line-clamp-2 break-all">
            {formattedDescription}
          </p>
        </div>
      </div>
      <div className="flex flex-col justify-center tm:flex-row tm:items-center space-y-2 tm:space-x-2 tm:space-y-0">
        <button
          className="button"
          onClick={() =>
            router.push(
              `/admin/uploads/edit/serie/${serieUUID}/season/${seasonUUID}/chapter/${uuid}`
            )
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
  const { seasonUUID: uuid, uuid: serieUUID } = router.query;
  const [isAuthing, setAuthing] = useState(true);
  const [isAuthorized, setAuthorized] = useState(false);
  const [serieExists, setSerieExists] = useState(false);
  const [seasonExists, setSeasonExists] = useState(false);
  const [isLoading, setLoading] = useState(true);
  const titleFormRef = useRef();
  const orderFormRef = useRef();
  const [title, setTitle] = useState([]);
  const [formattedTitle, setFormattedTitle] = useState();
  const [order, setOrder] = useState([]);
  const [seasonsCount, setSeasonsCount] = useState(1);
  const [chapters, setChapters] = useState([]);
  const language = useNavigatorLanguage();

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
        const data = await getSeason(uuid, serieUUID, authToken);
        const success = data.success;
        const error = data.error;
        if (success) {
          const season = data.season;
          const { title, order, seasonsCount, chapters } = season;
          setTitle(
            Object.keys(title).map((language) => ({
              language: language,
              value: title[language],
            }))
          );
          setFormattedTitle(
            title[language] ? title[language] : title["default"]
          );
          setOrder(order);
          setSeasonsCount(seasonsCount);
          setChapters(chapters);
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
    router.prefetch("/admin/uploads");
    router.prefetch("/admin/uploads/edit/serie/[uuid]");
    router.prefetch("/admin/uploads/edit/serie/[uuid]/season/[seasonUUID]");
    router.prefetch(
      "/admin/uploads/edit/serie/[uuid]/season/[seasonUUID]/chapter/[chapterUUID]"
    );
  }, []);

  const handleEditTitle = async (details, status, setStatus, setSubmitting) => {
    const { title } = details;
    const formattedTitle = title.reduce((previous, current) => {
      previous[current.language] = current.value;
      return previous;
    }, {});
    const authToken = localStorage.getItem("authToken");
    const data = await editSeason(
      { uuid: uuid, serieUUID: serieUUID, title: formattedTitle },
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
    const data = await editSeason(
      { uuid: uuid, serieUUID: serieUUID, ...details },
      authToken
    );
    const success = data.success;
    const error = data.error;
    if (success) {
      setSubmitting(false);
      sendAlert(
        dispatch,
        "success",
        "¡El orden ha sido editado correctamente!",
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

  if (!isAuthorized || !serieExists || !seasonExists) {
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
            initialValues={{ order: order }}
            validationSchema={yup.object().shape({
              order: yup
                .number()
                .min(1, "¡El orden es invalido!")
                .max(seasonsCount, "¡El orden es invalido!")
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
                        max={seasonsCount}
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
        <div className="flex flex-col space-y-4 p-4 rounded-md shadow-card-2">
          <div className="flex justify-center items-center space-x-2">
            {!isLoading ? (
              <>
                <FaListAlt size={24} />
                <h3 className="text-lg font-bold">Capitulos</h3>
              </>
            ) : (
              <div className="w-[109px] h-[28px] bg-grey-400 rounded-sm animate-pulse" />
            )}
          </div>
          <div className="flex flex-col items-center">
            {!isLoading ? (
              <button
                className="button"
                onClick={() =>
                  router.push(`/admin/upload/serie/${serieUUID}/season/${uuid}`)
                }
              >
                <FiUploadCloud size={20} />
                <span className="text-sm font-bold uppercase">
                  Subir capitulo
                </span>
              </button>
            ) : (
              <div className="w-[168px] h-[36px] bg-grey-400 rounded-md animate-pulse" />
            )}
          </div>
          <div className="flex flex-col space-y-3">
            {!isLoading ? (
              chapters.length !== 0 ? (
                chapters.map((chapter) => (
                  <Chapter
                    serieUUID={serieUUID}
                    seasonUUID={uuid}
                    chapter={chapter}
                    setChapters={setChapters}
                    router={router}
                    key={chapter.uuid}
                  />
                ))
              ) : (
                <span className="text-sm font-bold text-center mb-4">
                  No hay capitulos subidos
                </span>
              )
            ) : (
              <>
                <ChapterLoading />
                <ChapterLoading />
                <ChapterLoading />
                <ChapterLoading />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Edit;
