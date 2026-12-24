import { ArrowUpRight } from "lucide-react";
import { useEffect } from "react";
import posts from "./blog/posts.json";
import { pages } from "./seo";
import "./Blog.css";

export const blogTexts = {
  pt: {
    label: "Blog",
    title: "Antes de ir,\nleia aqui.",
    lead: "Notícia sai com data e fonte. O que vem da vivência de quem é da Rocinha sai como relato de morador.",
    more: "Mais do blog",
    published: "Publicado em",
    heroBody: "A resposta está no fim desta página. No caminho, veja como é o passeio com quem nasceu e foi criado na Rocinha.",
  },
  en: {
    label: "Blog",
    title: "Before you go,\nread this.",
    lead: "News comes with a date and a source. What comes from life in Rocinha is marked as a resident's account.",
    more: "More from the blog",
    published: "Published on",
    heroBody: "The answer is at the end of this page. On the way down, see what the tour is like with a guide born and raised in Rocinha.",
  },
  es: {
    label: "Blog",
    title: "Antes de ir,\nlee esto.",
    lead: "Las noticias salen con fecha y fuente. Lo que viene de la vivencia de quien es de la Rocinha sale como relato de un vecino.",
    more: "Más del blog",
    published: "Publicado el",
    heroBody: "La respuesta está al final de esta página. En el camino, mira cómo es el tour con un guía nacido y criado en la Rocinha.",
  },
};

export function formatPostDate(date, language) {
  return new Intl.DateTimeFormat(pages[language].htmlLang, {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export function BlogList({ language, currentId }) {
  const text = blogTexts[language];
  const visiblePosts = posts.filter((post) => post.id !== currentId);

  return (
    <section className="blog section-pad" id="blog" data-testid="blog-section">
      <div className="section-label">{text.label}</div>
      <h2 className="display-title">
        {(currentId ? text.more : text.title).split("\n").map((line) => (
          <span key={line}>{line}</span>
        ))}
      </h2>
      {!currentId && <p className="lead-copy">{text.lead}</p>}
      <div className="blog-list">
        {visiblePosts.map((post) => {
          const item = post[language];
          return (
            <a
              className="blog-row reveal"
              href={`${item.path}#post`}
              data-testid={`blog-link-${post.id}`}
              key={post.id}
            >
              <div className="blog-meta">
                <time dateTime={post.date}>
                  {formatPostDate(post.date, language)}
                </time>
                <span>{item.label}</span>
              </div>
              <div className="blog-text">
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
              </div>
              <ArrowUpRight size={24} aria-hidden="true" />
            </a>
          );
        })}
      </div>
    </section>
  );
}

// A troca da fonte encolhe a página durante a rolagem e desloca a matéria.
function alignOnArrival() {
  if (
    location.hash !== "#post" ||
    performance.getEntriesByType("navigation")[0]?.type !== "navigate"
  ) {
    return;
  }

  const controller = new AbortController();
  const { signal } = controller;
  const giveUp = () => controller.abort();
  const align = () => {
    document.fonts.ready.then(() => {
      if (!signal.aborted) document.getElementById("post").scrollIntoView();
    });
  };

  window.addEventListener("wheel", giveUp, { signal });
  window.addEventListener("touchstart", giveUp, { signal });
  window.addEventListener("keydown", giveUp, { signal });

  if (document.readyState === "complete") {
    align();
  } else {
    window.addEventListener("load", align, { signal, once: true });
  }

  return () => controller.abort();
}

export function Article({ post, language, html, children }) {
  useEffect(alignOnArrival, []);

  const text = post[language];
  const labels = blogTexts[language];

  return (
    <article
      className="post section-pad"
      id="post"
      data-post={post.id}
      data-testid="post-section"
    >
      <div className="post-head">
        <div className="section-label">{labels.label}</div>
        <h2>{text.title}</h2>
        <p className="post-meta">
          {labels.published}{" "}
          <time dateTime={post.date}>
            {formatPostDate(post.date, language)}
          </time>
        </p>
        <p className="post-meta">{text.label}</p>
      </div>
      <div className="post-main">
        <div className="post-body" dangerouslySetInnerHTML={{ __html: html }} />
        {children}
      </div>
    </article>
  );
}
