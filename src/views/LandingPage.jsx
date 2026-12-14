import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "../styles/index.css";
import { selectCurrentUser } from "../AuthSlice";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import Loading from "../components/Loading";
import { api } from "../services/apiService";
import { useNavigate } from "react-router-dom";
import { logout } from "../AuthSlice";

function LandingPage() {

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector(selectCurrentUser);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [info, setInfo] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    role: "",
  });

  useEffect(() => {
    if (user) {
      setInfo({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
        role: user.role || "",
      });
    }
  }, [user]);

  const logoutUser = async () => {
    setErrorMessage("");
    try {
      setIsLoading(true);
      await api.get(`/api/auth/logout`, {}, {}, true);
      dispatch(logout());
      setIsLoading(false);
      setErrorMessage("");
      navigate("/login");
    } catch (e) {
      setIsLoading(false);
      setErrorMessage("An unexpected error occurred. Please try again.");
    }
  };


  return (
    <main className="landing">
      <div className="userInfo container">
        <p className="subtitle">User information:</p>
        <p>
          Name: {info.firstName} {info.lastName}
        </p>
        <p>Email: {info.email}</p>
        <p>Phone: {info.phone}</p>
        <p>Role: {info.role}</p>

        <button className="smallButton" onClick={() => logoutUser()}>Logout</button>
        {isLoading && <Loading size="sm" />}
        {errorMessage && <p className="form-error">{errorMessage}</p>}

      </div>

      <div className="navigation container">
        <p className="subtitle">Actions (edit, modify, delete):</p>
        <div className="menu wrapper">
          <Link to="/backend-users">Backend users</Link>
          <Link to="/users">Users</Link>
          <Link to="/products">Products</Link>
          <Link to="/orders">Orders</Link>
          <Link to="/vouchers">Vouchers</Link>
          <Link to="/contact-submissions">Contact submissions</Link>
        </div>
      </div>
    </main>
  );
}

export default LandingPage;
