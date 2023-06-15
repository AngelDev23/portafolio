import { Provider } from "react-redux";
import { useStore } from "../store/store";
import SidenoonApp from "../components/layer/SidenoonApp";
import ErrorBoundary from "../components/layer/ErrorBoundary";
import "../styles/globals.css";

const App = ({ Component, pageProps }) => {
  const store = useStore(pageProps.initialReduxState);

  return (
    <Provider store={store}>
      <SidenoonApp>
        <ErrorBoundary>
          <Component {...pageProps} />
        </ErrorBoundary>
      </SidenoonApp>
    </Provider>
  );
};

export default App;
