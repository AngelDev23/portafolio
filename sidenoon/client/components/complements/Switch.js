import { useState } from "react";

const Switch = ({ defaultValue, onChange }) => {
  const [checked, setChecked] = useState(defaultValue);

  const updateChecked = () => {
    setChecked((checked) => {
      onChange(!checked);
      return !checked;
    });
  };

  return (
    <div
      className="flex w-[38px] h-[23px] p-[4px] rounded-full bg-default bg-opacity-50 cursor-pointer"
      onClick={updateChecked}
    >
      <div
        className={`w-[15px] h-full ${
          !checked ? "ml-[0px]" : "ml-[15px]"
        } bg-white rounded-full duration-200`}
      />
    </div>
  );
};

export default Switch;
