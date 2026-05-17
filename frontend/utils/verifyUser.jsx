import React from "react";
import { Outlet, Navigate } from "react-router-dom";
import { useAuthStore } from "../src/stores/authStore";

const VerifyUser = () => {
    const authUser = useAuthStore((state) => state.authUser);

    return authUser ? <Outlet /> : <Navigate to="/login" replace />;
};

export default VerifyUser;