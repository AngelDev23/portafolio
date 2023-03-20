import { Provider } from "react-redux";
import { useStore } from "./src/store/store";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { getHeaderTitle } from "@react-navigation/elements";
import "react-native-gesture-handler";
import { TailwindProvider } from "tailwind-rn";
import utilities from "./tailwind.json";
import AppLoading from "expo-app-loading";
import Header from "./src/components/layout/Header";
import TabBar from "./src/components/layout/TabBar";
import Home from "./src/screens/home/Home";
import Rooms from "./src/screens/home/Rooms";
import Profile from "./src/screens/profile/Profile";
import Configuration from "./src/screens/profile/Configuration";
import {
  useFonts,
  Ubuntu_400Regular,
  Ubuntu_500Medium,
  Ubuntu_700Bold,
} from "@expo-google-fonts/ubuntu";

const Tab = createBottomTabNavigator();

const App = () => {
  const store = useStore({});
  const [fontsLoaded] = useFonts({
    Ubuntu_400Regular,
    Ubuntu_500Medium,
    Ubuntu_700Bold,
  });

  if (!fontsLoaded) {
    return <AppLoading />;
  }

  return (
    <Provider store={store}>
      <NavigationContainer initialRouteName="Inicio">
        <TailwindProvider utilities={utilities}>
          <Tab.Navigator
            initialRouteName="Home"
            tabBar={(props) => <TabBar {...props} />}
            screenOptions={{
              header: ({ route, options }) => {
                const title = getHeaderTitle(options, route.name);
                return <Header title={title} name={route.name} />;
              },
            }}
          >
            <Tab.Screen
              name="Home"
              component={Home}
              options={{
                title: "Inicio",
              }}
            />
            <Tab.Screen
              name="Rooms"
              component={Rooms}
              options={{
                title: "Salas",
              }}
            />
            <Tab.Screen
              name="Profile"
              component={Profile}
              options={{
                title: "Perfil",
              }}
            />
            <Tab.Screen
              name="Configuration"
              component={Configuration}
              options={{
                title: "Configuracion",
              }}
            />
          </Tab.Navigator>
        </TailwindProvider>
      </NavigationContainer>
    </Provider>
  );
};

export default App;
