import { useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateSearch, sendAlert } from "../../store/actions";
import { useRouter } from "next/router";
import { Formik, Form, Field, getIn } from "formik";
import * as yup from "yup";
import { sleep } from "../../utils/utils";
import { MdOutlineExplore } from "react-icons/md";
import { BiSearchAlt } from "react-icons/bi";
import { CgSpinner } from "react-icons/cg";

const Search = ({ style }) => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const router = useRouter();
  const mode = state.app.search.mode;
  const formRef = useRef();

  useEffect(() => {
    router.prefetch("/explore");
  }, []);

  const handleSearch = async (details, setSubmitting) => {
    const { search } = details;
    if (mode === "general") {
      router.push(`/explore?search=${search}`);
    }
    updateSearch(dispatch, mode, search, setSubmitting);
  };

  const handleErrorAlerts = async (field) => {
    await sleep(1);
    const touch = getIn(formRef.current.touched, field);
    const error = getIn(formRef.current.errors, field);
    if (touch && error) {
      sendAlert(dispatch, "error", error, 3);
    }
  };

  return (
    <div
      className="flex flex-col absolute m-2 bg-default-500 bg-opacity-25 shadow-glassmorphism rounded-lg backdrop-blur-md border border-solid border-white border-opacity-20 text-xs smx:text-sm xm:text-base duration-300 select-none"
      style={style}
    >
      <Formik
        initialValues={{ search: "" }}
        validationSchema={yup.object().shape({
          search: yup
            .string()
            .typeError("¡Tu busqueda es invalida!")
            .required("¡Debes escribir tu busqueda!")
            .test(
              "no-spaces",
              "¡Tu busqueda es invalida!",
              (value) => value && value.replaceAll(" ", "")
            ),
        })}
        onSubmit={(values, { setSubmitting }) => {
          handleSearch(values, setSubmitting);
        }}
        innerRef={formRef}
      >
        {({ handleBlur, touched, errors, isSubmitting }) => (
          <Form className="flex flex-col space-y-6 px-6 py-8 xm:p-8">
            <div className="flex justify-center items-center space-x-2">
              <MdOutlineExplore size={30} />
              <h3 className="text-2xl font-bold uppercase">Buscar</h3>
            </div>
            <div className="flex flex-col space-y-4">
              <div className="flex flex-col space-y-1">
                <label className="font-semibold" htmlFor="search">
                  Busqueda
                </label>
                <div className="flex items-center space-x-2 px-2 py-1 bg-white rounded-md">
                  <BiSearchAlt
                    className={`${
                      touched.search
                        ? errors.search || (status && status.search)
                          ? "text-red-600"
                          : "text-green-700-accent"
                        : ""
                    } duration-300`}
                    size={22}
                  />
                  <Field
                    className="w-full outline-none rounded-none bg-transparent"
                    type="text"
                    name="search"
                    onBlur={(event) => {
                      handleBlur(event);
                      handleErrorAlerts("search");
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="flex flex-col ms:flex-row justify-center space-y-4 ms:space-x-4 ms:space-y-0">
              <button className="button" type="submit" disabled={isSubmitting}>
                {!isSubmitting ? (
                  <MdOutlineExplore size={20} />
                ) : (
                  <CgSpinner className="animate-spin" size={20} />
                )}
                <span className="text-sm font-bold uppercase">Buscar</span>
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default Search;
