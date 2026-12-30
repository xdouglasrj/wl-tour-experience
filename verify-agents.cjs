const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

function checkFileExists(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Arquivo não encontrado: ${filePath}`);
  }
  return true;
}

function readFile(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function removeTags(html) {
  return html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
             .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
             .replace(/<[^>]*>/gi, '')
             .replace(/&#x27;/g, "'")
             .replace(/\s+/g, ' ')
             .trim();
}

function countVisibleText(html) {
  const text = removeTags(html);
  return text.length;
}

function collectAltAndAriaLabels(html) {
  const labels = [];
  const pattern = /\s(?:alt|aria-label)=["']([^"']*)["']/gi;
  let match = pattern.exec(html);
  while (match) {
    labels.push(match[1]);
    match = pattern.exec(html);
  }
  return labels;
}

function checkNoPortugueseLabels(html, phrases, fileName) {
  const labels = collectAltAndAriaLabels(html);
  for (const label of labels) {
    for (const phrase of phrases) {
      if (label.includes(phrase)) {
        throw new Error(`${fileName} não deve conter "${phrase}" em alt ou aria-label (encontrado em: ${label})`);
      }
    }
  }
  return true;
}

function checkMetaDescription(html) {
  const match = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i);
  if (!match) {
    throw new Error('Meta description não encontrada');
  }
  return match[1];
}

function checkTitle(html) {
  const match = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  if (!match) {
    throw new Error('Título não encontrado');
  }
  return match[1];
}

function checkCanonical(html) {
  const match = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']*)["']/i);
  if (!match) {
    throw new Error('Link canonical não encontrado');
  }
  return match[1];
}

function checkHtmlLang(html) {
  const match = html.match(/<html[^>]*\slang=["']([^"']*)["']/i);
  if (!match) {
    throw new Error("Atributo lang do html não encontrado");
  }
  return match[1];
}

function checkAlternateHreflangs(html, expected) {
  const found = {};
  const tags = html.match(/<link\b[^>]*>/gi) || [];
  for (const tag of tags) {
    if (!/rel=["']alternate["']/i.test(tag)) {
      continue;
    }
    const hreflang = tag.match(/hreflang=["']([^"']+)["']/i);
    const href = tag.match(/href=["']([^"']+)["']/i);
    if (hreflang && href) {
      found[hreflang[1]] = href[1];
    }
  }
  const expectedKeys = Object.keys(expected);
  for (const key of expectedKeys) {
    if (found[key] !== expected[key]) {
      throw new Error(`hreflang ${key} deve apontar para ${expected[key]} (atual: ${found[key]})`);
    }
  }
  if (Object.keys(found).length !== expectedKeys.length) {
    throw new Error(`Devem existir exatamente ${expectedKeys.length} links hreflang alternate`);
  }
  return true;
}

function checkOgUrl(html) {
  const match = html.match(/<meta\s+property=["']og:url["']\s+content=["']([^"']*)["']/i);
  if (!match) {
    throw new Error('Meta og:url não encontrada');
  }
  return match[1];
}

function checkAlternateMarkdown(html) {
  const match = html.match(/<link\s+rel=["']alternate["']\s+type=["']text\/markdown["']\s+href=["']([^"']*)["']/i);
  if (!match) {
    throw new Error('Link alternate para markdown não encontrado');
  }
  return match[1];
}

function checkPreMdAndLlmsTxt(html) {
  const preMdMatch = html.match(/<pre\s+class=["']md["']>/i);
  if (!preMdMatch) {
    throw new Error('Elemento <pre class="md"> não encontrado');
  }
  
  if (!html.includes('llms.txt')) {
    throw new Error('String "llms.txt" não encontrada no 404.html');
  }
  
  return true;
}

function checkLlmsTxtWhenToUse(content) {
  const quandoUsarMatch = content.toLowerCase().includes('quando usar');
  const whenToUseMatch = content.toLowerCase().includes('when to use');
  
  if (!quandoUsarMatch || !whenToUseMatch) {
    throw new Error('Seção "quando usar" ou "when to use" não encontrada no llms.txt');
  }
  
  return true;
}

function checkJsonLdOrganization(html) {
  const jsonLdMatch = html.match(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/i);
  if (!jsonLdMatch) {
    throw new Error('JSON-LD não encontrado no index.html');
  }
  
  let jsonLd;
  try {
    jsonLd = JSON.parse(jsonLdMatch[1]);
  } catch (e) {
    throw new Error('JSON-LD inválido: ' + e.message);
  }
  
  if (!jsonLd || !jsonLd['@graph']) {
    throw new Error('Estrutura JSON-LD inválida: @graph não encontrado');
  }
  
  let organizationNode = null;
  for (const node of jsonLd['@graph']) {
    if (Array.isArray(node['@type']) && node['@type'].includes('Organization')) {
      organizationNode = node;
      break;
    } else if (node['@type'] === 'Organization') {
      organizationNode = node;
      break;
    }
  }
  
  if (!organizationNode) {
    throw new Error('Nó Organization não encontrado no JSON-LD');
  }
  
  if (!organizationNode['email']) {
    throw new Error('email não encontrado no nó Organization');
  }
  
  const addressNode = organizationNode['address'];
  if (!addressNode || addressNode['@type'] !== 'PostalAddress') {
    throw new Error('Endereço PostalAddress não encontrado ou inválido no nó Organization');
  }
  
  const requiredAddressFields = ['addressLocality', 'addressRegion', 'addressCountry'];
  for (const field of requiredAddressFields) {
    if (!addressNode[field]) {
      throw new Error(`Campo obrigatório ${field} não encontrado no endereço PostalAddress`);
    }
  }
  
  if (!organizationNode['contactPoint'] || !Array.isArray(organizationNode['contactPoint']) || organizationNode['contactPoint'].length === 0) {
    throw new Error('Nenhum contactPoint encontrado no nó Organization');
  }
  
  let validContactPoint = false;
  for (const contactPoint of organizationNode['contactPoint']) {
    if (contactPoint['contactType'] && (contactPoint['telephone'] || contactPoint['email'])) {
      validContactPoint = true;
      break;
    }
  }
  
  if (!validContactPoint) {
    throw new Error('Nenhum contactPoint válido encontrado (precisa ter contactType e telephone ou email)');
  }
  
  return true;
}

function checkVercelJson() {
  const vercelJsonPath = path.join(process.cwd(), 'vercel.json');
  let vercelJson;
  try {
    vercelJson = JSON.parse(readFile(vercelJsonPath));
  } catch (e) {
    throw new Error('vercel.json inválido: ' + e.message);
  }
  
  if (vercelJson.cleanUrls !== true) {
    throw new Error('vercel.json deve ter cleanUrls: true');
  }
  
  let headerRuleFound = false;
  if (vercelJson.headers && Array.isArray(vercelJson.headers)) {
    for (const header of vercelJson.headers) {
      if (header.source === '/(.*)' && Array.isArray(header.headers)) {
        const varyHeader = header.headers.find(h => h.key.toLowerCase() === 'vary' && h.value.includes('Accept'));
        if (varyHeader) {
          headerRuleFound = true;
          break;
        }
      }
    }
  }
  
  if (!headerRuleFound) {
    throw new Error('vercel.json deve ter uma regra de header para /(*) que aplique Vary contendo Accept');
  }
  
  let redirectRulesFound = 0;
  const requiredRedirects = [
    { source: '/blog', destination: '/#blog' },
    { source: '/en/blog', destination: '/en#blog' },
    { source: '/es/blog', destination: '/es#blog' }
  ];
  
  if (vercelJson.redirects && Array.isArray(vercelJson.redirects)) {
    for (const redirect of vercelJson.redirects) {
      for (const required of requiredRedirects) {
        if (redirect.source === required.source && redirect.destination === required.destination && redirect.permanent === false) {
          redirectRulesFound++;
          break;
        }
      }
    }
  }
  
  if (redirectRulesFound !== 3) {
    throw new Error('vercel.json deve ter os três redirects /blog→/#blog, /en/blog→/en#blog e /es/blog→/es#blog com permanent false');
  }
  
  let rewriteRulesFound = 0;
  const requiredRewrites = [
    { source: '/sobre', destination: '/about' },
    { source: '/contato', destination: '/contact' },
    { source: '/privacidade', destination: '/privacy' }
  ];
  
  if (vercelJson.rewrites && Array.isArray(vercelJson.rewrites)) {
    for (const rewrite of vercelJson.rewrites) {
      for (const required of requiredRewrites) {
        if (rewrite.source === required.source && rewrite.destination === required.destination) {
          rewriteRulesFound++;
          break;
        }
      }
    }
  }
  
  if (rewriteRulesFound !== 3) {
    throw new Error('vercel.json deve ter as três rewrites em português: /sobre→/about, /contato→/contact, /privacidade→/privacy');
  }
  
  return true;
}

function checkMiddlewareJs() {
  const middlewarePath = path.join(process.cwd(), 'middleware.js');
  checkFileExists(middlewarePath);
  
  const content = readFile(middlewarePath);
  
  // Check for config export with matcher
  if (!content.includes('export const config = { matcher: [')) {
    throw new Error('middleware.js deve exportar um config com matcher');
  }
  
  // Check for the four routes
  const routes = ['"/"', '"/about"', '"/contact"', '"/privacy"'];
  for (const route of routes) {
    if (!content.includes(route)) {
      throw new Error(`middleware.js deve incluir a rota ${route} no matcher`);
    }
  }
  
  // Check for text/markdown and Vary strings
  if (!content.includes('text/markdown')) {
    throw new Error('middleware.js deve conter a string "text/markdown"');
  }
  
  if (!content.includes('Vary')) {
    throw new Error('middleware.js deve conter a string "Vary"');
  }
  
  return true;
}

function checkSitemapXml(tourPaths) {
  const sitemapPath = path.join(process.cwd(), 'public', 'sitemap.xml');
  const content = readFile(sitemapPath);
  const postsPath = path.join(process.cwd(), 'src', 'blog', 'posts.json');
  const posts = JSON.parse(readFile(postsPath));
  
  const urls = [
    'https://www.wlfavelatour.com.br/',
    'https://www.wlfavelatour.com.br/en',
    'https://www.wlfavelatour.com.br/es',
    ...tourPaths.map(tourPath => `https://www.wlfavelatour.com.br${tourPath}`),
    'https://www.wlfavelatour.com.br/about',
    'https://www.wlfavelatour.com.br/contact',
    'https://www.wlfavelatour.com.br/privacy'
  ];
  
  for (const post of posts) {
    urls.push(`https://www.wlfavelatour.com.br${post.pt.path}`);
    urls.push(`https://www.wlfavelatour.com.br${post.en.path}`);
    urls.push(`https://www.wlfavelatour.com.br${post.es.path}`);
  }
  
  for (const url of urls) {
    if (!content.includes(`<loc>${url}</loc>`)) {
      throw new Error(`sitemap.xml deve conter a URL: ${url}`);
    }
  }
  
  const locCount = (content.match(/<loc>/g) || []).length;
  if (locCount !== urls.length) {
    throw new Error(`sitemap.xml deve conter exatamente ${urls.length} páginas (atual: ${locCount})`);
  }
  
  return true;
}

function checkBlogListings() {
  const postsPath = path.join(process.cwd(), 'src', 'blog', 'posts.json');
  const posts = JSON.parse(readFile(postsPath));
  const llmsContent = readFile(path.join(process.cwd(), 'dist', 'llms.txt'));
  const mainMarkdownFiles = {
    pt: 'index.md',
    en: 'en.md',
    es: 'es.md'
  };
  let checks = 0;
  
  for (const post of posts) {
    for (const language of ['pt', 'en', 'es']) {
      const text = post[language];
      const lastPart = text.path.split('/').pop();
      const markdownUrl = `https://www.wlfavelatour.com.br/md/${lastPart}.md`;
      
      if (!llmsContent.includes(markdownUrl)) {
        throw new Error(`dist/llms.txt deve conter o endereço: ${markdownUrl}`);
      }
      
      const mainMarkdown = readFile(path.join(process.cwd(), 'dist', 'md', mainMarkdownFiles[language]));
      const link = `[${text.title}](/md/${lastPart}.md)`;
      if (!mainMarkdown.includes(link)) {
        throw new Error(`dist/md/${mainMarkdownFiles[language]} deve conter o link: ${link}`);
      }
      
      checks += 1;
    }
  }
  
  return checks;
}

function parseJsonLd(html) {
  const match = html.match(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/i);
  if (!match) {
    throw new Error('JSON-LD não encontrado no index.html');
  }
  let jsonLd;
  try {
    jsonLd = JSON.parse(match[1]);
  } catch (e) {
    throw new Error('JSON-LD inválido: ' + e.message);
  }
  if (!jsonLd || !jsonLd['@graph']) {
    throw new Error('Estrutura JSON-LD inválida: @graph não encontrado');
  }
  return jsonLd;
}

function findGraphNode(jsonLd, id) {
  return jsonLd['@graph'].find(n => n['@id'] === id);
}

function checkFaqPage(jsonLd, faqId) {
  const faq = findGraphNode(jsonLd, faqId);
  if (!faq) {
    throw new Error(`Nó FAQPage ${faqId} não encontrado no JSON-LD`);
  }
  if (faq['@type'] !== 'FAQPage') {
    throw new Error('Nó de perguntas não é do tipo FAQPage');
  }
  if (!faq.mainEntity || !Array.isArray(faq.mainEntity) || faq.mainEntity.length !== 15) {
    throw new Error(`FAQPage deve ter exatamente 15 itens em mainEntity (atual: ${faq.mainEntity ? faq.mainEntity.length : 0})`);
  }
  for (const item of faq.mainEntity) {
    if (!item.name || !item.acceptedAnswer || !item.acceptedAnswer.text) {
      throw new Error('Item do FAQPage deve ter name e acceptedAnswer.text não vazios');
    }
  }
  return true;
}

function checkPersonAndReferences(jsonLd) {
  const person = findGraphNode(jsonLd, 'https://www.wlfavelatour.com.br/#wallace');
  if (!person) {
    throw new Error('Nó Person com @id #wallace não encontrado no JSON-LD');
  }
  const org = findGraphNode(jsonLd, 'https://www.wlfavelatour.com.br/#organizacao');
  if (!org) {
    throw new Error('Nó Organization #organizacao não encontrado no JSON-LD');
  }
  if (!org.founder || org.founder['@id'] !== 'https://www.wlfavelatour.com.br/#wallace') {
    throw new Error('Organization deve referenciar Wallace como founder');
  }
  if (!org.employee || org.employee['@id'] !== 'https://www.wlfavelatour.com.br/#wallace') {
    throw new Error('Organization deve referenciar Wallace como employee');
  }
  return true;
}

function checkNoPricing(jsonLd) {
  if (JSON.stringify(jsonLd).match(/price|Offer|priceRange|priceSpecification/i)) {
    throw new Error('JSON-LD não deve conter price, Offer, priceRange nem priceSpecification');
  }
  return true;
}

function checkFaqVisibleInHtml(html, jsonLd, faqId) {
  const faq = findGraphNode(jsonLd, faqId);
  const text = removeTags(html);
  for (const item of faq.mainEntity) {
    if (!text.includes(item.name)) {
      throw new Error(`A pergunta não está no texto visível da página: ${item.name}`);
    }
    if (!text.includes(item.acceptedAnswer.text)) {
      throw new Error(`A resposta não está no texto visível da página: ${item.name}`);
    }
  }
  return true;
}

function checkPhrasesAbsent(html, phrases) {
  const text = removeTags(html);
  for (const phrase of phrases) {
    if (text.includes(phrase)) {
      throw new Error(`O texto visível não deve conter: ${phrase}`);
    }
  }
  return true;
}

async function runChecks() {
  let checkCount = 0;
  
  try {
    // 1. Check that dist/ directory exists and has required files
    const distPath = path.join(process.cwd(), 'dist');
    checkFileExists(distPath);
    
    const requiredFiles = [
      'about.html',
      'contact.html', 
      'privacy.html',
      '404.html',
      'pagina.css',
      'llms.txt',
      'sitemap.xml',
      'robots.txt'
    ];
    
    for (const file of requiredFiles) {
      checkFileExists(path.join(distPath, file));
      checkCount++;
    }
    
    const seoUrl = pathToFileURL(path.join(process.cwd(), 'src', 'seo.js')).href;
    const { pages, siteUrl } = await import(seoUrl);
    const tourUrl = pathToFileURL(path.join(process.cwd(), 'src', 'tour.js')).href;
    const { tourPages } = await import(tourUrl);

    // Check md files
    const mdPath = path.join(distPath, 'md');
    checkFileExists(mdPath);
    const requiredMdFiles = [
      'index.md',
      'en.md',
      'es.md',
      'about.md',
      'contact.md',
      'privacy.md',
      '404.md',
      ...tourPages.map(page => path.basename(page.markdown))
    ];
    for (const file of requiredMdFiles) {
      checkFileExists(path.join(mdPath, file));
      checkCount++;
    }
    
    // 2. Check visible text length for about.html, contact.html, privacy.html
    const pagesToCheck = ['about.html', 'contact.html', 'privacy.html'];
    for (const page of pagesToCheck) {
      const html = readFile(path.join(distPath, page));
      const visibleTextLength = countVisibleText(html);
      if (visibleTextLength <= 900) {
        throw new Error(`A página ${page} deve ter mais de 900 caracteres de texto visível (atual: ${visibleTextLength})`);
      }
      checkCount++;
    }
    
    // 3. Check title, meta description, canonical, alternate markdown for each page
    for (const page of pagesToCheck) {
      const html = readFile(path.join(distPath, page));
      
      checkTitle(html);
      checkCount++;
      
      const description = checkMetaDescription(html);
      if (description.length < 80) {
        throw new Error(`A meta description da página ${page} deve ter pelo menos 80 caracteres (atual: ${description.length})`);
      }
      checkCount++;
      
      checkCanonical(html);
      checkCount++;
      
      checkAlternateMarkdown(html);
      checkCount++;
    }
    
    // 4. Check 404.html for pre.md and llms.txt
    const html404 = readFile(path.join(distPath, '404.html'));
    checkPreMdAndLlmsTxt(html404);
    checkCount += 2; // Two checks: pre.md class and llms.txt string
    
    // 5. Check llms.txt for quando usar section
    const llmsContent = readFile(path.join(distPath, 'llms.txt'));
    checkLlmsTxtWhenToUse(llmsContent);
    checkCount += 2; // Two checks: "quando usar" and "when to use"
    
    // 6. Check JSON-LD in index.html
    const indexHtml = readFile(path.join(distPath, 'index.html'));
    checkJsonLdOrganization(indexHtml);
    checkCount += 1; // This check covers multiple assertions
    
    // 7. Check vercel.json
    checkVercelJson();
    checkCount += 1; // This check covers multiple assertions
    
    // 8. Check middleware.js
    checkMiddlewareJs();
    checkCount += 1; // This check covers multiple assertions
    
    // 9. Check sitemap.xml
    checkSitemapXml(tourPages.map(page => page.path));
    checkCount += 1; // This check covers multiple assertions

    // 10. Check each language page in dist/
    const expectedAlternates = {
      'pt-BR': `${siteUrl}${pages.pt.path}`,
      en: `${siteUrl}${pages.en.path}`,
      es: `${siteUrl}${pages.es.path}`,
      'x-default': `${siteUrl}${pages.pt.path}`
    };

    for (const language of ['pt', 'en', 'es']) {
      const page = pages[language];
      const pageUrl = `${siteUrl}${page.path}`;
      const html = readFile(path.join(distPath, page.file));

      const htmlLang = checkHtmlLang(html);
      if (htmlLang !== page.htmlLang) {
        throw new Error(`${page.file} deve ter html lang=${page.htmlLang} (atual: ${htmlLang})`);
      }
      checkCount += 1;

      const canonical = checkCanonical(html);
      if (canonical !== pageUrl) {
        throw new Error(`${page.file} deve ter canonical ${pageUrl} (atual: ${canonical})`);
      }
      checkCount += 1;

      checkAlternateHreflangs(html, expectedAlternates);
      checkCount += 1;

      const title = checkTitle(html);
      if (title !== page.title) {
        throw new Error(`${page.file} deve ter o título de pages (atual: ${title})`);
      }
      checkCount += 1;

      const description = checkMetaDescription(html);
      if (description !== page.description) {
        throw new Error(`${page.file} deve ter a descrição de pages`);
      }
      checkCount += 1;

      const ogUrl = checkOgUrl(html);
      if (ogUrl !== canonical) {
        throw new Error(`${page.file} deve ter og:url igual ao canonical`);
      }
      checkCount += 1;

      const jsonLd = parseJsonLd(html);
      checkCount += 1;

      checkPhrasesAbsent(html, ['You need to enable JavaScript']);
      checkCount += 1;

      checkNoPricing(jsonLd);
      checkCount += 1;

      const faqId = `${pageUrl}#perguntas`;
      checkFaqPage(jsonLd, faqId);
      checkCount += 2;

      checkFaqVisibleInHtml(html, jsonLd, faqId);
      checkCount += 1;

      checkPersonAndReferences(jsonLd);
      checkCount += 2;

      if (language !== 'pt') {
        checkPhrasesAbsent(html, ['Quanto tempo dura o passeio?', 'E se chover?', 'Trilha ao amanhecer']);
        checkCount += 1;
      }
    }

    const enTourPage = tourPages.find(page => page.htmlLang === 'en');
    const expectedTourAlternates = {
      'x-default': `${siteUrl}${enTourPage.path}`
    };
    for (const page of tourPages) {
      expectedTourAlternates[page.htmlLang] = `${siteUrl}${page.path}`;
    }

    for (const page of tourPages) {
      const pageFile = `${page.path.replace(/^\//, '')}.html`;
      const pageUrl = `${siteUrl}${page.path}`;
      const html = readFile(path.join(distPath, pageFile));

      const htmlLang = checkHtmlLang(html);
      if (htmlLang !== page.htmlLang) {
        throw new Error(`${pageFile} deve ter html lang=${page.htmlLang} (atual: ${htmlLang})`);
      }
      checkCount += 1;

      const canonical = checkCanonical(html);
      if (canonical !== pageUrl) {
        throw new Error(`${pageFile} deve ter canonical ${pageUrl} (atual: ${canonical})`);
      }
      checkCount += 1;

      checkAlternateHreflangs(html, expectedTourAlternates);
      checkCount += 1;

      const jsonLdMatch = html.match(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/i);
      if (!jsonLdMatch) {
        throw new Error(`${pageFile} deve conter JSON-LD`);
      }
      let jsonLd;
      try {
        jsonLd = JSON.parse(jsonLdMatch[1]);
      } catch (e) {
        throw new Error(`${pageFile} JSON-LD inválido: ${e.message}`);
      }
      if (jsonLd['@type'] !== 'WebPage' || !jsonLd.mainEntity || jsonLd.mainEntity['@type'] !== 'TouristTrip') {
        throw new Error(`${pageFile} deve ter WebPage com mainEntity TouristTrip`);
      }
      if (!jsonLd.mainEntity.potentialAction || jsonLd.mainEntity.potentialAction['@type'] !== 'ReserveAction') {
        throw new Error(`${pageFile} deve ter TouristTrip com ReserveAction`);
      }
      checkNoPricing(jsonLd);
      checkCount += 1;

      const h1Count = (html.match(/<h1\b/gi) || []).length;
      if (h1Count !== 1) {
        throw new Error(`${pageFile} deve ter um só h1 (atual: ${h1Count})`);
      }
      checkCount += 1;

      const h2Count = (html.match(/<h2\b/gi) || []).length;
      if (h2Count !== 11) {
        throw new Error(`${pageFile} deve ter 11 h2 (atual: ${h2Count})`);
      }
      checkCount += 1;

      checkPhrasesAbsent(html, ['R$', 'US$', '€']);
      checkCount += 1;

      const markdownHref = checkAlternateMarkdown(html);
      if (markdownHref !== `${siteUrl}${page.markdown}`) {
        throw new Error(`${pageFile} deve ter alternate markdown ${siteUrl}${page.markdown} (atual: ${markdownHref})`);
      }
      checkCount += 1;

      const bookButtons = html.match(/<a\b[^>]*class=["']botao["'][^>]*>/gi) || [];
      if (bookButtons.length !== 1) {
        throw new Error(`${pageFile} deve ter um único a.botao (atual: ${bookButtons.length})`);
      }
      const buttonHrefMatch = bookButtons[0].match(/href=["']([^"']*)["']/i);
      if (!buttonHrefMatch || !buttonHrefMatch[1].startsWith('https://wa.me/5521995550707?text=')) {
        throw new Error(`${pageFile} deve ter a.botao com link https://wa.me/5521995550707?text=`);
      }
      checkCount += 1;

      const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
      if (!mainMatch) {
        throw new Error(`${pageFile} deve conter <main>`);
      }
      if (mainMatch[1].includes('**') || mainMatch[1].includes('](')) {
        throw new Error(`${pageFile} não deve conter ** nem ]( em <main>`);
      }
      checkCount += 1;
    }

    const llmsFullPath = path.join(distPath, 'llms-full.txt');
    checkFileExists(llmsFullPath);
    checkCount += 1;
    const llmsFullContent = readFile(llmsFullPath);
    for (const page of tourPages) {
      const mdContent = readFile(path.join(mdPath, path.basename(page.markdown)));
      const firstLine = mdContent.split(/\r?\n/)[0].replace(/^#\s*/, '').trim();
      if (!llmsFullContent.includes(firstLine)) {
        throw new Error(`dist/llms-full.txt deve conter o título: ${firstLine}`);
      }
      checkCount += 1;
    }

    const indexJsonLd = parseJsonLd(indexHtml);
    const orgNode = indexJsonLd['@graph'].find(n => Array.isArray(n['@type']) ? n['@type'].includes('Organization') : n['@type'] === 'Organization');
    if (Array.isArray(orgNode?.alternateName) && orgNode.alternateName.includes('WL Tour Experience')) {
      throw new Error('Organization.alternateName não deve conter WL Tour Experience');
    }
    checkCount += 1;

    const personNode = findGraphNode(indexJsonLd, 'https://www.wlfavelatour.com.br/#wallace');
    if (personNode?.hasCredential?.identifier !== '19.708700.21-2') {
      throw new Error('Person #wallace deve ter hasCredential.identifier igual a 19.708700.21-2');
    }
    checkCount += 1;

    const tripNode = findGraphNode(indexJsonLd, 'https://www.wlfavelatour.com.br/#passeio-rocinha');
    if (tripNode?.potentialAction?.['@type'] !== 'ReserveAction') {
      throw new Error('TouristTrip deve ter potentialAction do tipo ReserveAction');
    }
    checkCount += 1;

    // 11. Check blog listings in llms.txt and main markdown files
    checkCount += checkBlogListings();

    const portugueseLabelPhrases = [
      "Trilha ao amanhecer",
      "Baile funk",
      "Jet ski",
      "Wallace com três visitantes numa laje da Rocinha, com o Morro Dois Irmãos ao fundo",
      "Casas da Rocinha subindo o morro, com o Corcovado ao fundo",
      "Visitantes fotografando a vista do mar num mirante",
      "Grupo numa laje da Rocinha, com a Pedra da Gávea ao fundo",
      "Wallace com dois visitantes de camisa do Brasil na entrada do metrô",
      "Visitante numa moto pintada com a bandeira do Brasil, numa laje da Rocinha",
      "Visitante assinando uma parede amarela cheia de nomes de turistas",
      "Lagoa, Ipanema e Pão de Açúcar vistos do alto do Morro Dois Irmãos ao amanhecer",
      "Ver vídeo",
      "Cristo Redentor visto entre as montanhas do Rio de Janeiro",
      "QR Code para seguir a WL Favela Tour no Instagram",
      "Print de depoimento de cliente da WL Favela Tour",
      "Abrir menu",
      "Abrir mídia",
      "Abrir galeria",
      "Visualização de",
      "Fechar mídia",
      "Mídia anterior",
      "Próxima mídia"
    ];

    for (const language of ["en", "es"]) {
      const html = readFile(path.join(distPath, pages[language].file));
      checkNoPortugueseLabels(html, portugueseLabelPhrases, pages[language].file);
      checkCount += 1;
    }

    console.log(`OK: ${checkCount} verificações`);
    return true;
    
  } catch (error) {
    console.error(`Erro: ${error.message}`);
    process.exit(1);
  }
}

runChecks();
