import { View, Text } from "react-native";
import { useTailwind } from "tailwind-rn";

const Configuration = () => {
  const tailwind = useTailwind();

  return (
    <View style={tailwind("flex flex-col flex-1 justify-center items-center")}>
      <Text>Configuration</Text>
    </View>
  );
};

export default Configuration;
