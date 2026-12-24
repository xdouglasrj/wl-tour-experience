import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join, resolve } from "path";
import { pages, siteUrl } from "../src/seo.js";
import { markdownToHtml } from "./markdown.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const distDir = resolve(__dirname, "..", "dist");
const distSsrDir = resolve(__dirname, "..", "dist-ssr");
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

for (const post of posts) {
  for (const [language, page] of Object.entries(pages)) {
    const text = post[language];
    const lastPart = text.path.split("/").pop();
    const postPage = {
      ...page,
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
      dateModified: post.date,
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
  }
}

console.log("Prerendering concluído com sucesso");
