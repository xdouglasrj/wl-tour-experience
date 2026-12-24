import assert from "node:assert/strict";

import { detectLanguage, languageUrl, saveLanguage } from "../src/language.js";

const googlebot =
  "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const googleInspectionTool =
  "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36 (compatible; Google-InspectionTool/1.0)";
const bingbot =
  "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/140.0.0.0 Safari/537.36";
const adsbot =
  "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36 (compatible; AdsBot-Google-Mobile; +http://www.google.com/mobile/adsbot.html)";
const cubot =
  "Mozilla/5.0 (Linux; Android 10; CUBOT X20 PRO Build/QP1A.190711.020; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36";
const celularComum =
  "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36";
const enderecoPadrao = "https://www.wlfavelatour.com.br/";

let verificacoes = 0;

function verificar(valorAtual, valorEsperado, mensagem) {
  assert.equal(valorAtual, valorEsperado, mensagem);
  verificacoes += 1;
}

function prepararNavegador({
  endereco = enderecoPadrao,
  idioma = "en-US",
  identificacao = celularComum,
  idiomas = [],
  guardado,
  armazenamento = new Map(),
  bloqueado = false,
} = {}) {
  if (guardado !== undefined) {
    armazenamento.set("wl-language", guardado);
  }

  const navegador = {
    userAgent: identificacao,
    language: idioma,
    languages: idiomas,
  };
  Object.defineProperty(globalThis, "navigator", {
    value: navegador,
    configurable: true,
  });

  if (bloqueado) {
    Object.defineProperty(globalThis, "localStorage", {
      get() {
        throw new Error("bloqueado");
      },
      configurable: true,
    });
  } else {
    Object.defineProperty(globalThis, "localStorage", {
      value: {
        getItem(chave) {
          return armazenamento.has(chave) ? armazenamento.get(chave) : null;
        },
        setItem(chave, valor) {
          armazenamento.set(chave, valor);
        },
      },
      configurable: true,
    });
  }

  const enderecoFalso = new URL(endereco);
  Object.defineProperty(globalThis, "location", {
    value: enderecoFalso,
    configurable: true,
  });
  Object.defineProperty(globalThis, "history", {
    value: {
      state: null,
      replaceState(state, title, url) {
        Object.defineProperty(globalThis, "location", {
          value: new URL(String(url), enderecoFalso),
          configurable: true,
        });
      },
    },
    configurable: true,
  });

  return armazenamento;
}

function verificarIdioma(configuracao, esperado, mensagem) {
  prepararNavegador(configuracao);
  verificar(detectLanguage(), esperado, mensagem);
}

verificarIdioma({ idioma: "pt-BR" }, "pt", "Aparelho em pt-BR deve abrir em português");
verificarIdioma({ idioma: "pt-PT" }, "pt", "Aparelho em pt-PT deve abrir em português");
verificarIdioma({ idioma: "en-GB" }, "en", "Aparelho em en-GB deve abrir em inglês");
verificarIdioma({ idioma: "es-AR" }, "es", "Aparelho em es-AR deve abrir em espanhol");
verificarIdioma({ idioma: "es-419" }, "es", "Aparelho em es-419 deve abrir em espanhol");
verificarIdioma({ idioma: "ES-MX" }, "es", "Aparelho em ES-MX maiúsculo deve abrir em espanhol");
verificarIdioma({ idioma: "es" }, "es", "Aparelho em es sem região deve abrir em espanhol");
verificarIdioma({ idioma: "fr-FR" }, "en", "Aparelho em fr-FR deve abrir em inglês");
verificarIdioma({ idioma: "de" }, "en", "Aparelho em de deve abrir em inglês");
prepararNavegador();
globalThis.navigator.language = undefined;
verificar(
  detectLanguage(),
  "en",
  "navigator.language indefinido deve abrir em inglês"
);
verificarIdioma({ idioma: "" }, "en", "navigator.language vazio deve abrir em inglês");
verificarIdioma(
  { idioma: "fr-FR", idiomas: ["fr-FR", "pt-BR"] },
  "en",
  "navigator.languages não deve ser usado no lugar de navigator.language"
);
verificarIdioma(
  { idioma: "en-US", guardado: "pt" },
  "pt",
  "Escolha guardada pt deve vencer aparelho en-US"
);
verificarIdioma(
  { idioma: "pt-BR", guardado: "es" },
  "es",
  "Escolha guardada es deve vencer aparelho pt-BR"
);
verificarIdioma(
  { idioma: "es-ES", guardado: "xx" },
  "es",
  "Valor guardado inválido deve ser ignorado"
);

prepararNavegador({ idioma: "en-US" });
const armazenamentoSemGravacao = globalThis.localStorage;
detectLanguage();
verificar(
  armazenamentoSemGravacao.getItem("wl-language"),
  null,
  "Detectar pelo aparelho não deve gravar escolha"
);

prepararNavegador({ idioma: "en-US" });
saveLanguage("es");
verificar(
  detectLanguage(),
  "es",
  "Idioma salvo por saveLanguage deve ser detectado depois"
);

prepararNavegador({ idioma: "es-ES", bloqueado: true });
verificar(
  detectLanguage(),
  "es",
  "Armazenamento bloqueado deve usar idioma do aparelho sem lançar erro"
);

prepararNavegador({ idioma: "en-US", bloqueado: true });
let lancouErroAoSave = false;
try {
  saveLanguage("en");
} catch {
  lancouErroAoSave = true;
}
verificar(lancouErroAoSave, false, "saveLanguage com armazenamento bloqueado não deve lançar erro");

verificarIdioma({ idioma: "en-US", identificacao: googlebot }, "pt", "Googlebot deve abrir em português");
verificarIdioma(
  { idioma: "en-US", identificacao: googlebot, guardado: "en" },
  "pt",
  "Googlebot deve abrir em português mesmo com escolha guardada"
);
verificarIdioma(
  { idioma: "en-US", identificacao: googleInspectionTool },
  "pt",
  "Google-InspectionTool deve abrir em português"
);
verificarIdioma({ idioma: "en-US", identificacao: bingbot }, "pt", "bingbot deve abrir em português");
verificarIdioma({ idioma: "en-US", identificacao: adsbot }, "en", "AdsBot deve usar idioma do aparelho");
verificarIdioma({ idioma: "es-ES", identificacao: cubot }, "es", "Celular Cubot não é robô");

verificarIdioma(
  { endereco: `${enderecoPadrao}?lang=es`, idioma: "pt-BR" },
  "es",
  "Link com lang=es deve vencer aparelho pt-BR"
);
verificarIdioma(
  { endereco: `${enderecoPadrao}?lang=pt`, idioma: "en-US" },
  "pt",
  "Link com lang=pt deve vencer aparelho en-US"
);
verificarIdioma(
  { endereco: `${enderecoPadrao}?lang=en`, idioma: "es-ES" },
  "en",
  "Link com lang=en deve vencer aparelho es-ES"
);
verificarIdioma(
  { endereco: `${enderecoPadrao}?lang=ES`, idioma: "pt-BR" },
  "es",
  "Link com lang em maiúsculas deve ser aceito"
);
verificarIdioma(
  { endereco: `${enderecoPadrao}?lang=es-AR`, idioma: "pt-BR" },
  "es",
  "Link com região deve usar só a parte antes do hífen"
);
verificarIdioma(
  { endereco: `${enderecoPadrao}?lang=xx`, idioma: "pt-BR" },
  "pt",
  "Link com lang inválido deve ser ignorado"
);
verificarIdioma(
  { endereco: `${enderecoPadrao}?lang=`, idioma: "pt-BR" },
  "pt",
  "Link com lang vazio deve ser ignorado"
);
verificarIdioma(
  { endereco: `${enderecoPadrao}?lang=es`, idioma: "pt-BR", guardado: "pt" },
  "es",
  "Link lang=es deve vencer escolha guardada"
);

const armazenamentoDoLink = prepararNavegador({
  endereco: `${enderecoPadrao}?lang=es`,
  idioma: "pt-BR",
});
verificar(detectLanguage(), "es", "Primeiro acesso por lang=es deve abrir em espanhol");
prepararNavegador({ idioma: "pt-BR", armazenamento: armazenamentoDoLink });
verificar(
  detectLanguage(),
  "es",
  "Escolha gravada pelo link deve valer sem o parâmetro"
);

prepararNavegador({
  endereco: `${enderecoPadrao}?lang=es`,
  idioma: "pt-BR",
  bloqueado: true,
});
verificar(
  detectLanguage(),
  "es",
  "Link lang=es com armazenamento bloqueado deve abrir em espanhol"
);

verificarIdioma(
  { endereco: `${enderecoPadrao}?lang=es`, idioma: "en-US", identificacao: googlebot },
  "es",
  "Link lang=es deve vencer Googlebot"
);
verificarIdioma(
  { endereco: `${enderecoPadrao}?lang=es`, idioma: "pt-BR", identificacao: adsbot },
  "es",
  "Link lang=es deve vencer AdsBot"
);

prepararNavegador({
  endereco: `${enderecoPadrao}?utm_source=meta&lang=es&gclid=abc123#route`,
  idioma: "pt-BR",
});
detectLanguage();
verificar(
  globalThis.location.href,
  "https://www.wlfavelatour.com.br/?utm_source=meta&lang=es&gclid=abc123#route",
  "detectLanguage não deve alterar o endereço"
);

prepararNavegador({
  endereco: `${enderecoPadrao}?lang=es`,
  idioma: "pt-BR",
});
verificar(detectLanguage(), "es", "Link lang=es deve abrir em espanhol antes da troca");
saveLanguage("en");
verificar(detectLanguage(), "en", "Troca salva deve vencer link lang=es ao recarregar");

prepararNavegador({
  endereco: `${enderecoPadrao}?lang=es`,
  idioma: "pt-BR",
  bloqueado: true,
});
verificar(detectLanguage(), "es", "Link lang=es deve abrir em espanhol com armazenamento bloqueado");
saveLanguage("en");
verificar(
  detectLanguage(),
  "en",
  "Troca salva deve vencer link lang=es mesmo com armazenamento bloqueado"
);

verificarIdioma(
  { endereco: `${enderecoPadrao}en`, idioma: "pt-BR" },
  "en",
  "O endereço /en deve vencer aparelho pt-BR"
);
verificarIdioma(
  { endereco: `${enderecoPadrao}es`, idioma: "en-US" },
  "es",
  "O endereço /es deve vencer aparelho en-US"
);
verificarIdioma(
  { endereco: `${enderecoPadrao}en/`, idioma: "pt-BR" },
  "en",
  "O endereço /en/ com barra no fim deve valer"
);
verificarIdioma(
  { endereco: `${enderecoPadrao}es`, idioma: "en-US", guardado: "pt" },
  "es",
  "O endereço /es deve vencer escolha guardada pt"
);

const armazenamentoDoEndereco = prepararNavegador({
  endereco: `${enderecoPadrao}es`,
  idioma: "en-US",
});
verificar(detectLanguage(), "es", "O endereço /es deve abrir em espanhol");
prepararNavegador({ idioma: "en-US", armazenamento: armazenamentoDoEndereco });
verificar(
  detectLanguage(),
  "es",
  "Escolha gravada pelo endereço /es deve valer sem o caminho"
);

verificarIdioma(
  { endereco: `${enderecoPadrao}en`, idioma: "pt-BR", identificacao: googlebot },
  "en",
  "O endereço /en deve abrir em inglês para o Googlebot"
);
verificarIdioma(
  { endereco: `${enderecoPadrao}en?lang=es`, idioma: "pt-BR" },
  "es",
  "Link lang=es deve vencer o endereço /en"
);
verificarIdioma(
  { endereco: `${enderecoPadrao}english`, idioma: "pt-BR" },
  "pt",
  "O endereço /english não deve valer como idioma"
);
verificarIdioma(
  { endereco: `${enderecoPadrao}estado`, idioma: "en-US" },
  "en",
  "O endereço /estado não deve valer como espanhol"
);

prepararNavegador({
  endereco: `${enderecoPadrao}en?utm_source=meta#faq`,
  idioma: "en-US",
});
saveLanguage("pt");
verificar(
  globalThis.location.href,
  "https://www.wlfavelatour.com.br/?utm_source=meta&lang=pt#faq",
  "saveLanguage para pt deve usar / com lang=pt e manter os outros parâmetros e o trecho após #"
);

prepararNavegador({
  endereco: `${enderecoPadrao}en?utm_source=meta#faq`,
  idioma: "en-US",
  bloqueado: true,
});
saveLanguage("pt");
const enderecoAposTrocaParaPt = globalThis.location.href;
prepararNavegador({
  endereco: enderecoAposTrocaParaPt,
  idioma: "en-US",
  bloqueado: true,
});
verificar(
  detectLanguage(),
  "pt",
  "Troca para pt com armazenamento bloqueado deve continuar em português ao recarregar em aparelho en-US"
);

prepararNavegador({
  endereco: `${enderecoPadrao}en`,
  idioma: "en-US",
});
saveLanguage("es");
verificar(
  globalThis.location.href,
  "https://www.wlfavelatour.com.br/es",
  "Trocar de /en para es deve usar o endereço /es"
);

prepararNavegador({
  endereco: `${enderecoPadrao}?utm_source=meta&lang=es&gclid=abc123#route`,
  idioma: "pt-BR",
});
saveLanguage("en");
verificar(
  globalThis.location.href,
  "https://www.wlfavelatour.com.br/en?utm_source=meta&gclid=abc123#route",
  "saveLanguage deve usar /en, remover lang e manter os outros parâmetros e o trecho após #"
);

prepararNavegador({
  endereco: `${enderecoPadrao}?utm_source=meta`,
  idioma: "pt-BR",
});
saveLanguage("en");
verificar(
  globalThis.location.href,
  "https://www.wlfavelatour.com.br/en?utm_source=meta",
  "saveLanguage deve usar /en e manter os outros parâmetros"
);

verificarIdioma(
  { endereco: `${enderecoPadrao}blog/rocinha-e-perigosa`, idioma: "en-US" },
  "pt",
  "O endereço /blog/rocinha-e-perigosa deve abrir em português"
);
verificarIdioma(
  { endereco: `${enderecoPadrao}en/blog/is-rocinha-safe`, idioma: "pt-BR" },
  "en",
  "O endereço /en/blog/is-rocinha-safe deve abrir em inglês"
);
verificarIdioma(
  { endereco: `${enderecoPadrao}es/blog/tasa-de-turismo-rio/`, idioma: "en-US" },
  "es",
  "O endereço /es/blog/tasa-de-turismo-rio/ com barra no fim deve abrir em espanhol"
);
verificarIdioma(
  { endereco: `${enderecoPadrao}blog/rocinha-e-perigosa?lang=es`, idioma: "en-US" },
  "es",
  "Link lang=es deve vencer o endereço da matéria"
);
verificarIdioma(
  { endereco: `${enderecoPadrao}blogueiro`, idioma: "en-US" },
  "en",
  "O endereço /blogueiro não deve valer como matéria em português"
);

prepararNavegador({
  endereco: `${enderecoPadrao}blog/rocinha-e-perigosa?lang=es&utm_source=meta#post`,
  idioma: "en-US",
});
verificar(
  languageUrl("/es/blog/es-peligrosa-la-rocinha").href,
  "https://www.wlfavelatour.com.br/es/blog/es-peligrosa-la-rocinha?utm_source=meta#post",
  "languageUrl deve usar o endereço da matéria em espanhol, manter utm_source e o trecho após #"
);

console.log(`OK: ${verificacoes} verificações`);
