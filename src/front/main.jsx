
import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";

import "./styles/theme.scss";
import "bootstrap-icons/font/bootstrap-icons.css";

import { router } from "./routes";
import { StoreProvider } from "./hooks/useGlobalReducer";
import BackendURLWarning from "./components/BackendURLWarning";

function Main() {
    if (!import.meta.env.VITE_BACKEND_URL) return <BackendURLWarning />;

    return (
        <React.StrictMode>
            <StoreProvider>
                <RouterProvider router={router} />
            </StoreProvider>
        </React.StrictMode>
    );
}

ReactDOM.createRoot(document.getElementById("root")).render(<Main />);
