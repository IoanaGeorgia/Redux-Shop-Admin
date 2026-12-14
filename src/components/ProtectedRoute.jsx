import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import { selectIsAuthenticated } from "../AuthSlice";
import {useEffect} from "react";

export default function ProtectedRoute() {
  const isAuthenticated = useSelector(selectIsAuthenticated);

  useEffect(() => {
    console.log("ProtectedRoute: isAuthenticated =", isAuthenticated);
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}