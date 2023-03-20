import { Provider } from "react-redux";
import { useStore } from "../store/store";
import ObsideApp from "../components/layout/ObsideApp";
import "@fontsource/ubuntu";
import "../styles/globals.css";

const App = ({ Component, pageProps }) => {
  const store = useStore(pageProps.initialReduxState);

  return (
    <Provider store={store}>
      <ObsideApp>
        <Component {...pageProps} />
      </ObsideApp>
    </Provider>
  );
};

export default App;
