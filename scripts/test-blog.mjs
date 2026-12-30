import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { pages, siteUrl } from "../src/seo.js";
import { markdownToHtml } from "./markdown.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const raizProjeto = path.resolve(__dirname, "..");
const distDir = path.join(raizProjeto, "dist");
const posts = JSON.parse(
  readFileSync(path.join(raizProjeto, "src", "blog", "posts.json"), "utf-8"),
);

let verificacoes = 0;

function verificar(valorAtual, valorEsperado, mensagem) {
  assert.equal(valorAtual, valorEsperado, mensagem);
  verificacoes += 1;
}

function lerHtml(caminhoRelativo) {
  return readFileSync(path.join(distDir, caminhoRelativo), "utf-8");
}

function extrairJsonLd(html) {
  const match = html.match(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
  );
  assert.ok(match, "JSON-LD não encontrado no HTML gerado");
  return JSON.parse(match[1]);
}

verificar(
  markdownToHtml("> oi"),
  '<blockquote class="resident"><p>oi</p></blockquote>',
  "Citação deve virar blockquote resident",
);
verificar(
  markdownToHtml("## Texto"),
  "<h3>Texto</h3>",
  "Título ## deve virar h3",
);
verificar(
  markdownToHtml("## Texto", "h2"),
  "<h2>Texto</h2>",
  "Título ## com headingTag h2 deve virar h2",
);
verificar(
  markdownToHtml("> ## Dentro", "h2"),
  '<blockquote class="resident"><h2>Dentro</h2></blockquote>',
  "Título ## dentro de citação deve usar o mesmo headingTag",
);
verificar(
  markdownToHtml("- um\n- dois"),
  "<ul><li>um</li><li>dois</li></ul>",
  "Lista com hífen deve virar ul",
);
verificar(
  markdownToHtml("1. um\n2. dois"),
  "<ol><li>um</li><li>dois</li></ol>",
  "Lista numerada deve virar ol",
);
verificar(
  markdownToHtml("| A | B |\n|---|---|\n| 1 | 2 |"),
  '<div class="post-table"><table><thead><tr><th scope="col">A</th><th scope="col">B</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table></div>',
  "Tabela deve virar tabela com thead e tbody",
);
verificar(
  markdownToHtml("| | |\n| --- | --- |\n| Duração | 2 horas |\n| Preço | WhatsApp |"),
  '<div class="post-table"><table><tbody><tr><th scope="row">Duração</th><td>2 horas</td></tr><tr><th scope="row">Preço</th><td>WhatsApp</td></tr></tbody></table></div>',
  "Tabela com cabeçalho vazio deve sair sem thead e com th scope=row",
);
verificar(
  markdownToHtml('![alt](/img/x.jpeg "800x600")'),
  '<img src="/img/x.jpeg" alt="alt" width="800" height="600" loading="lazy" decoding="async">',
  "Imagem deve virar img com dimensões e lazy loading",
);
verificar(
  markdownToHtml("linha um\nlinha dois"),
  "<p>linha um linha dois</p>",
  "Parágrafo deve juntar linhas com espaço",
);
verificar(
  markdownToHtml("Fonte: [Metrô](https://metrorio.com.br)"),
  '<p class="post-source">Fonte: <a href="https://metrorio.com.br" target="_blank" rel="noreferrer">Metrô</a></p>',
  "Parágrafo que começa com Fonte: deve ter class post-source",
);
for (const prefixo of [
  "Fontes:",
  "Source:",
  "Sources:",
  "Fuente:",
  "Fuentes:",
]) {
  verificar(
    markdownToHtml(`${prefixo} texto`).startsWith('<p class="post-source">'),
    true,
    `Parágrafo que começa com ${prefixo} deve ter class post-source`,
  );
}
verificar(
  markdownToHtml("a < b & c > d"),
  "<p>a &lt; b &amp; c &gt; d</p>",
  "Texto deve escapar <, & e >",
);
verificar(
  markdownToHtml("[ver](/passeio-na-rocinha)"),
  '<p><a href="/passeio-na-rocinha">ver</a></p>',
  "Link interno não deve ter target=_blank",
);
verificar(
  markdownToHtml("[ver](https://exemplo.com)"),
  '<p><a href="https://exemplo.com" target="_blank" rel="noreferrer">ver</a></p>',
  "Link externo deve abrir em nova aba",
);
verificar(
  markdownToHtml("[ver](https://exemplo.com/?a=1&b=2)"),
  '<p><a href="https://exemplo.com/?a=1&amp;b=2" target="_blank" rel="noreferrer">ver</a></p>',
  "Ampersand no endereço do link deve ser escapado uma vez só",
);
verificar(
  markdownToHtml("**forte**"),
  "<p><strong>forte</strong></p>",
  "Texto entre ** deve virar strong",
);
verificar(
  markdownToHtml("> - um\n> - dois"),
  '<blockquote class="resident"><ul><li>um</li><li>dois</li></ul></blockquote>',
  "Lista dentro de citação deve ser convertida",
);
verificar(
  markdownToHtml("a\r\n\r\nb"),
  "<p>a</p>\n<p>b</p>",
  "Quebra CRLF deve ser normalizada",
);

for (const post of posts) {
  for (const [language, page] of Object.entries(pages)) {
    const text = post[language];
    const filePath = `${text.path.replace(/^\//, "")}.html`;
    const html = lerHtml(filePath);

    const langMatch = html.match(/<html[^>]*\slang="([^"]*)"/);
    verificar(
      langMatch?.[1],
      page.htmlLang,
      `${filePath} deve ter html lang=${page.htmlLang}`,
    );

    const titleMatch = html.match(/<title>([^<]*)<\/title>/);
    verificar(
      titleMatch?.[1],
      `${text.title} | WL Favela Tour`,
      `${filePath} deve ter o título da matéria com a marca`,
    );

    const canonicalMatch = html.match(
      /<link rel="canonical" href="([^"]*)" \/>/,
    );
    verificar(
      canonicalMatch?.[1],
      `${siteUrl}${text.path}`,
      `${filePath} deve ter canonical da matéria`,
    );

    const hreflangs = {};
    for (const tag of html.match(/<link\b[^>]*>/g) ?? []) {
      if (!tag.includes('rel="alternate"')) {
        continue;
      }
      const hreflang = tag.match(/hreflang="([^"]+)"/);
      const href = tag.match(/href="([^"]+)"/);
      if (hreflang && href) {
        hreflangs[hreflang[1]] = href[1];
      }
    }
    verificar(
      Object.keys(hreflangs).length,
      4,
      `${filePath} deve ter quatro links hreflang`,
    );
    verificar(
      hreflangs["pt-BR"],
      `${siteUrl}${post.pt.path}`,
      `${filePath} deve apontar hreflang pt-BR para a versão em português`,
    );
    verificar(
      hreflangs.en,
      `${siteUrl}${post.en.path}`,
      `${filePath} deve apontar hreflang en para a versão em inglês`,
    );
    verificar(
      hreflangs.es,
      `${siteUrl}${post.es.path}`,
      `${filePath} deve apontar hreflang es para a versão em espanhol`,
    );
    verificar(
      hreflangs["x-default"],
      `${siteUrl}${post.en.path}`,
      `${filePath} deve apontar x-default para a versão em inglês`,
    );

    const markdownMatch = html.match(
      /<link rel="alternate" type="text\/markdown" href="([^"]*)" \/>/,
    );
    const lastPart = text.path.split("/").pop();
    verificar(
      markdownMatch?.[1],
      `${siteUrl}/md/${lastPart}.md`,
      `${filePath} deve apontar o alternate de Markdown`,
    );

    const h1Matches = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/g) ?? [];
    verificar(h1Matches.length, 1, `${filePath} deve ter um único h1`);
    const h1Text = h1Matches[0].replace(/<[^>]*>/g, "").trim();
    verificar(
      h1Text.includes(text.title),
      true,
      `${filePath} deve mostrar o título da matéria no h1`,
    );

    verificar(
      html.includes('id="faq"'),
      false,
      `${filePath} não deve ter a seção faq`,
    );

    const contactIndex = html.indexOf('id="contact"');
    const postIndex = html.indexOf('id="post"');
    const blogIndex = html.indexOf('id="blog"');
    const footerIndex = html.indexOf("<footer");
    verificar(
      contactIndex !== -1 &&
        postIndex > contactIndex &&
        blogIndex > postIndex &&
        footerIndex > blogIndex,
      true,
      `${filePath} deve ter contato, matéria, blog e rodapé nessa ordem`,
    );

    const jsonLd = extrairJsonLd(html);
    const blogPostingNode = jsonLd["@graph"].find(
      (node) => node["@type"] === "BlogPosting",
    );
    verificar(
      blogPostingNode?.datePublished,
      post.date,
      `${filePath} deve ter BlogPosting com datePublished igual à data`,
    );
    verificar(
      blogPostingNode?.dateModified,
      post.updated ?? post.date,
      `${filePath} deve ter BlogPosting com dateModified igual a updated ou date`,
    );
    verificar(
      jsonLd["@graph"].some((node) => node["@type"] === "FAQPage"),
      false,
      `${filePath} não deve ter FAQPage no dado estruturado`,
    );

    const blogStart = html.indexOf('id="blog"');
    const blogEnd = html.indexOf("</section>", blogStart);
    const blogSection = html.slice(blogStart, blogEnd);
    verificar(
      blogSection.includes(`data-testid="blog-link-${post.id}"`),
      false,
      `${filePath} não deve listar a própria matéria no blog`,
    );
    verificar(
      blogSection.includes(`href="${text.path}#post"`),
      false,
      `${filePath} não deve ter link para a própria matéria`,
    );
    const blogLinks = blogSection.match(/data-testid="blog-link-/g) ?? [];
    verificar(
      blogLinks.length,
      posts.length - 1,
      `${filePath} deve listar as outras matérias no blog`,
    );

    const postBodyStart = html.indexOf('class="post-body"');
    verificar(
      postBodyStart !== -1,
      true,
      `${filePath} deve ter o corpo da matéria`,
    );
    const articleEnd = html.indexOf("</article>", postBodyStart);
    const postBodyHtml = html.slice(postBodyStart, articleEnd);
    verificar(
      postBodyHtml.includes("**"),
      false,
      `${filePath} não deve deixar ** no corpo da matéria`,
    );
    verificar(
      postBodyHtml.includes("]("),
      false,
      `${filePath} não deve deixar ]( no corpo da matéria`,
    );
    verificar(
      postBodyHtml.includes("|---"),
      false,
      `${filePath} não deve deixar |--- no corpo da matéria`,
    );

    const mdContent = readFileSync(
      path.join(distDir, "md", `${lastPart}.md`),
      "utf-8",
    );
    verificar(
      mdContent.startsWith(`# ${text.title}`),
      true,
      `${lastPart}.md deve começar com o título da matéria`,
    );
  }
}

for (const [language, page] of Object.entries(pages)) {
  const html = lerHtml(page.file);
  const contactIndex = html.indexOf('id="contact"');
  const blogIndex = html.indexOf('id="blog"');
  const footerIndex = html.indexOf("<footer");
  verificar(
    contactIndex !== -1 &&
      blogIndex > contactIndex &&
      footerIndex > blogIndex,
    true,
    `${page.file} deve ter o blog depois do contato e antes do rodapé`,
  );

  const blogStart = blogIndex;
  const blogEnd = html.indexOf("</section>", blogStart);
  const blogSection = html.slice(blogStart, blogEnd);
  for (const post of posts) {
    verificar(
      blogSection.includes(`href="${post[language].path}#post"`),
      true,
      `${page.file} deve ter link para ${post[language].path}#post`,
    );
  }
  const blogLinks = blogSection.match(/data-testid="blog-link-/g) ?? [];
  verificar(
    blogLinks.length,
    posts.length,
    `${page.file} deve ter um link por matéria no blog`,
  );
  verificar(
    html.includes('id="post"'),
    false,
    `${page.file} não deve ter a seção de matéria`,
  );
  verificar(
    html.includes('id="faq"'),
    true,
    `${page.file} deve manter a seção faq`,
  );
}

console.log(`OK: ${verificacoes} verificações`);
