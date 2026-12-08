import { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/layouts/Navbar";
import Footer from "./components/layouts/Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotesPath from "./pages/NotesPath";
import AuthRequired from "./pages/AuthRequired";
import DownloadPage from "./pages/DownloadPage";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./services/firebase";

const MainLayout = ({ children }) => (
  <div className="min-h-screen flex flex-col justify-between bg-emerald-50/20">
    <Navbar />
    <main className="flex-grow w-full">{children}</main>
    <Footer />
  </div>
);

const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const [isValid, setIsValid] = useState(null);

  useEffect(() => {
    return onAuthStateChanged(auth, (user) => setIsValid(Boolean(user?.emailVerified)));
  }, []);

  if (isValid === null) return <div className="min-h-screen bg-[#a3e6cd]" />;
  return isValid ? children : <Navigate to="/auth-required" replace state={{ from: location.pathname }} />;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            <MainLayout>
              <Home />
            </MainLayout>
          }
        />
        <Route
          path="/home"
          element={
            <MainLayout>
              <Home />
            </MainLayout>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/auth-required" element={<AuthRequired />} />
        <Route path="/download" element={<MainLayout><DownloadPage /></MainLayout>} />
        <Route
          path="/notes-path"
          element={
            <ProtectedRoute>
              <MainLayout>
                <NotesPath />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route path="/NotesPath" element={<Navigate to="/notes-path" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
