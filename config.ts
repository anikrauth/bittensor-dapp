// `dot` is the name we gave to `npx papi add`
import { bittensor } from "@polkadot-api/descriptors";
import { defineConfig } from "@reactive-dot/core";
import { getWsProvider } from "@polkadot-api/ws-provider/web";
import { InjectedWalletProvider } from "@reactive-dot/core/wallets.js";

export const config = defineConfig({
  chains: {
    // Use "polkadot" as the `ChainId`, this can be any unique string value
    bittensor: {
      descriptor: bittensor,
      provider: getWsProvider("wss://test.finney.opentensor.ai:443"),
    },
  },
  wallets: [new InjectedWalletProvider()],
});

// Register the config for type safety
declare module "@reactive-dot/core" {
  export interface Register {
    config: typeof config;
  }
}