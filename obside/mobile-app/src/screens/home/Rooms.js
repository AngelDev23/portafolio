import {
  SafeAreaView,
  View,
  FlatList,
  Image,
  StatusBar,
  Pressable,
  Dimensions,
} from "react-native";
import Text from "../../components/utils/Text";
import { useTailwind } from "tailwind-rn";
import { Feather } from "@expo/vector-icons";

const rooms = [
  {
    uuid: "asdasdjauijsdas",
    name: "Tumamaroom",
    description: "Sala de chat donde esta tu puta madre no joda xd",
    users: 10,
  },
  {
    uuid: "asdasdjauijsdas",
    name: "Tumamaroom",
    description: "Sala de chat donde esta tu puta madre no joda xd",
    users: 0,
  },
  {
    uuid: "asdasdjauijsdas",
    name: "Tumamaroom",
    description: "Sala de chat donde esta tu puta madre no joda xd",
    users: 0,
  },
  {
    uuid: "asdasdjauijsdas",
    name: "Tumamaroom",
    description: "Sala de chat donde esta tu puta madre no joda xd",
    users: 10,
  },
  {
    uuid: "asdasdjauijsdas",
    name: "Tumamaroom",
    description: "Sala de chat donde esta tu puta madre no joda xd",
    users: 10,
  },
  {
    uuid: "asdasdjauijsdas",
    name: "Tumamaroom",
    description: "Sala de chat donde esta tu puta madre no joda xd",
    users: 10,
  },
  {
    uuid: "asdasdjauijsdas",
    name: "Tumamaroom",
    description: "Sala de chat donde esta tu puta madre no joda xd",
    users: 10,
  },
  {
    uuid: "asdasdjauijsdas",
    name: "Tumamaroom",
    description: "Sala de chat donde esta tu puta madre no joda xd",
    users: 10,
  },
  {
    uuid: "asdasdjauijsdas",
    name: "Tumamaroom",
    description: "Sala de chat donde esta tu puta madre no joda xd",
    users: 10,
  },
];

const Room = ({ details, navigation, tailwind }) => {
  const { uuid, name, description, users } = details;

  const openRoom = () => {
    navigation.push("Room", {
      uuid: uuid,
    });
  };

  return (
    <Pressable onPress={openRoom}>
      {({ pressed }) => (
        <View
          style={tailwind(
            `flex flex-row p-3 ${
              !pressed ? "bg-white" : "bg-gray-200"
            } border-b border-gray-200`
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
              source={{ uri: "https://i.imgur.com/GbKFPb.png" }}
              style={tailwind("w-[60] h-[60] rounded-full")}
            />
          </View>
          <View style={tailwind("flex flex-col ml-2")}>
            <View style={tailwind("flex flex-row justify-between")}>
              <Text style={tailwind("text-sm font-bold")}>{name}</Text>
              <View style={tailwind("flex flex-row items-center")}>
                <Text
                  style={tailwind("text-sm font-semibold text-gray-400 mr-1")}
                >
                  {users}
                </Text>
                <Feather name="users" size={14} color="#9ca3af" />
              </View>
            </View>
            <Text
              style={{
                width: Dimensions.get("window").width - 92,
                marginTop: 3,
              }}
              numberOfLines={2}
            >
              {description}
            </Text>
          </View>
        </View>
      )}
    </Pressable>
  );
};

const Rooms = ({ navigation }) => {
  const tailwind = useTailwind();

  const room = ({ item }) => (
    <Room details={item} navigation={navigation} tailwind={tailwind} />
  );

  return (
    <SafeAreaView
      style={{
        flex: 1,
        marginTop: StatusBar.currentHeight || 0,
      }}
    >
      <FlatList
        data={rooms}
        renderItem={room}
        keyExtractor={(room) => room.uuid}
      />
    </SafeAreaView>
  );
};

export default Rooms;
