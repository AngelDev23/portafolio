import { useSelector } from "react-redux";
import { useRouter } from "next/router";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { BiSearchAlt } from "react-icons/bi";

const Search = ({ className, style, closeFloating }) => {
  const state = useSelector((state) => state);
  const router = useRouter();
  const type = state.app.floating.data?.type;
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, isSubmitted, touchedFields, errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(
      yup.object().shape({
        search: yup
          .string()
          .typeError("Your search is invalid!")
          .required("You must enter your search!")
          .test(
            "no-spaces",
            "You must enter your search!",
            (value) => value && !value.includes(" ")
          )
          .max(100, "Your search must contain 100 characters or less!"),
      })
    ),
  });

  const onSearch = (details) => {
    const search = details.search;
    if (type === "USERS") {
      router.push(`/panel/admin/users?search=${search}`);
    }
    if (type === "ANNOUNCEMENTS") {
      router.push(`/panel/admin/announcements?search=${search}`);
    }
    closeFloating();
  };

  return (
    <div
      className={`flex flex-col items-center m-2 px-10 py-8 bg-white rounded-md shadow-card-1 select-none ${className}`}
      style={{ ...style }}
    >
      <form
        className="flex flex-col space-y-4"
        onSubmit={handleSubmit(onSearch)}
      >
        <div className="flex justify-center items-center space-x-2">
          <BiSearchAlt size={30} />
          <h3 className="text-2xl font-bold uppercase line-clamp-1 break-all">
            Search
          </h3>
        </div>
        <div className="flex flex-col">
          <div
            className={`flex flex-col space-y-1 ${
              touchedFields.search || isSubmitted
                ? !errors.search
                  ? "text-green-500"
                  : "text-red-500"
                : ""
            } duration-300`}
          >
            <span className="text-sm font-semibold">Search</span>
            <div className="flex items-center space-x-2 px-3 py-1 rounded-md shadow-card-1">
              <BiSearchAlt size={22} />
              <input
                className="w-[130px] xmsmx:w-[150px] xm:w-[195px] txms:w-[230px] outline-none rounded-none bg-transparent"
                type="text"
                {...register("search")}
              />
            </div>
            {(touchedFields.search || isSubmitted) && errors.search ? (
              <p className="text-xs font-semibold">{errors.search.message}</p>
            ) : null}
          </div>
        </div>
        <div className="flex flex-col justify-center items-center">
          <button className="button" type="submit" disabled={isSubmitting}>
            <BiSearchAlt size={20} />
            <span className="text-sm font-bold uppercase">Search</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default Search;
