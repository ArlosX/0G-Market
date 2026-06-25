// Live market data from Binance public endpoints (no key needed).
// Falls back to a less geo-restricted host automatically.

export type LiveMarket = {
  symbol: string;
  name: string;
  price: number;
  change: number;
  spark: number[];
};

const SYMBOLS = [
  { symbol: "0G", name: "0G Network" },
  { symbol: "BTC", name: "Bitcoin" },
  { symbol: "ETH", name: "Ethereum" },
  { symbol: "SOL", name: "Solana" },
  { symbol: "BNB", name: "BNB" },
  { symbol: "XRP", name: "XRP" },
  { symbol: "DOGE", name: "Dogecoin" },
];

const HOSTS = ["https://api.binance.com", "https://data-api.binance.vision"];
const REVALIDATE = 30;
const SPARK_POINTS = 24;

async function getJson(url: string) {
  const res = await fetch(url, { next: { revalidate: REVALIDATE } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** Try the primary Binance host, fall back to the mirror host. */
async function fetchJson(path: string) {
  try {
    return await getJson(`${HOSTS[0]}${path}`);
  } catch {
    return await getJson(`${HOSTS[1]}${path}`);
  }
}

type Ticker = { symbol: string; lastPrice: string; priceChangePercent: string };

export async function fetchMarkets(): Promise<LiveMarket[]> {
  const pairs = SYMBOLS.map((s) => `${s.symbol}USDT`);
  const symbolsParam = encodeURIComponent(JSON.stringify(pairs));

  const [tickers, klineSets] = await Promise.all([
    fetchJson(`/api/v3/ticker/24hr?symbols=${symbolsParam}`) as Promise<Ticker[]>,
    Promise.all(
      SYMBOLS.map((s) =>
        fetchJson(
          `/api/v3/klines?symbol=${s.symbol}USDT&interval=1h&limit=${SPARK_POINTS}`
        ) as Promise<unknown[][]>
      )
    ),
  ]);

  return SYMBOLS.map((s, i) => {
    const t = tickers.find((x) => x.symbol === `${s.symbol}USDT`);
    return {
      symbol: s.symbol,
      name: s.name,
      price: t ? Number(t.lastPrice) : 0,
      change: t ? Number(Number(t.priceChangePercent).toFixed(2)) : 0,
      spark: klineSets[i].map((k) => Number(k[4])),
    };
  });
}
