import { useLocation, useNavigate } from "react-router-dom";

const HIDDEN_BACK_ROUTES = ["/", "/login", "/register"];

const Header = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const normalizedPath =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;

  const showBackButton = !HIDDEN_BACK_ROUTES.includes(normalizedPath.toLowerCase());

  return (
    <header>
      <div className="header-actions">
        {showBackButton && (
          <button onClick={() => navigate(-1)} className="header-btn">
            ← Back
          </button>
        )}
        <button onClick={() => navigate("/")} className="header-btn">
          Home
        </button>
      </div>

      <h1>CasaFashion Admin Panel</h1>
    </header>
  );
};

export default Header;