import { useState } from "react";
import { Routes, Route, Navigate } from "react-router";
import Header from "./components/Header.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ChaletsPage from "./pages/ChaletsPage.jsx";
import ChaletPage from "./pages/ChaletPage.jsx";
import MyRequestsPage from "./pages/MyRequestsPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

function App() {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user"))
  );

  function logIn(session) {
    localStorage.setItem("token", session.token);
    localStorage.setItem("user", JSON.stringify(session.user));
    setUser(session.user);
  }

  function logOut() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }

  return (
    <main>
      <Header user={user} onLogOut={logOut} />
      <Routes>
        <Route path="/" element={<HomePage user={user} />} />
        <Route path="/login" element={<LoginPage onLogIn={logIn} />} />
        <Route path="/register" element={<RegisterPage onLogIn={logIn} />} />
        <Route path="/chalets" element={user ? <ChaletsPage user={user} /> : <Navigate to="/login" />} />
        <Route path="/chalets/:id" element={user ? <ChaletPage user={user} /> : <Navigate to="/login" />} />
        <Route path="/my-requests" element={user ? <MyRequestsPage /> : <Navigate to="/login" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </main>
  );
}

export default App;
