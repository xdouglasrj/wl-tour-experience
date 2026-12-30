import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { bookingMessage, bookingTexts } from "../src/bookingMessage.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const raizProjeto = path.resolve(__dirname, "..");
const distDir = path.join(raizProjeto, "dist");

let verificacoes = 0;

function verificar(valorAtual, valorEsperado, mensagem) {
  assert.equal(valorAtual, valorEsperado, mensagem);
  verificacoes += 1;
}

const exemplos = {
  pt: {
    booking: {
      date: "12 de janeiro de 2027",
      time: "10:00",
      people: "2",
      spoken: bookingTexts.pt.spokenOptions[bookingTexts.pt.spokenDefault],
      format: bookingTexts.pt.formatOptions[0],
      drone: bookingTexts.pt.droneOptions[0],
    },
    esperado: [
      "Olá! Quero reservar o passeio na Rocinha.",
      "Data: 12 de janeiro de 2027",
      "Horário: 10:00",
      "Pessoas: 2",
      "Idioma: português",
      "Formato: compartilhado",
      "Vídeo de drone: não",
    ].join("\n"),
  },
  en: {
    booking: {
      date: "January 12, 2027",
      time: "10:00",
      people: "2",
      spoken: bookingTexts.en.spokenOptions[bookingTexts.en.spokenDefault],
      format: bookingTexts.en.formatOptions[0],
      drone: bookingTexts.en.droneOptions[0],
    },
    esperado: [
      "Hi! I would like to book the Rocinha tour.",
      "Date: January 12, 2027",
      "Start time: 10:00",
      "People: 2",
      "Language: English (by prior arrangement)",
      "Format: shared",
      "Drone video: no",
    ].join("\n"),
  },
  es: {
    booking: {
      date: "12 de enero de 2027",
      time: "10:00",
      people: "2",
      spoken: bookingTexts.es.spokenOptions[bookingTexts.es.spokenDefault],
      format: bookingTexts.es.formatOptions[0],
      drone: bookingTexts.es.droneOptions[0],
    },
    esperado: [
      "¡Hola! Quiero reservar el tour por la Rocinha.",
      "Fecha: 12 de enero de 2027",
      "Horario: 10:00",
      "Personas: 2",
      "Idioma: español",
      "Formato: compartido",
      "Video con dron: no",
    ].join("\n"),
  },
};

for (const [language, exemplo] of Object.entries(exemplos)) {
  verificar(
    bookingMessage(exemplo.booking, language),
    exemplo.esperado,
    `Mensagem em ${language} deve bater com o exemplo`,
  );
}

const falasEsperadas = [
  "Todo muy seguro, muy bonito y recomendado.",
  "Muy bueno, increíble. Wallace es una máquina.",
  "Obrigado vc amigo por tudo ❤️ a experiência com vc foi sem dúvida a melhor de toda a viagem",
  "Obrigado por el tour 💯",
  "Foi top ir na Rocinha. Primeira vez, andando de moto, vc me deu muita segurança. Adoreiiii!!!",
  "Merci beaucoup Wallace ! Tu as été professionnel et je ne manquerai de te recommander à des personnes que je connais ! Merci encore d'avoir réalisé mon rêve !",
];

function textoVisivel(html) {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]*>/g, "")
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");
}

for (const arquivo of ["index.html", "en.html", "es.html"]) {
  const html = readFileSync(path.join(distDir, arquivo), "utf-8");
  const formMatch = html.match(/<form\b[^>]*>[\s\S]*?<\/form>/i);
  verificar(
    Boolean(formMatch),
    true,
    `${arquivo} deve conter um formulário`,
  );

  const formHtml = formMatch[0];
  verificar(
    formHtml.includes('action="https://wa.me/5521995550707"'),
    true,
    `${arquivo} deve ter action apontando para o WhatsApp`,
  );

  const names = [...formHtml.matchAll(/\sname="([^"]*)"/gi)].map(
    (match) => match[1],
  );
  verificar(
    names.length,
    1,
    `${arquivo} deve ter somente um campo com name no formulário`,
  );
  verificar(
    names[0],
    "text",
    `${arquivo} deve ter o único name do formulário igual a text`,
  );

  verificar(
    html.includes("tel:"),
    false,
    `${arquivo} não deve conter link tel:`,
  );

  const depoimentosIndex = html.indexOf('id="depoimentos"');
  const contactIndex = html.indexOf('id="contact"');
  verificar(
    depoimentosIndex !== -1 && contactIndex > depoimentosIndex,
    true,
    `${arquivo} deve ter id="depoimentos" antes de id="contact"`,
  );

  const texto = textoVisivel(html);
  for (const fala of falasEsperadas) {
    verificar(
      texto.includes(fala),
      true,
      `${arquivo} deve conter a fala: ${fala}`,
    );
  }
}

console.log(`OK: ${verificacoes} verificações`);
