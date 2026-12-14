import * as React from "react";
import * as ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./styles/index.css";
import store from './store'
import { Provider } from "react-redux";
import LandingPage from "./views/LandingPage";
import LogIn from "./views/LogIn";
import Home from "./views/Home";
import Users from "./views/Users";
import Orders from "./views/Orders";
import BackendUsers from "./views/BackendUsers";
import ProtectedRoute from "./components/ProtectedRoute";
import Products from "./views/Products";
import ProductPage from "./views/ProductPage";
import Vouchers from "./views/Vouchers";
import Contacts from "./views/ContactSubmissions";


import { GlobalModalProvider } from "./components/GlobalModalProvider";

const router = createBrowserRouter([
  {
    element: <Home />,
    children: [
      { path: "/login", element: <LogIn /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/", element: <LandingPage /> },
          { path: "/backend-users", element: <BackendUsers /> },
          { path: "/users", element: <Users /> },
          { path: "/products", element: <Products />},
          { path: "/addProduct", element: <ProductPage />},
          { path: "/editProduct/:id", element: <ProductPage />},
          { path: "/orders", element: <Orders /> },
          { path:"/vouchers", element: <Vouchers />},
          { path:"/contact-submissions", element:<Contacts />}
        ],
      },
    ],
  },
], {
  basename: import.meta.env.DEV ? "/" : "/Redux-Shop"
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <GlobalModalProvider>
        <RouterProvider router={router} />
      </GlobalModalProvider>
    </Provider>
  </React.StrictMode>
);