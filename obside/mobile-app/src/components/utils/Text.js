import { useState, useEffect } from "react";
import { Text as ReactNativeText } from "react-native";

const Text = ({ children, style }) => {
  const [isSemibold, setSemibold] = useState(false);
  const [isBold, setBold] = useState(false);

  useEffect(() => {
    const fontWeight = style.fontWeight;
    if (fontWeight) {
      setSemibold(fontWeight === "600");
      setBold(fontWeight === "700");
    }
  }, []);

  return (
    <ReactNativeText
      style={{
        fontFamily: `${
          isSemibold
            ? "Ubuntu_500Medium"
            : isBold
            ? "Ubuntu_700Bold"
            : "Ubuntu_400Regular"
        }`,
        ...style,
      }}
    >
      {children}
    </ReactNativeText>
  );
};

export default Text;
