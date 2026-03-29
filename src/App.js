import RoutesManager from "./setup/routes-manager/routes-manager.js";
import { AuthProvider } from "./setup/app-context-manager/AuthContext.js";

function App() {
  return (
    <AuthProvider>
      <RoutesManager />
    </AuthProvider>
  );
}

export default App;