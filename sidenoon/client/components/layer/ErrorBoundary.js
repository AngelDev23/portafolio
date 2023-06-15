import { Component } from "react";
import { logError } from "../../api/logs";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
  }

  async componentDidCatch(_, errorInfo) {
    await logError(JSON.stringify(errorInfo));
  }
  render() {
    return this.props.children;
  }
}

export default ErrorBoundary;
