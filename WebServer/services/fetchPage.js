const dns = require('dns').promises;
const net = require('net');
const cheerio = require('cheerio');

const blocked = new net.BlockList();
[['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
 ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.168.0.0', 16], ['224.0.0.0', 3]]
  .forEach(([ip, bits]) => blocked.addSubnet(ip, bits, 'ipv4'));
[['::', 127], ['fc00::', 7], ['fe80::', 10]]
  .forEach(([ip, bits]) => blocked.addSubnet(ip, bits, 'ipv6'));

const BROWSER_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,*/*;q=0.8',
  'Accept-Language': 'en-IN,en;q=0.9',
};

async function assertPublic(url) {
  if (!['http:', 'https:'].includes(url.protocol) || url.port) throw new Error('URL not allowed');
  const addresses = await dns.lookup(url.hostname, { all: true });
  if (addresses.some(a => blocked.check(a.address, a.family === 6 ? 'ipv6' : 'ipv4')))
    throw new Error('URL not allowed');
}

async function download(input, headers) {
  let url = new URL(input);
  const signal = AbortSignal.timeout(10000);
  for (let hop = 0; hop < 4; hop++) {
    await assertPublic(url);
    const res = await fetch(url, { redirect: 'manual', signal, headers });
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      url = new URL(res.headers.get('location'), url);
      continue;
    }
    const type = res.headers.get('content-type') || 'unknown type';
    if (!res.ok || !type.includes('text/html'))
      throw new Error(`The site returned status ${res.status} (${type})`);
    const chunks = [];
    let size = 0;
    for await (const chunk of res.body) {
      size += chunk.length;
      if (size > 2_000_000) throw new Error('Page is too large');
      chunks.push(chunk);
    }
    return Buffer.concat(chunks).toString('utf8');
  }
  throw new Error('Too many redirects');
}

async function inspectPage(input) {
  let html;
  try {
    html = await download(input, BROWSER_HEADERS);
  } catch {
    html = await download(input, {});
  }

  const $ = cheerio.load(html);
  const meta = (sel) => $(sel).attr('content')?.trim() || '';

  const title = $('title').first().text().trim();
  const description = meta('meta[name="description"]');
  const viewport = meta('meta[name="viewport"]');
  const robots = meta('meta[name="robots"]');
  const canonical = $('link[rel="canonical"]').attr('href') || '';
  const social = meta('meta[property="og:image"]');
  const h1 = $('h1').map((_, el) => $(el).text().trim()).get();
  const missingAlt = $('img:not([alt])').map((_, el) => $(el).attr('src') || '(no src)').get();

  const check = (name, pass, evidence) => ({ name, pass, evidence });
  const checks = [
    check('Page title', !!title, title || 'No <title> found'),
    check('Meta description', !!description, description || 'Missing'),
    check('Single H1', h1.length === 1, h1.join(' | ') || 'No H1 in the HTML'),
    check('Image alt attributes', !missingAlt.length,
      missingAlt.length
        ? `Missing on: ${missingAlt.slice(0, 5).join(', ')} (${missingAlt.length} total)`
        : 'No missing attributes'),
    check('Mobile viewport', !!viewport, viewport || 'Missing'),
    check('Canonical link', !!canonical, canonical || 'Missing'),
    check('Indexable', !/(^|,)\s*(noindex|none)\s*(,|$)/i.test(robots), robots || 'No robots restriction tag'),
    check('Social preview image', !!social, social || 'No og:image'),
  ];

  const scripts = $('script[src]').length;
  $('script, style, noscript').remove();
  const text = $('body').text().replace(/\s+/g, ' ').trim().slice(0, 3000);
  return { checks, text, scripts };
}

module.exports = { inspectPage };