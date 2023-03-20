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

const chats = [
  {
    uuid: "asdahr23sdasasdasd",
    username: "Angasdaselario232",
    lastMessage:
      "Klk awawawa pasa pacasd asdasd asdasda sasdas dasda sdasd asda sdasd asdk",
    newMessages: 10,
  },
  {
    uuid: "asegsadahdasdasd",
    username: "Angasdelario232",
    lastMessage:
      "Klk awawawa pasa pacasd asdasd asdasda sasdas dasda sdasd asda sdasd asdk",
    newMessages: 3,
  },
  {
    uuid: "asddsddsasdasd",
    username: "Angelasdasddsdario232",
    lastMessage:
      "Klk awawawa pasa pacasd asdasd asdasda sasdas dasda sdasd asda sdasd asdk",
    newMessages: 3,
  },
  {
    uuid: "afhasdssfdasdasd",
    username: "Angelsadario232",
    lastMessage:
      "Klk awawawa pasa pacasd asdasd asdasda sasdas dasda sdasd asda sdasd asdk",
    newMessages: 3,
  },
  {
    uuid: "asdsdasaasfasfsdasd",
    username: "Anadsgelario232",
    lastMessage:
      "Klk awawawa pasa pacasd asdasd asdasda sasdas dasda sdasd asda sdasd asdk",
    newMessages: 3,
  },
  {
    uuid: "asd33r4r3asdasd",
    username: "Angelaasdrio232",
    lastMessage:
      "Klk awawawa pasa pacasd asdasd asdasda sasdas dasda sdasd asda sdasd asdk",
    newMessages: 3,
  },
  {
    uuid: "asdaasdaasfsdasd",
    username: "Angeasdasdlario232",
    lastMessage:
      "Klk awawawa pasa pacasd asdasd asdasda sasdas dasda sdasd asda sdasd asdk",
    newMessages: 3,
  },
  {
    uuid: "aasdassdasfdfsdasd",
    username: "Anasgelario232",
    lastMessage:
      "Klk awawawa pasa pacasd asdasd asdasda sasdas dasda sdasd asda sdasd asdk",
    newMessages: 3,
  },
  {
    uuid: "a3asdassssfdasdasd",
    username: "Anasdgelario232",
    lastMessage:
      "Klk awawawa pasa pacasd asdasd asdasda sasdas dasda sdasd asda sdasd asdk",
    newMessages: 3,
  },
  {
    uuid: "asdagegesdasd",
    username: "Angelsadsadario232",
    lastMessage:
      "Klk awawawa pasa pacasd asdasd asdasda sasdas dasda sdasd asda sdasd asdk",
    newMessages: 3,
  },
  {
    uuid: "asdaasdwdsdasd",
    username: "asasdagsdd",
    lastMessage:
      "Klk awawawa pasa pacasd asdasd asdasda sasdas dasda sdasd asda sdasd asdk",
    newMessages: 3,
  },
  {
    uuid: "asdfdfdfasdasd",
    username: "Angelaasdrio232",
    lastMessage:
      "Klk awawawa pasa pacasd asdasd asdasda sasdas dasda sdasd asda sdasd asdk",
    newMessages: 3,
  },
  {
    uuid: "asdasasfdasd",
    username: "Angelsdadario232",
    lastMessage:
      "Klk awawawa pasa pacasd asdasd asdasda sasdas dasda sdasd asda sdasd asdk",
    newMessages: 3,
  },
  {
    uuid: "asdash4hasddasd",
    username: "Angelario232",
    lastMessage:
      "Klk awawawa pasa pacasd asdasd asdasda sasdas dasda sdasd asda sdasd asdk",
    newMessages: 3,
  },
];

const Chat = ({ details, navigation, tailwind }) => {
  const { uuid, username, lastMessage, newMessages } = details;

  const openChat = () => {
    navigation.push("Chat", {
      uuid: uuid,
    });
  };

  return (
    <Pressable onPress={openChat}>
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
              source={{ uri: "https://imgur.com/1nj3j.jpeg" }}
              style={tailwind("w-[60] h-[60] rounded-full")}
            />
            {newMessages !== 0 ? (
              <View
                style={[
                  tailwind(
                    "flex flex-col absolute bottom-0 right-0 justify-center items-center"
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
                <View
                  style={tailwind(
                    "flex flex-col justify-center items-center w-[24] h-[24] bg-default rounded-full"
                  )}
                >
                  <Text style={tailwind("text-xs font-semibold")}>
                    {newMessages < 10 ? newMessages : "9+"}
                  </Text>
                </View>
              </View>
            ) : null}
          </View>
          <View style={tailwind("flex flex-col ml-2")}>
            <View style={tailwind("flex flex-row justify-between")}>
              <Text style={tailwind("text-sm font-bold")}>{username}</Text>
              <Text style={tailwind("text-sm font-semibold text-gray-400")}>
                Ayer 3:10 PM
              </Text>
            </View>
            <Text
              style={{
                width: Dimensions.get("window").width - 92,
                marginTop: 3,
              }}
              numberOfLines={2}
            >
              {lastMessage}
            </Text>
          </View>
        </View>
      )}
    </Pressable>
  );
};

const Home = ({ navigation }) => {
  const tailwind = useTailwind();

  const chat = ({ item }) => (
    <Chat details={item} navigation={navigation} tailwind={tailwind} />
  );

  return (
    <SafeAreaView
      style={{
        flex: 1,
        marginTop: StatusBar.currentHeight || 0,
      }}
    >
      <FlatList
        data={chats}
        renderItem={chat}
        keyExtractor={(chat) => chat.uuid}
      />
    </SafeAreaView>
  );
};

export default Home;
