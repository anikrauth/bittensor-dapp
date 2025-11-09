"use client";
import {
  useConnectedWallets,
  useWallets,
  useWalletConnector,
  useWalletDisconnector,
  useAccounts,
} from "@reactive-dot/react";
import { useState, useMemo, Suspense } from "react";
import { Button } from "@/components/ui/button";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import AccountBalanceDisplay from "./alpha-balance";
import BuyAlphaComponent from "./buy-alpha";
import StakeAlphaComponent from "./stakeAlpha";






export default function Wallets() {
  const wallets = useWallets();
  const connectedWallets = useConnectedWallets();
  // Initialize selectedWallet with the first connected wallet or first available wallet
  const initialWallet = useMemo(() => {
    return connectedWallets[0] || wallets[0] || null;
  }, [wallets, connectedWallets]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedWallet, setSelectedWallet] = useState<any | null>(
    initialWallet
  );

  const [_, connectWallet] = useWalletConnector();
  const [__, disconnectWallet] = useWalletDisconnector();
  
  // Get all accounts (not filtered by chain)
  const allAccounts = useAccounts({ chainId: "bittensor" });

  const selectedAccount = allAccounts[0];

  // Get accounts for current chain
  const chainAccounts = useAccounts({ chainId: "bittensor" });

  // Derive the currently selected wallet from connected wallets if available
  const currentWallet = useMemo(() => {
    if (connectedWallets.length > 0) {
      // If selected wallet is connected, use it
      if (selectedWallet && connectedWallets.includes(selectedWallet)) {
        return selectedWallet;
      }
      // Otherwise use first connected wallet
      return connectedWallets[0];
    }
    // If nothing connected, use selected wallet or first available
    return selectedWallet || wallets[0] || null;
  }, [connectedWallets, selectedWallet, wallets]);

  const handleConnectWallet = () => {
    if (selectedWallet) {
      connectWallet(selectedWallet);
    }
  };

  const handleDisconnectWallet = () => {
    if (currentWallet) {
      disconnectWallet(currentWallet);
    }
  };

  const isWalletConnected =
    currentWallet && connectedWallets.includes(currentWallet);



  console.log("buyAlpha:", selectedAccount);

  console.log("selectedWallet:", selectedWallet);
  console.log("currentWallet:", currentWallet);
  console.log("connectedWallets:", connectedWallets);
  console.log("allAccounts:", allAccounts);
  console.log("chainAccounts:", chainAccounts);
  console.log("wallets:", wallets);

  console.log("selectedAccount:", selectedAccount);



  return (
    <section className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md mb-6">
      <header className="mb-6 flex items-center gap-5">
        <NativeSelect
          value={selectedWallet?.id || ""}
          onChange={(e) => {
            const selected = wallets.find((w) => w.id === e.target.value);
            if (selected) setSelectedWallet(selected);
          }}
        >
          <NativeSelectOption value="" disabled>
            Select a wallet
          </NativeSelectOption>
          {wallets.map((wallet) => (
            <NativeSelectOption key={wallet.id} value={wallet.id}>
              {wallet.name}
            </NativeSelectOption>
          ))}
        </NativeSelect>

        {isWalletConnected ? (
          <Button variant="destructive" onClick={handleDisconnectWallet}>
            Disconnect
          </Button>
        ) : (
          <Button onClick={handleConnectWallet} disabled={!selectedWallet}>
            Connect
          </Button>
        )}
      </header>

      {/* Connection status */}
      <div className="mb-4 p-3 bg-gray-50 rounded">
        <p className="text-sm">
          <span className="font-semibold">Status:</span>{" "}
          {isWalletConnected ? (
            <span className="text-green-600">
              Connected to {currentWallet?.name}
            </span>
          ) : (
            <span className="text-gray-500">Not connected</span>
          )}
        </p>
      </div>

      {/* Show all accounts */}
      <div className="mb-6">
        <h4 className="font-semibold mb-2">All Accounts:</h4>
        {allAccounts.length === 0 ? (
          <p className="text-sm text-gray-500">
            No accounts found. Please connect a wallet.
          </p>
        ) : (
          allAccounts.map((account, index) => (
            <div key={index} className="mb-3 p-3 bg-gray-50 rounded border">
              <p className="font-medium">{account.name || "Unnamed Account"}</p>
              <p className="text-xs text-gray-600 break-all">
                {account.address}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Show chain-specific accounts */}
      <div className="mb-6">
        <h4 className="font-semibold mb-2">Polkadot Chain Accounts:</h4>
        {chainAccounts.length === 0 ? (
          <p className="text-sm text-gray-500">
            No Polkadot-compatible accounts found.
          </p>
        ) : (
          chainAccounts.map((account, index) => (
            <div
              key={index}
              className="mb-3 p-3 bg-blue-50 rounded border border-blue-200"
            >
              <p className="font-medium">{account.name || "Unnamed Account"}</p>
              <p className="text-xs text-gray-600 break-all">
                {account.address}
              </p>
            </div>
          ))
        )}
      </div>
      {selectedAccount && (
        <Suspense fallback={<div>Loading balance...</div>}>
          <AccountBalanceDisplay selectedAccount={selectedAccount.address} />
        </Suspense>
      )}

      <BuyAlphaComponent />


      <StakeAlphaComponent />

      
    </section>
  );
}
