import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { language } from "./i18n.js";
import "./index.css";

document.documentElement.lang = language;

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
