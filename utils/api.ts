import { ApiPromise, WsProvider } from '@polkadot/api';

let api: ApiPromise | null = null;

// Cache for exchange rates
let exchangeRates = {
  taoToUsd: 0,
  alphaToTao: 0.1, // Default rate, will be updated
  lastUpdated: 0,
};

const CACHE_TTL = 30000; // 30 seconds

export const initApi = async (): Promise<ApiPromise> => {
  if (api) return api;
  const provider = new WsProvider('wss://bittensor.network');
  api = await ApiPromise.create({ provider });
  return api;
};

// Fetch current TAO to USD rate from a price oracle
const fetchTaoToUsd = async (): Promise<number> => {
  try {
    // Using Coingecko API as an example
    const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bittensor&vs_currencies=usd');
    const data = await response.json();
    return data.bittensor?.usd || 0;
  } catch (error) {
    console.error('Error fetching TAO price:', error);
    return exchangeRates.taoToUsd; // Return cached value if fetch fails
  }
};

// Get TAO to ALPHA exchange rate
// In a real implementation, this would come from your protocol's state or an oracle
const getAlphaToTaoRate = async (): Promise<number> => {
  try {
    // This is a placeholder - replace with actual rate fetching logic
    // For example, querying a smart contract or on-chain storage
    return 0.1; // 1 TAO = 10 ALPHA
  } catch (error) {
    console.error('Error fetching ALPHA rate:', error);
    return exchangeRates.alphaToTao; // Return cached value if fetch fails
  }
};

// Get current exchange rates with caching
export const getExchangeRates = async () => {
  const now = Date.now();
  
  // Return cached rates if they're still fresh
  if (now - exchangeRates.lastUpdated < CACHE_TTL) {
    return exchangeRates;
  }

  // Fetch new rates
  const [taoToUsd, alphaToTao] = await Promise.all([
    fetchTaoToUsd(),
    getAlphaToTaoRate(),
  ]);

  // Update cache
  exchangeRates = {
    taoToUsd,
    alphaToTao,
    lastUpdated: now,
  };

  return exchangeRates;
};

// Start polling for rate updates
export const startRateUpdates = (onUpdate: (rates: typeof exchangeRates) => void, interval = 30000) => {
  const update = async () => {
    const rates = await getExchangeRates();
    onUpdate(rates);
  };

  // Initial update
  update();
  
  // Set up polling
  const intervalId = setInterval(update, interval);
  
  // Return cleanup function
  return () => clearInterval(intervalId);
};
