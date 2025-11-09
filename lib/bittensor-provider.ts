import { ApiPromise, WsProvider } from '@polkadot/api';

let api: ApiPromise | null = null;

export async function getBittensorApi() {
  if (api) return api;
  
  const provider = new WsProvider('wss://entrypoint-finney.opentensor.ai:443');
  api = await ApiPromise.create({ provider });
  
  return api;
}