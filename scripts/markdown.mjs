// Converte só o Markdown usado em src/blog/*.md. Se as matérias precisarem de mais, trocar por uma biblioteca.

function escapeText(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeAttribute(value) {
  return escapeText(value).replace(/"/g, "&quot;");
}

function inline(value) {
  return escapeText(value)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(((?:\([^)]*\)|[^()])+)\)/g, (_, label, href) => {
      const external = href.startsWith("http");
      const target = external ? ' target="_blank" rel="noreferrer"' : "";
      return `<a href="${href.replace(/"/g, "&quot;")}"${target}>${label}</a>`;
    });
}

function convertTable(lines) {
  const cells = (line) =>
    line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => cell.trim());
  const header = cells(lines[0]);
  const rows = lines.slice(2).map(cells);
  if (header.every((cell) => cell === "")) {
    const body = rows
      .map((row) => {
        const cols = row
          .map((cell, index) => {
            if (index === 0) {
              return `<th scope="row">${inline(cell)}</th>`;
            }
            return `<td>${inline(cell)}</td>`;
          })
          .join("");
        return `<tr>${cols}</tr>`;
      })
      .join("");
    return `<div class="post-table"><table><tbody>${body}</tbody></table></div>`;
  }
  const head = header
    .map((cell) => `<th scope="col">${inline(cell)}</th>`)
    .join("");
  const body = rows
    .map((row) => `<tr>${row.map((cell) => `<td>${inline(cell)}</td>`).join("")}</tr>`)
    .join("");
  return `<div class="post-table"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function convertBlock(block, headingTag) {
  const lines = block.split("\n");

  if (lines.every((line) => line.startsWith(">"))) {
    const inner = lines.map((line) => line.replace(/^> ?/, "")).join("\n");
    return `<blockquote class="resident">${markdownToHtml(inner, headingTag)}</blockquote>`;
  }

  if (lines.length === 1 && lines[0].startsWith("## ")) {
    return `<${headingTag}>${inline(lines[0].slice(3))}</${headingTag}>`;
  }

  if (lines.every((line) => line.startsWith("- "))) {
    const items = lines
      .map((line) => `<li>${inline(line.replace(/^-\s+/, ""))}</li>`)
      .join("");
    return `<ul>${items}</ul>`;
  }

  if (lines.every((line) => /^\d+\.\s+/.test(line))) {
    const items = lines
      .map((line) => `<li>${inline(line.replace(/^\d+\.\s+/, ""))}</li>`)
      .join("");
    return `<ol>${items}</ol>`;
  }

  if (lines.every((line) => line.startsWith("|"))) {
    return convertTable(lines);
  }

  const image = block.match(/^!\[([^\]]*)\]\((\S+)\s+"(\d+)x(\d+)"\)$/);
  if (image) {
    const [, alt, src, width, height] = image;
    return `<img src="${escapeAttribute(src)}" alt="${escapeAttribute(alt)}" width="${width}" height="${height}" loading="lazy" decoding="async">`;
  }

  const text = lines.map((line) => line.trim()).join(" ");
  const source = /^(Fontes?|Sources?|Fuentes?):/.test(text);
  const className = source ? ' class="post-source"' : "";
  return `<p${className}>${inline(text)}</p>`;
}

export function markdownToHtml(markdown, headingTag = "h3") {
  const normalized = String(markdown).replace(/\r\n/g, "\n");
  const blocks = normalized
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
  return blocks.map((block) => convertBlock(block, headingTag)).join("\n");
}
