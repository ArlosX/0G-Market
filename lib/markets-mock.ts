// Mock market data. Replaced by a server-side Binance proxy later.

export type Market = {
  symbol: string;
  name: string;
  price: number;
  change: number;
};

export const MARKETS: Market[] = [
  { symbol: "0G", name: "0G Network", price: 0.225, change: 4.20 },
  { symbol: "BTC", name: "Bitcoin", price: 64210.32, change: 1.84 },
  { symbol: "ETH", name: "Ethereum", price: 3120.45, change: -0.92 },
  { symbol: "SOL", name: "Solana", price: 148.7, change: 3.21 },
  { symbol: "BNB", name: "BNB", price: 588.12, change: 0.64 },
  { symbol: "XRP", name: "XRP", price: 0.52, change: -1.43 },
  { symbol: "DOGE", name: "Dogecoin", price: 0.124, change: 2.07 },
];

export function getMarket(symbol: string): Market | undefined {
  return MARKETS.find((m) => m.symbol === symbol.toUpperCase());
}
