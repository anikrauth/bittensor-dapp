import {
  web3Enable,
  web3Accounts,
  web3FromAddress,
} from "@polkadot/extension-dapp";

export interface WalletAccount {
  address: string;
  meta: { name: string; source: string };
}

export const connectWallet = async (): Promise<WalletAccount[]> => {
  // Check if we're in the browser environment
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const extensions = await web3Enable("ShiftLayer");
    if (!extensions.length) {
      console.error("No wallet extension found");
      return [];
    }

    const accounts = await web3Accounts();
    return accounts.map((acc) => ({
      address: acc.address,
      meta: {
        name: acc.meta.name || "Unnamed Account",
        source: acc.meta.source,
      },
    }));
  } catch (error) {
    console.error("Error connecting to wallet:", error);
    return [];
  }
};

export const getInjector = async (address: string) => {
  if (typeof window === 'undefined') {
    return null;
  }
  return await web3FromAddress(address);
};