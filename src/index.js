import React from "react";
import { hydrateRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

const initialLanguage = document.documentElement.lang.split("-")[0];
const root = hydrateRoot(
  document.getElementById("root"),
  React.createElement(
    React.StrictMode,
    null,
    React.createElement(App, { initialLanguage }),
  ),
);
