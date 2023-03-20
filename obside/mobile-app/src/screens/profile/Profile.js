import { View, Image } from "react-native";
import Text from "../../components/utils/Text";
import { useTailwind } from "tailwind-rn";

const Profile = () => {
  const tailwind = useTailwind();

  return (
    <View
      style={tailwind(
        "flex flex-col flex-1 justify-center items-center bg-white"
      )}
    >
      <View
        style={[
          tailwind("relative bg-white rounded-full"),
          {
            shadowOffset: {
              width: 0,
              height: 0,
            },
            shadowOpacity: 0.5,
            shadowRadius: 1,
          },
        ]}
      >
        <Image
          source={{ uri: "https://i.imgur.com/13K2Wb.png" }}
          style={tailwind("w-[130] h-[130] rounded-full")}
        />
      </View>
      <Text style={tailwind("text-lg font-bold mt-2")}>fulgencio231</Text>
      <Text style={tailwind("font-semibold")}>fulgenciano23289@gmail.com</Text>
    </View>
  );
};

export default Profile;
