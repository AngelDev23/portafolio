import { View, Text } from "react-native";
import { useTailwind } from "tailwind-rn";

const Users = () => {
  const tailwind = useTailwind();

  return (
    <View style={tailwind("flex flex-col flex-1 justify-center items-center")}>
      <Text>Users</Text>
    </View>
  );
};

export default Users;
