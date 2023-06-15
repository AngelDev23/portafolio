import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { sendAlert } from "../../../../../store/actions";
import { useRouter } from "next/router";
import { Formik, Form, Field, FieldArray, getIn } from "formik";
import * as yup from "yup";
import Error404 from "../../../../../pages/404";
import { checkAccess } from "../../../../../api/auth";
import { createSeason } from "../../../../../api/upload";
import { checkSerie, getSeasonsCount } from "../../../../../api/uploads";
import { sleep } from "../../../../../utils/utils";
import { FiUploadCloud } from "react-icons/fi";
import { AiOutlineDelete, AiFillSave, AiOutlineSave } from "react-icons/ai";
import { IoIosPaper } from "react-icons/io";
import { BiAddToQueue } from "react-icons/bi";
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
  const { uuid } = router.query;
  const [isLoading, setLoading] = useState(true);
  const formRef = useRef();
  const [seasonsCount, setSeasonsCount] = useState(1);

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
        const data = await getSeasonsCount(uuid, authToken);
        const success = data.success;
        const error = data.error;
        if (success) {
          const seasonsCount = data.seasonsCount;
          setSeasonsCount(seasonsCount);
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
    router.prefetch("/admin/uploads/edit/serie/[uuid]");
    router.prefetch("/admin/uploads");
  }, []);

  const handleCreateSeason = async (values, setSubmitting) => {
    const title = values.title;
    const formattedTitle = title.reduce((previous, current) => {
      previous[current.language] = current.value;
      return previous;
    }, {});
    const details = {
      uuid: uuid,
      title: formattedTitle,
      order: values.order,
    };
    const authToken = localStorage.getItem("authToken");
    const data = await createSeason(details, authToken);
    const success = data.success;
    const error = data.error;
    if (success) {
      router.push(`/admin/uploads/edit/serie/${uuid}`);
      sendAlert(
        dispatch,
        "success",
        "¡La temporada ha sido creada correctamente!",
        3
      );
    }
    if (error) {
      const errorMessage = error.message;
      if (errorMessage === "Serie not found") {
        router.push("/admin/uploads");
        sendAlert(dispatch, "error", "¡Este serie ya no existe!", 5);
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

  const handleErrorAlerts = async (field) => {
    await sleep(1);
    const touch = getIn(formRef.current.touched, field);
    const error = getIn(formRef.current.errors, field);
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
            <FiUploadCloud size={34} />
            <h1 className="text-2xl font-bold uppercase">Crear temporada</h1>
          </>
        ) : (
          <div className="w-[220px] smx:w-[225px] xm:w-[269px] h-[34px] bg-grey-400 rounded-sm animate-pulse" />
        )}
      </div>
      <Formik
        initialValues={{
          title: [{ language: "default", value: "" }],
          order: seasonsCount + 1,
        }}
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
          order: yup
            .number()
            .min(1, "¡El orden es invalido!")
            .max(seasonsCount + 1, "¡El orden es invalido!")
            .typeError("¡El orden es invalido!")
            .required("¡Debes introducir el orden!"),
        })}
        onSubmit={(values, { setSubmitting }) => {
          handleCreateSeason(values, setSubmitting);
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
                    max={seasonsCount + 1}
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
              <div className="flex flex-col items-center space-y-4">
                {!isLoading ? (
                  <p className="text-sm font-semibold text-center mt-1">
                    Guarda la temporada que acabas de crear
                  </p>
                ) : (
                  <div className="w-[262px] h-[20px] bg-grey-400 rounded-sm animate-pulse" />
                )}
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
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default Upload;
