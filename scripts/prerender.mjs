import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { basename, dirname, join, resolve } from "path";
import { pages, siteUrl } from "../src/seo.js";
import { tourPages, tourUpdated } from "../src/tour.js";
import { markdownToHtml } from "./markdown.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const distDir = resolve(__dirname, "..", "dist");
const distSsrDir = resolve(__dirname, "..", "dist-ssr");
const publicMdDir = resolve(__dirname, "..", "public", "md");
const blogDir = resolve(__dirname, "..", "src", "blog");
const posts = JSON.parse(
  readFileSync(resolve(blogDir, "posts.json"), "utf-8"),
);
const templatePath = join(distDir, "index.html");
const ssrBundlePath = join(distSsrDir, "entry-server.js");

function pageUrl(page) {
  return `${siteUrl}${page.path}`;
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

function buildHead(
  page,
  alternates = Object.values(pages),
  xDefaultPath = pages.pt.path,
) {
  const url = pageUrl(page);
  const alternateLinks = alternates.map(
    (item) =>
      `<link rel="alternate" hreflang="${escapeHtml(item.htmlLang)}" href="${escapeHtml(pageUrl(item))}" />`,
  );
  const tags = [
    `<title>${escapeHtml(page.title)}</title>`,
    `<meta name="description" content="${escapeHtml(page.description)}" />`,
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    ...alternateLinks,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(`${siteUrl}${xDefaultPath}`)}" />`,
    `<link rel="alternate" type="text/markdown" href="${escapeHtml(`${siteUrl}${page.markdown}`)}" />`,
    `<meta property="og:title" content="${escapeHtml(page.shareTitle)}" />`,
    `<meta property="og:description" content="${escapeHtml(page.shareDescription)}" />`,
    `<meta property="og:url" content="${escapeHtml(url)}" />`,
    `<meta property="og:locale" content="${escapeHtml(page.locale)}" />`,
  ];
  return tags.join("\n    ");
}

function buildStructuredData(baseData, page, faqs, stops, blogPosting) {
  const data = JSON.parse(JSON.stringify(baseData));
  const url = pageUrl(page);
  for (const node of data["@graph"]) {
    if (Array.isArray(node["@type"]) && node["@type"].includes("Organization")) {
      node.description = page.organizationDescription;
    }
    if (node["@type"] === "Person") {
      node.jobTitle = page.guideJobTitle;
      node.description = page.guideDescription;
    }
    if (node["@type"] === "TouristTrip") {
      node.name = page.tourName;
      node.description = page.tourDescription;
      node.touristType = page.touristType;
      node.itinerary = {
        "@type": "ItemList",
        itemListElement: stops.slice(0, 9).map((name, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "TouristAttraction",
            name,
          },
        })),
      };
    }
  }
  const webPage = {
    "@type": "WebPage",
    "@id": `${url}#pagina`,
    url,
    name: page.title,
    description: page.description,
    inLanguage: page.htmlLang,
    dateModified: page.updated,
    isPartOf: { "@id": `${siteUrl}/#site` },
    about: { "@id": `${siteUrl}/#organizacao` },
  };
  if (blogPosting) {
    data["@graph"].push(webPage, blogPosting);
    return data;
  }
  data["@graph"].push(
    webPage,
    {
      "@type": "FAQPage",
      "@id": `${url}#perguntas`,
      inLanguage: page.htmlLang,
      isPartOf: { "@id": `${url}#pagina` },
      mainEntity: faqs.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
  );
  return data;
}

// Lê o index.html construído pelo cliente (contém scripts e estilos)
const template = readFileSync(templatePath, "utf-8");

if (!template.includes("<!--cabeca-do-idioma-->")) {
  throw new Error("Comentário <!--cabeca-do-idioma--> não encontrado no molde");
}
if (!template.includes('<div id="root"></div>')) {
  throw new Error("Div root não encontrada no molde");
}
const structuredDataMatch = template.match(
  /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
);
if (!structuredDataMatch) {
  throw new Error("Dado estruturado não encontrado no molde");
}
const baseStructuredData = JSON.parse(structuredDataMatch[1]);

function writePage({ page, appHtml, head, structuredData }) {
  const structuredJson = JSON.stringify(structuredData, null, 2).replace(
    /</g,
    () => "\\u003c",
  );
  let html = template.replace(
    /<html lang="[^"]*">/,
    () => `<html lang="${escapeHtml(page.htmlLang)}">`,
  );
  html = html.replace(
    /<div id="root"><\/div>/,
    () => `<div id="root">${appHtml}</div>`,
  );
  html = html.replace("<!--cabeca-do-idioma-->", () => head);
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    () =>
      `<script type="application/ld+json">\n${structuredJson}\n    </script>`,
  );
  const outputPath = join(distDir, page.file);
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, html, "utf-8");
}

function extractFirstParagraph(body) {
  const blocks = body
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
  const headingIndex = blocks.findIndex((block) => block.startsWith("## "));
  if (headingIndex === -1 || headingIndex + 1 >= blocks.length) {
    return "";
  }
  return blocks[headingIndex + 1]
    .replace(/\[([^\]]+)\]\((?:\([^)]*\)|[^()])+\)/g, "$1")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function buildTourPageHtml(page, h1, dateText, waLink, bodyHtml, structuredData, enTourPage) {
  const url = pageUrl(page);
  const structuredJson = JSON.stringify(structuredData, null, 2).replace(
    /</g,
    () => "\\u003c",
  );
  const hreflangLinks = tourPages
    .map(
      (item) =>
        `    <link rel="alternate" hreflang="${escapeHtml(item.htmlLang)}" href="${escapeHtml(pageUrl(item))}" />`,
    )
    .join("\n");
  const languageLinks = tourPages
    .filter((item) => item.path !== page.path)
    .map(
      (item) =>
        `<a href="${escapeHtml(item.path)}" hreflang="${escapeHtml(item.htmlLang)}" lang="${escapeHtml(item.htmlLang)}">${escapeHtml(item.name)}</a>`,
    )
    .join(" · ");

  return `<!doctype html>
<html lang="${escapeHtml(page.htmlLang)}">
  <head>
    <!-- Google Tag Manager -->
    <script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0];j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-5B2SLVVG');</script>
    <!-- End Google Tag Manager -->
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#080907" />
    <meta name="description" content="${escapeHtml(page.description)}" />
    <title>${escapeHtml(page.title)}</title>
    <link rel="canonical" href="${escapeHtml(url)}" />
    <link rel="alternate" type="text/markdown" href="${escapeHtml(`${siteUrl}${page.markdown}`)}" />
${hreflangLinks}
    <link rel="alternate" hreflang="x-default" href="${escapeHtml(pageUrl(enTourPage))}" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${escapeHtml(page.title)}" />
    <meta property="og:description" content="${escapeHtml(page.description)}" />
    <meta property="og:url" content="${escapeHtml(url)}" />
    <meta property="og:image" content="${escapeHtml(`${siteUrl}/og-image.jpg`)}" />
    <meta property="og:locale" content="${escapeHtml(page.locale)}" />
    <meta name="robots" content="index, follow" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="/pagina.css" />
    <script type="application/ld+json">
${structuredJson}
    </script>
  </head>
  <body>
    <!-- Google Tag Manager (noscript) -->
    <noscript><iframe src='https://www.googletagmanager.com/ns.html?id=GTM-5B2SLVVG'
    height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
    <!-- End Google Tag Manager (noscript) -->
    <main>
      <a class="voltar" href="${escapeHtml(page.homePath)}">${escapeHtml(page.texts.back)}</a>
      <h1>${escapeHtml(h1)}</h1>
      <p class="secondary-text"><time datetime="${escapeHtml(tourUpdated)}">${escapeHtml(dateText)}</time> · ${languageLinks}</p>
      <p><a class="botao" href="${escapeHtml(waLink)}">${escapeHtml(page.texts.book)}</a></p>
      ${bodyHtml}
      <nav class="rodape">
        <a href="${escapeHtml(page.homePath)}">${escapeHtml(page.texts.home)}</a>
        <a href="/about">${escapeHtml(page.texts.about)}</a>
        <a href="/contact">${escapeHtml(page.texts.contact)}</a>
        <a href="/privacy">${escapeHtml(page.texts.privacy)}</a>
        <a href="https://www.instagram.com/wlfavelatour/">Instagram @wlfavelatour</a>
        <a href="https://www.facebook.com/people/WL-Favela-Tour/61595082398196/">Facebook WL Favela Tour</a>
        <a href="${escapeHtml(page.markdown)}">${escapeHtml(page.texts.markdown)}</a>
      </nav>
    </main>
    <script>
      document.addEventListener("click", function (event) {
        var link = event.target && event.target.closest && event.target.closest('a[href*="wa.me"]');
        if (!link) return;
        try {
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({ event: "whatsapp_click", event_category: "engagement", event_label: "tour-page" });
        } catch (error) {}
      });
    </script>
  </body>
</html>`;
}

// Importa o bundle SSR e renderiza o app
const ssrModule = await import(`file:///${ssrBundlePath.replace(/\\/g, "/")}`);

for (const [language, page] of Object.entries(pages)) {
  const appHtml = ssrModule.default(language);
  const structuredData = buildStructuredData(
    baseStructuredData,
    page,
    ssrModule.faqByLanguage[language],
    ssrModule.routeByLanguage[language],
  );

  writePage({ page, appHtml, head: buildHead(page), structuredData });
}

const blogDocuments = [];

for (const post of posts) {
  for (const [language, page] of Object.entries(pages)) {
    const text = post[language];
    const lastPart = text.path.split("/").pop();
    const updated = post.updated ?? post.date;
    const postPage = {
      ...page,
      updated,
      file: `${text.path.replace(/^\//, "")}.html`,
      path: text.path,
      title: `${text.title} | WL Favela Tour`,
      description: text.description,
      shareTitle: text.title,
      shareDescription: text.description,
      markdown: `/md/${lastPart}.md`,
    };
    const markdown = readFileSync(
      join(blogDir, `${post.id}.${language}.md`),
      "utf-8",
    );
    const articleHtml = markdownToHtml(markdown);
    const appHtml = ssrModule.default(language, post.id, articleHtml);
    const url = pageUrl(postPage);
    const blogPosting = {
      "@type": "BlogPosting",
      "@id": `${url}#post`,
      headline: text.title,
      description: text.description,
      datePublished: post.date,
      dateModified: updated,
      inLanguage: page.htmlLang,
      image: `${siteUrl}${post.image}`,
      url,
      mainEntityOfPage: { "@id": `${url}#pagina` },
      author: { "@id": `${siteUrl}/#organizacao` },
      publisher: { "@id": `${siteUrl}/#organizacao` },
    };
    const structuredData = buildStructuredData(
      baseStructuredData,
      postPage,
      null,
      ssrModule.routeByLanguage[language],
      blogPosting,
    );
    const alternates = Object.keys(pages).map((code) => ({
      path: post[code].path,
      htmlLang: pages[code].htmlLang,
    }));

    writePage({
      page: postPage,
      appHtml,
      head: buildHead(postPage, alternates, post.en.path),
      structuredData,
    });

    const mdOutputPath = join(distDir, "md", `${lastPart}.md`);
    mkdirSync(dirname(mdOutputPath), { recursive: true });
    const published = ssrModule.blogTexts[language].published;
    const postDate = ssrModule.formatPostDate(post.date, language);
    const md = `# ${text.title}\n\n${published} ${postDate} · ${text.label}\n\n${markdown}`;
    writeFileSync(mdOutputPath, md, "utf-8");
    blogDocuments.push({ url, content: md });
  }
}

const enTourPage = tourPages.find((item) => item.htmlLang === "en");
const baseTrip = baseStructuredData["@graph"].find(
  (node) => node["@type"] === "TouristTrip",
);
const tourDocuments = [];

for (const page of tourPages) {
  const mdFileName = basename(page.markdown);
  const rawMarkdown = readFileSync(join(publicMdDir, mdFileName), "utf-8");
  const normalized = rawMarkdown.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  const titleLine = lines[0]?.trim() ?? "";
  const h1 = titleLine.startsWith("# ") ? titleLine.slice(2).trim() : "";
  const dateText = lines[2]?.trim() ?? "";
  if (!h1) {
    throw new Error(`Título ausente em ${mdFileName}`);
  }
  if (!dateText) {
    throw new Error(`Data ausente em ${mdFileName}`);
  }
  const waMatch = normalized.match(/https:\/\/wa\.me\/(?:\([^)\s]*\)|[^()\s])+/);
  if (!waMatch) {
    throw new Error(`Link do WhatsApp ausente em ${mdFileName}`);
  }
  const waLink = waMatch[0];
  const body = lines.slice(4).join("\n").trim();
  const bodyHtml = markdownToHtml(body, "h2");
  const tripDescription = extractFirstParagraph(body);
  const url = pageUrl(page);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#pagina`,
    url,
    name: h1,
    description: page.description,
    inLanguage: page.htmlLang,
    datePublished: page.published,
    dateModified: tourUpdated,
    isPartOf: { "@id": `${siteUrl}/#site` },
    mainEntity: {
      "@type": "TouristTrip",
      "@id": `${siteUrl}/#passeio-rocinha`,
      name: h1,
      description: tripDescription,
      image: `${siteUrl}/img/laje-visitantes.jpg`,
      duration: "PT2H",
      provider: {
        "@type": "TravelAgency",
        "@id": `${siteUrl}/#organizacao`,
        name: "WL Favela Tour",
        url: `${siteUrl}/`,
      },
      potentialAction: baseTrip.potentialAction,
    },
  };

  const html = buildTourPageHtml(
    page,
    h1,
    dateText,
    waLink,
    bodyHtml,
    structuredData,
    enTourPage,
  );
  const outputPath = join(distDir, `${page.path.replace(/^\//, "")}.html`);
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, html, "utf-8");
  tourDocuments.push({ url, content: normalized });
}

const llmsDocuments = [
  { url: pageUrl(pages.pt), content: readFileSync(join(publicMdDir, "index.md"), "utf-8") },
  { url: pageUrl(pages.en), content: readFileSync(join(publicMdDir, "en.md"), "utf-8") },
  { url: pageUrl(pages.es), content: readFileSync(join(publicMdDir, "es.md"), "utf-8") },
  ...tourDocuments,
  { url: `${siteUrl}/about`, content: readFileSync(join(publicMdDir, "about.md"), "utf-8") },
  { url: `${siteUrl}/contact`, content: readFileSync(join(publicMdDir, "contact.md"), "utf-8") },
  ...blogDocuments,
];
const llmsHeader = [
  "# WL Favela Tour: conteúdo completo do site",
  "",
  `Gerado a partir das páginas publicadas. Resumo e instruções para agentes: ${siteUrl}/llms.txt`,
].join("\n");
const llmsSections = llmsDocuments.map((doc) => {
  const body = doc.content.trim().replace(/\]\(\//g, `](${siteUrl}/`);
  return `---\nURL: ${doc.url}\n\n${body}`;
});
writeFileSync(
  join(distDir, "llms-full.txt"),
  `${llmsHeader}\n\n${llmsSections.join("\n\n")}\n`,
  "utf-8",
);

console.log("Prerendering concluído com sucesso");
