const Switch = ({ active, onClick }) => {
  return (
    <button
      className="flex w-[50px] h-[27px] p-[2px] bg-grey-200 rounded-full shadow-card-1"
      type="button"
      onClick={onClick}
    >
      <span
        className={`w-1/2 h-full ${
          !active ? "mr-[23px]" : "ml-[23px]"
        } bg-default rounded-full shadow-inner duration-200`}
      />
    </button>
  );
};

export default Switch;
