import React from "react";
import { hydrateRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

const initialLanguage = document.documentElement.lang.split("-")[0];
const postSection = document.getElementById("post");
const root = hydrateRoot(
  document.getElementById("root"),
  React.createElement(
    React.StrictMode,
    null,
    React.createElement(App, {
      initialLanguage,
      postId: postSection?.dataset.post,
      articleHtml: postSection?.querySelector(".post-body")?.innerHTML,
    }),
  ),
);
