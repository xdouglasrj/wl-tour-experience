import React from "react";
import { renderToString } from "react-dom/server";
import App, { faqByLanguage, routeByLanguage } from "./App";
import { blogTexts, formatPostDate } from "./Blog";

export { blogTexts, faqByLanguage, formatPostDate, routeByLanguage };

export default function render(initialLanguage = "pt", postId, articleHtml) {
  const app = renderToString(
    React.createElement(App, { initialLanguage, postId, articleHtml }),
  );
  return app;
}
