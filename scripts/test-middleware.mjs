import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import middleware, { config } from "../middleware.js";

const diretorioAtual = path.dirname(fileURLToPath(import.meta.url));
const raizProjeto = path.resolve(diretorioAtual, "..");
const posts = JSON.parse(
  await readFile(path.join(raizProjeto, "src", "blog", "posts.json"), "utf8"),
);
const fetchOriginal = globalThis.fetch;
let verificacoes = 0;

function verificar(valorAtual, valorEsperado, mensagem) {
  assert.equal(valorAtual, valorEsperado, mensagem);
  verificacoes += 1;
}

async function lerMarkdown(nomeArquivo) {
  return readFile(path.join(raizProjeto, "public", "md", nomeArquivo), "utf8");
}

async function lerMarkdownDist(nomeArquivo) {
  return readFile(path.join(raizProjeto, "dist", "md", nomeArquivo), "utf8");
}

async function requisitar(caminho, accept) {
  const request = new Request(`https://www.wlfavelatour.com.br${caminho}`, {
    method: "GET",
    headers: { Accept: accept }
  });

  return middleware(request);
}

globalThis.fetch = async (entrada) => {
  const url = new URL(entrada);
  const caminhoRelativo = url.pathname.replace(/^\/md\//, "");
  const caminhoPublico = path.join(raizProjeto, "public", "md", caminhoRelativo);

  try {
    return new Response(await readFile(caminhoPublico, "utf8"), { status: 200 });
  } catch (erro) {
    if (erro?.code !== "ENOENT") {
      throw erro;
    }
  }

  const caminhoDist = path.join(raizProjeto, "dist", "md", caminhoRelativo);

  try {
    return new Response(await readFile(caminhoDist, "utf8"), { status: 200 });
  } catch (erro) {
    if (erro?.code === "ENOENT") {
      return new Response("", { status: 404 });
    }

    throw erro;
  }
};

try {
  const paginaInicial = await requisitar("/", "text/markdown");
  verificar(paginaInicial.status, 200, "A página inicial deve responder com status 200");
  verificar(
    paginaInicial.headers.get("Content-Type"),
    "text/markdown; charset=utf-8",
    "A página inicial deve responder como markdown"
  );
  verificar(
    await paginaInicial.text(),
    await lerMarkdown("index.md"),
    "A página inicial deve usar public/md/index.md"
  );

  const paginaSobre = await requisitar("/sobre", "text/markdown");
  verificar(paginaSobre.status, 200, "A rota /sobre deve responder com status 200");
  verificar(
    await paginaSobre.text(),
    await lerMarkdown("about.md"),
    "A rota /sobre deve usar public/md/about.md"
  );

  const paginaEmIngles = await requisitar("/en", "text/markdown");
  verificar(paginaEmIngles.status, 200, "A rota /en deve responder com status 200");
  verificar(
    await paginaEmIngles.text(),
    await lerMarkdown("en.md"),
    "A rota /en deve usar public/md/en.md"
  );

  const paginaEmEspanhol = await requisitar("/es", "text/markdown");
  verificar(paginaEmEspanhol.status, 200, "A rota /es deve responder com status 200");
  verificar(
    await paginaEmEspanhol.text(),
    await lerMarkdown("es.md"),
    "A rota /es deve usar public/md/es.md"
  );

  const paginaPasseio = await requisitar("/passeio-na-rocinha", "text/markdown");
  verificar(paginaPasseio.status, 200, "A rota /passeio-na-rocinha deve responder com status 200");
  verificar(
    await paginaPasseio.text(),
    await lerMarkdown("passeio-na-rocinha.md"),
    "A rota /passeio-na-rocinha deve usar public/md/passeio-na-rocinha.md"
  );

  const paginaPasseioEmIngles = await requisitar("/en/rocinha-favela-tour", "text/markdown");
  verificar(paginaPasseioEmIngles.status, 200, "A rota /en/rocinha-favela-tour deve responder com status 200");
  verificar(
    await paginaPasseioEmIngles.text(),
    await lerMarkdown("rocinha-favela-tour.md"),
    "A rota /en/rocinha-favela-tour deve usar public/md/rocinha-favela-tour.md"
  );

  const paginaPasseioEmEspanhol = await requisitar("/es/tour-favela-rocinha", "text/markdown");
  verificar(paginaPasseioEmEspanhol.status, 200, "A rota /es/tour-favela-rocinha deve responder com status 200");
  verificar(
    await paginaPasseioEmEspanhol.text(),
    await lerMarkdown("tour-favela-rocinha.md"),
    "A rota /es/tour-favela-rocinha deve usar public/md/tour-favela-rocinha.md"
  );

  const paginaPasseioEmFrances = await requisitar("/fr/visite-favela-rocinha", "text/markdown");
  verificar(paginaPasseioEmFrances.status, 200, "A rota /fr/visite-favela-rocinha deve responder com status 200");
  verificar(
    await paginaPasseioEmFrances.text(),
    await lerMarkdown("visite-favela-rocinha.md"),
    "A rota /fr/visite-favela-rocinha deve usar public/md/visite-favela-rocinha.md"
  );

  const paginaPasseioEmAlemao = await requisitar("/de/favela-tour-rocinha", "text/markdown");
  verificar(paginaPasseioEmAlemao.status, 200, "A rota /de/favela-tour-rocinha deve responder com status 200");
  verificar(
    await paginaPasseioEmAlemao.text(),
    await lerMarkdown("favela-tour-rocinha.md"),
    "A rota /de/favela-tour-rocinha deve usar public/md/favela-tour-rocinha.md"
  );

  const paginaPasseioEmItaliano = await requisitar("/it/tour-guidato-favela-rocinha", "text/markdown");
  verificar(paginaPasseioEmItaliano.status, 200, "A rota /it/tour-guidato-favela-rocinha deve responder com status 200");
  verificar(
    await paginaPasseioEmItaliano.text(),
    await lerMarkdown("tour-guidato-favela-rocinha.md"),
    "A rota /it/tour-guidato-favela-rocinha deve usar public/md/tour-guidato-favela-rocinha.md"
  );

  for (const post of posts) {
    for (const idioma of ["pt", "en", "es"]) {
      const materia = post[idioma];
      const ultimaParte = materia.path.split("/").pop();
      const resposta = await requisitar(materia.path, "text/markdown");
      verificar(
        resposta.status,
        200,
        `A rota ${materia.path} deve responder com status 200`
      );
      verificar(
        await resposta.text(),
        await lerMarkdownDist(`${ultimaParte}.md`),
        `A rota ${materia.path} deve usar dist/md/${ultimaParte}.md`
      );
    }
  }

  const paginaInexistente = await requisitar("/nao-existe-123", "text/markdown");
  verificar(paginaInexistente.status, 404, "A rota inexistente deve responder com status 404");
  verificar(
    paginaInexistente.headers.get("Content-Type"),
    "text/markdown; charset=utf-8",
    "A rota inexistente deve responder como markdown"
  );
  verificar(
    await paginaInexistente.text(),
    await lerMarkdown("404.md"),
    "A rota inexistente deve usar public/md/404.md"
  );

  verificar(
    await requisitar("/nao-existe-123", "text/html"),
    undefined,
    "A rota inexistente em HTML deve seguir o fluxo normal"
  );
  verificar(
    await requisitar("/", "text/html"),
    undefined,
    "A página inicial em HTML deve seguir o fluxo normal"
  );
  verificar(
    await requisitar("/pagina.css", "text/markdown"),
    undefined,
    "Um caminho com ponto não deve virar markdown"
  );

  const matcher = new RegExp(`^${config.matcher[0]}$`);
  verificar(matcher.test("/nao-existe-123"), true, "O matcher deve aceitar uma rota inexistente");
  verificar(matcher.test("/md/404.md"), false, "O matcher não deve aceitar arquivos em /md");

  console.log(`OK: ${verificacoes} verificações`);
} finally {
  globalThis.fetch = fetchOriginal;
}
