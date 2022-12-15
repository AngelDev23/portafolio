import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { sendUpdate } from "../../store/actions";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  AiFillFilter,
  AiOutlineCalendar,
  AiOutlinePaperClip,
} from "react-icons/ai";
import { BiTimeFive } from "react-icons/bi";
import { MdPendingActions } from "react-icons/md";
import { BsCheckAll } from "react-icons/bs";

const Filter = ({ className, style, closeFloating }) => {
  const state = useSelector((state) => state);
  const dispatch = useDispatch();
  const [data, setData] = useState({});
  const { type } = data;
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { isSubmitting },
  } = useForm({
    mode: "all",
    resolver: yupResolver(
      yup.object().shape(
        type === "PAYMENTS"
          ? {
              time: yup
                .string()
                .typeError("This filter is invalid!")
                .required("You must enter a filter!"),
              status: yup
                .string()
                .typeError("This filter is invalid!")
                .required("You must enter a filter!"),
            }
          : null
      )
    ),
  });

  useEffect(() => {
    setData(state.app.floating.data);
    const type = state.app.floating.data.type;
    const filters = state.app.floating.data.filters;
    if (type === "PAYMENTS") {
      const { time, status } = filters;
      reset({ time: time, status: status });
    }
  }, []);

  const onFilter = async (details) => {
    sendUpdate(dispatch, { type: "PAYMENTS", data: { filters: details } });
    closeFloating();
  };

  return (
    <div
      className={`flex flex-col m-2 px-10 py-8 bg-white rounded-md shadow-card-1 select-none ${className}`}
      style={{ ...style }}
    >
      <form
        className="flex flex-col space-y-4"
        onSubmit={handleSubmit(onFilter)}
      >
        <div className="flex justify-center items-center space-x-2">
          <AiFillFilter size={30} />
          <h3 className="text-2xl font-bold uppercase">Filter</h3>
        </div>
        <div className="flex flex-col space-y-4">
          {type === "PAYMENTS" ? (
            <>
              <div className="flex flex-col space-y-1">
                <span className="text-sm font-semibold">Time</span>
                <div className="flex flex-col space-y-2.5">
                  <label
                    className={`flex items-center space-x-2 px-3 py-2 w-[170px] smx:w-[180px] xsms:w-[200px] xms:w-[250px] ${
                      watch("time") === "MOST_RECENT"
                        ? "bg-grey-200 text-default-400"
                        : "hover:bg-grey-300"
                    } rounded-md shadow-card-1 cursor-pointer duration-300`}
                    htmlFor="mostRecent"
                  >
                    <BiTimeFive size={20} />
                    <span className="text-sm font-bold line-clamp-1 break-all">
                      Most recent
                    </span>
                    <input
                      id="mostRecent"
                      className="hidden"
                      type="radio"
                      value="MOST_RECENT"
                      {...register("time")}
                    />
                  </label>
                  <label
                    className={`flex items-center space-x-2 px-3 py-2 w-[170px] smx:w-[180px] xsms:w-[200px] xms:w-[250px] ${
                      watch("time") === "MOST_OLDEST"
                        ? "bg-grey-200 text-red-400"
                        : "hover:bg-grey-300"
                    } rounded-md shadow-card-1 cursor-pointer duration-300`}
                    htmlFor="mostOldest"
                  >
                    <AiOutlineCalendar size={20} />
                    <span className="text-sm font-bold line-clamp-1 break-all">
                      Most oldest
                    </span>
                    <input
                      id="mostOldest"
                      className="hidden"
                      type="radio"
                      value="MOST_OLDEST"
                      {...register("time")}
                    />
                  </label>
                </div>
              </div>
              <div className="flex flex-col space-y-1">
                <span className="text-sm font-semibold">Status</span>
                <div className="flex flex-col space-y-2.5">
                  <label
                    className={`flex items-center space-x-2 px-3 py-2 w-[170px] smx:w-[180px] xsms:w-[200px] xms:w-[250px] ${
                      watch("status") === "ALL"
                        ? "bg-grey-200 text-purple-400"
                        : "hover:bg-grey-300"
                    } rounded-md shadow-card-1 cursor-pointer duration-300`}
                    htmlFor="all"
                  >
                    <AiOutlinePaperClip size={20} />
                    <span className="text-sm font-bold line-clamp-1 break-all">
                      All statuses
                    </span>
                    <input
                      id="all"
                      className="hidden"
                      type="radio"
                      value="ALL"
                      {...register("status")}
                    />
                  </label>
                  <label
                    className={`flex items-center space-x-2 px-3 py-2 w-[170px] smx:w-[180px] xsms:w-[200px] xms:w-[250px] ${
                      watch("status") === "PENDING"
                        ? "bg-grey-200 text-cyan-400"
                        : "hover:bg-grey-300"
                    } rounded-md shadow-card-1 cursor-pointer duration-300`}
                    htmlFor="pending"
                  >
                    <MdPendingActions size={20} />
                    <span className="text-sm font-bold line-clamp-1 break-all">
                      Pending
                    </span>
                    <input
                      id="pending"
                      className="hidden"
                      type="radio"
                      value="PENDING"
                      {...register("status")}
                    />
                  </label>
                  <label
                    className={`flex items-center space-x-2 px-3 py-2 w-[170px] smx:w-[180px] xsms:w-[200px] xms:w-[250px] ${
                      watch("status") === "COMPLETE"
                        ? "bg-grey-200 text-light-green-400-accent"
                        : "hover:bg-grey-300"
                    } rounded-md shadow-card-1 cursor-pointer duration-300`}
                    htmlFor="complete"
                  >
                    <BsCheckAll size={20} />
                    <span className="text-sm font-bold line-clamp-1 break-all">
                      Complete
                    </span>
                    <input
                      id="complete"
                      className="hidden"
                      type="radio"
                      value="COMPLETE"
                      {...register("status")}
                    />
                  </label>
                </div>
              </div>
            </>
          ) : null}
        </div>
        <div className="flex flex-col justify-center items-center">
          <button className="button" type="submit" disabled={isSubmitting}>
            <AiFillFilter size={20} />
            <span className="text-sm font-bold uppercase">Apply</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default Filter;
