import RoutesManager from "./setup/routes-manager/routes-manager.js";
import { AuthProvider } from "./setup/app-context-manager/AuthContext.js";
import { BrowserRouter } from "react-router-dom";

function App() {
  return (
    <BrowserRouter>
        <RoutesManager />
    </BrowserRouter>
  );
}

export default App;