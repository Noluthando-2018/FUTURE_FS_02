import { useState } from "react";
import Dashboard from "./Dashboard";
import Login from "./Login";

function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("token"));

  return loggedIn ? (
    <Dashboard onLogout={() => {
      localStorage.removeItem("token");
      setLoggedIn(false);
    }} />
  ) : (
    <Login onLogin={() => setLoggedIn(true)} />
  );
}

export default App;