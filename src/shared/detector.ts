import type { StockStatus } from "./types";

export interface ParsedPageData {
  title: string | null;
  price: string | null;
  stockStatus: StockStatus;
}

// Generic heuristics for stock detection
const OUT_OF_STOCK_PATTERNS = [
  /out[\s-]?of[\s-]?stock/i,
  /sold[\s-]?out/i,
  /unavailable/i,
  /not available/i,
  /currently unavailable/i,
  /temporarily out/i,
  /no longer available/i,
  /backordered/i,
  /notify me/i,
  /email me when available/i,
  /join waitlist/i,
  /join the waitlist/i,
  /add to waitlist/i,
  /coming soon/i,
  /pre-?order/i,
];

const IN_STOCK_PATTERNS = [
  /in[\s-]?stock/i,
  /add to cart/i,
  /add to bag/i,
  /buy now/i,
  /shop now/i,
  /purchase/i,
  /\d+\s+in\s+stock/i,
  /available/i,
  /ships/i,
  /in[\s-]?store/i,
  /ready to ship/i,
];

const PRICE_PATTERNS = [
  /\$[\d,]+\.?\d{0,2}/,
  /USD\s*[\d,]+\.?\d{0,2}/,
  /[\d,]+\.?\d{0,2}\s*USD/,
];

// Site-specific adapters registry (extensible)
type SiteAdapter = {
  hostname: RegExp;
  parse: (html: string) => ParsedPageData;
};

const SITE_ADAPTERS: SiteAdapter[] = [
  {
    hostname: /pokemoncenter\.com/i,
    parse: parsePokemonCenter,
  },
  {
    hostname: /tcgplayer\.com/i,
    parse: parseTCGPlayer,
  },
  {
    hostname: /amazon\.com/i,
    parse: parseAmazon,
  },
  {
    hostname: /target\.com/i,
    parse: parseTarget,
  },
  {
    hostname: /walmart\.com/i,
    parse: parseWalmart,
  },
];

function parsePokemonCenter(html: string): ParsedPageData {
  const title = extractMetaTitle(html) || extractH1(html);
  const price = extractPrice(html);
  const stockStatus = detectStockGeneric(html);
  return { title, price, stockStatus };
}

function parseTCGPlayer(html: string): ParsedPageData {
  const title = extractMetaTitle(html) || extractH1(html);
  const price = extractPrice(html);
  const stockStatus = detectStockGeneric(html);
  return { title, price, stockStatus };
}

function parseAmazon(html: string): ParsedPageData {
  const title = extractById(html, "productTitle") || extractMetaTitle(html);
  const priceMatch =
    extractById(html, "priceblock_ourprice") ||
    extractById(html, "priceblock_dealprice") ||
    extractPrice(html);
  const avail = extractById(html, "availability");
  let stockStatus: StockStatus = "unknown";
  if (avail) {
    if (OUT_OF_STOCK_PATTERNS.some((p) => p.test(avail))) {
      stockStatus = "out_of_stock";
    } else if (IN_STOCK_PATTERNS.some((p) => p.test(avail))) {
      stockStatus = "in_stock";
    }
  } else {
    stockStatus = detectStockGeneric(html);
  }
  return { title, price: priceMatch, stockStatus };
}

function parseTarget(html: string): ParsedPageData {
  const title = extractMetaTitle(html) || extractH1(html);
  const price = extractPrice(html);
  const stockStatus = detectStockGeneric(html);
  return { title, price, stockStatus };
}

function parseWalmart(html: string): ParsedPageData {
  const title = extractMetaTitle(html) || extractH1(html);
  const price = extractPrice(html);
  const stockStatus = detectStockGeneric(html);
  return { title, price, stockStatus };
}

// Generic parser
function parseGeneric(html: string): ParsedPageData {
  const title = extractMetaTitle(html) || extractH1(html);
  const price = extractPrice(html);
  const stockStatus = detectStockGeneric(html);
  return { title, price, stockStatus };
}

// --- Helpers ---

function extractMetaTitle(html: string): string | null {
  const ogTitle = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i);
  if (ogTitle) return cleanText(ogTitle[1]);
  const metaTitle = html.match(/<meta[^>]+name=["']title["'][^>]+content=["']([^"']+)["']/i);
  if (metaTitle) return cleanText(metaTitle[1]);
  const titleTag = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  if (titleTag) return cleanText(titleTag[1]);
  return null;
}

function extractH1(html: string): string | null {
  const h1 = html.match(/<h1[^>]*>([^<]+)<\/h1>/i);
  if (h1) return cleanText(h1[1]);
  return null;
}

function extractById(html: string, id: string): string | null {
  const re = new RegExp(`id=["']${id}["'][^>]*>([^<]+)<`, "i");
  const match = html.match(re);
  if (match) return cleanText(match[1]);
  return null;
}

function extractPrice(html: string): string | null {
  // Try meta price first
  const metaPrice = html.match(
    /<meta[^>]+property=["']product:price:amount["'][^>]+content=["']([^"']+)["']/i
  );
  if (metaPrice) return `$${metaPrice[1]}`;

  // Try og:price
  const ogPrice = html.match(
    /<meta[^>]+property=["']og:price:amount["'][^>]+content=["']([^"']+)["']/i
  );
  if (ogPrice) return `$${ogPrice[1]}`;

  // Try price patterns in text
  for (const pattern of PRICE_PATTERNS) {
    const match = html.match(pattern);
    if (match) return match[0];
  }
  return null;
}

function detectStockGeneric(html: string): StockStatus {
  // Strip HTML tags for cleaner text analysis
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

  // Check specific add-to-cart / buy buttons (strong in-stock signal)
  const addToCartMatch = /add[\s-]?to[\s-]?cart/i.test(text);
  const outOfStockMatch = OUT_OF_STOCK_PATTERNS.some((p) => p.test(text));

  if (outOfStockMatch && !addToCartMatch) return "out_of_stock";
  if (addToCartMatch) return "in_stock";

  // Looser checks
  if (OUT_OF_STOCK_PATTERNS.some((p) => p.test(text))) return "out_of_stock";
  if (IN_STOCK_PATTERNS.some((p) => p.test(text))) return "in_stock";

  return "unknown";
}

function cleanText(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

// --- Main export ---

export function parsePage(url: string, html: string): ParsedPageData {
  try {
    const hostname = new URL(url).hostname;
    const adapter = SITE_ADAPTERS.find((a) => a.hostname.test(hostname));
    if (adapter) {
      return adapter.parse(html);
    }
  } catch {
    // fall through to generic
  }
  return parseGeneric(html);
}
