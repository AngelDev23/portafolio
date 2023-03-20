import { View, Text } from "react-native";
import { useTailwind } from "tailwind-rn";

const Chat = () => {
  const tailwind = useTailwind();

  return (
    <View style={tailwind("flex flex-col flex-1 justify-center items-center")}>
      <Text>Chat</Text>
    </View>
  );
};

export default Chat;
