import { pages } from "./seo.js";

const supportedLanguages = ["pt", "en", "es"];
const storageKey = "wl-language";
const botPattern = /bot\/|google-inspectiontool/i;

function normalizeLanguage(value) {
  if (typeof value !== "string") {
    return null;
  }
  const base = value.split("-")[0].toLowerCase();
  return supportedLanguages.includes(base) ? base : null;
}

function languageFromPath(pathname) {
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    return "en";
  }
  if (pathname === "/es" || pathname.startsWith("/es/")) {
    return "es";
  }
  if (pathname.startsWith("/blog/")) {
    return "pt";
  }
  return null;
}

export function languageUrl(path) {
  const url = new URL(location.href);
  url.pathname = path;
  if (path === "/") {
    url.searchParams.set("lang", "pt");
  } else {
    url.searchParams.delete("lang");
  }
  return url;
}

export function detectLanguage() {
  const requestedLanguage =
    normalizeLanguage(new URLSearchParams(location.search).get("lang")) ??
    languageFromPath(location.pathname);
  if (requestedLanguage) {
    try {
      localStorage.setItem(storageKey, requestedLanguage);
    } catch {
      // armazenamento bloqueado: o idioma pedido vale mesmo sem gravar
    }
    return requestedLanguage;
  }

  const userAgent = String(navigator.userAgent ?? "");
  if (botPattern.test(userAgent)) {
    return "pt";
  }

  try {
    const storedLanguage = normalizeLanguage(localStorage.getItem(storageKey));
    if (storedLanguage) {
      return storedLanguage;
    }
  } catch {
    // armazenamento bloqueado equivale a não haver escolha guardada
  }

  const deviceLanguage = normalizeLanguage(navigator.language);
  if (deviceLanguage) {
    return deviceLanguage;
  }

  return "en";
}

export function saveLanguage(language) {
  try {
    localStorage.setItem(storageKey, language);
  } catch {
    // armazenamento bloqueado: segue atualizando o endereço
  }

  history.replaceState(history.state, "", languageUrl(pages[language].path));
}
