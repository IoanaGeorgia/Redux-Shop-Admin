import { useState } from "react";
import { useDispatch } from "react-redux";
import { setAuthVals } from "../AuthSlice";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import Loading from "../components/Loading";
import { api } from "../services/apiService";
import { useNavigate } from "react-router-dom";

export default function LogIn() {
  const dispatch = useDispatch();

  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [isVisiblePass, setIsVisiblePass] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState("");

  const [loginVals, setLoginVals] = useState({
    email: "",
    password: "",
  });

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginVals((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (!loginVals.email || !loginVals.password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }
    setErrorMessage("");
    loginCall();
  };

  const loginCall = async () => {
    try {
      setIsLoading(true);
      const response = await api.post(`/api/admin/login`, loginVals, {}, true);
      const computedData = response.data || response;

      if (computedData) {
        const userData = computedData.user || computedData;
        console.log("User data received:", userData);
        dispatch(setAuthVals(userData));
        navigate("/");
      }
      setIsLoading(false);
      setIsSuccess("You have successfully logged in");
    } catch (e) {
      setIsLoading(false);
      setErrorMessage(
        e.message || "An unexpected error occurred. Please try again."
      );
    }
  };

  return (
    <main>
      <div className="login">
        <form onSubmit={handleLogin} className="container">
          <p className="subtitle">Log In</p>

          <div className="input-group">
            <p>Email:</p>
            <input
              type="email"
              placeholder="Enter email"
              name="email"
              value={loginVals.email}
              onChange={handleLoginChange}
            />
          </div>

          <div className="input-group">
            <p>Password:</p>
            <div className="input-span">
              <input
                type={isVisiblePass ? "text" : "password"}
                placeholder="Enter password"
                name="password"
                value={loginVals.password}
                onChange={handleLoginChange}
              />
              <span
                role="button"
                tabIndex={0}
                onClick={() => setIsVisiblePass((prev) => !prev)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setIsVisiblePass((prev) => !prev);
                  }
                }}
                aria-label={isVisiblePass ? "Hide password" : "Show password"}
                aria-pressed={isVisiblePass}
                style={{ cursor: "pointer", display: "inline-flex", alignItems: "center" }}
              >
                {isVisiblePass ? <VisibilityOffIcon /> : <VisibilityIcon />}
              </span>
            </div>
          </div>

          {errorMessage && <p className="form-error">{errorMessage}</p>}
          {isSuccess && <p className="form-success">{isSuccess}</p>}

          {isLoading && <Loading size="sm" />}
          <button type="submit">Log In</button>
        </form>
      </div>
    </main>
  );
}