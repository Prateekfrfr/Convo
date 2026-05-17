import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import Login from "./Login.jsx";
import OTPVerification from "./OTPVerification.jsx";
import Home from "../Home/home.jsx";

import { useAuthStore } from "./stores/authStore.js";
import { useEffect } from "react";
import { useSocketStore } from "./stores/socketStore.js";

function App() {

  const authUser = useAuthStore((state) => state.authUser);
  const loading = useAuthStore((state) => state.loading);
  const initializeSocket = useSocketStore((state) => state.initializeSocket);
  const closeSocket = useSocketStore((state) => state.closeSocket);

  useEffect(() => {
    if (authUser) {
      initializeSocket();
    } else {
      closeSocket();
    }
  }, [authUser, initializeSocket, closeSocket]);

  if (loading) {
    return (
      <div style={{
        width: "100%",
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #16213e 100%)"
      }}>
        <div style={{
          fontSize: 18,
          color: "white"
        }}>
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen flex items-center justify-center">

      <Routes>

        {/* HOME ROUTE */}
        <Route
          path="/"
          element={
            authUser ? <Home /> : <Navigate to="/login" />
          }
        />

        {/* LOGIN ROUTE */}
        <Route
          path="/login"
          element={
            authUser ? <Navigate to="/" /> : <Login />
          }
        />

        {/* OTP VERIFICATION ROUTE */}
        <Route
          path="/verify-otp"
          element={
            <OTPVerification />
          }
        />

      </Routes>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        theme="dark"
      />

    </div>
  );
}

export default App;