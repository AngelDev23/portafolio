import { View } from "react-native";
import Text from "../utils/Text";
import { useTailwind } from "tailwind-rn";
import { Feather } from "@expo/vector-icons";

const Header = ({ title, name }) => {
  const tailwind = useTailwind();

  return (
    <View
      style={[
        tailwind(
          "flex flex-row justify-center items-center px-3 pt-8 pb-3 bg-white"
        ),
        {
          shadowOffset: {
            width: 0,
            height: 0,
          },
          shadowOpacity: 0.3,
          shadowRadius: 0.95,
        },
      ]}
    >
      {
        {
          Home: <Feather name="home" size={28} color="black" />,
          Rooms: <Feather name="archive" size={28} color="black" />,
          Profile: <Feather name="user" size={28} color="black" />,
          Configuration: <Feather name="globe" size={28} color="black" />,
        }[name]
      }
      <Text style={tailwind("text-xl font-bold uppercase ml-2")}>{title}</Text>
    </View>
  );
};

export default Header;
