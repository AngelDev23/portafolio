import { Provider } from "react-redux";
import { useStore } from "../store/store";
import AltfastApp from "../components/AltfastApp";
import "../styles/globals.css";

const App = ({ Component, pageProps }) => {
  const store = useStore(pageProps.initialReduxState);

  return (
    <Provider store={store}>
      <AltfastApp>
        <Component {...pageProps} />
      </AltfastApp>
    </Provider>
  );
};

export default App;
