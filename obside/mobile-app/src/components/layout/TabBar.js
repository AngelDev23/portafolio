import { View, Pressable } from "react-native";
import { useTailwind } from "tailwind-rn";
import { Feather } from "@expo/vector-icons";

const TabBar = ({ state, descriptors, navigation }) => {
  const tailwind = useTailwind();

  return (
    <View
      style={[
        tailwind(
          "flex flex-row justify-between items-center px-5 py-3 bg-white"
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
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate({ name: route.name, merge: true });
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: "tabLongPress",
            target: route.key,
          });
        };

        return (
          <Pressable
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            testID={options.tabBarTestID}
            onPress={onPress}
            onLongPress={onLongPress}
            key={index}
          >
            {
              {
                Home: (
                  <Feather
                    name="home"
                    size={28}
                    color={!isFocused ? "black" : "#36bfeb"}
                  />
                ),
                Rooms: (
                  <Feather
                    name="archive"
                    size={28}
                    color={!isFocused ? "black" : "#36bfeb"}
                  />
                ),
                Profile: (
                  <Feather
                    name="user"
                    size={28}
                    color={!isFocused ? "black" : "#36bfeb"}
                  />
                ),
                Configuration: (
                  <Feather
                    name="globe"
                    size={28}
                    color={!isFocused ? "black" : "#36bfeb"}
                  />
                ),
              }[route.name]
            }
          </Pressable>
        );
      })}
    </View>
  );
};

export default TabBar;
