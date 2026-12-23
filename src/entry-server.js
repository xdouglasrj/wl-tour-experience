import React from "react";
import { renderToString } from "react-dom/server";
import App, { faqByLanguage, routeByLanguage } from "./App";

export { faqByLanguage, routeByLanguage };

export default function render(initialLanguage = "pt") {
  const app = renderToString(
    React.createElement(App, { initialLanguage }),
  );
  return app;
}
