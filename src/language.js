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

export function detectLanguage() {
  const linkLanguage = normalizeLanguage(new URLSearchParams(location.search).get("lang"));
  if (linkLanguage) {
    try {
      localStorage.setItem(storageKey, linkLanguage);
    } catch {
      // armazenamento bloqueado: o idioma do link vale mesmo sem gravar
    }
    return linkLanguage;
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

  const url = new URL(location.href);
  if (url.searchParams.has("lang") && url.searchParams.get("lang") !== language) {
    url.searchParams.set("lang", language);
    history.replaceState(history.state, "", url);
  }
}
