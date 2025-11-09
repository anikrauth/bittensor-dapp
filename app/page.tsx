"use client";
import Provider from "@/components/provider";
import dynamic from "next/dynamic";
import { useSigner, SignerProvider } from "@reactive-dot/react";

const WalletConnector = dynamic(() => import("../components/wallet"), {
  ssr: false,
});

export default function Home() {
  const signer = useSigner();
  console.log("signer:page", signer);
  return (
    <Provider>
      <SignerProvider signer={signer}>
        <WalletConnector />
      </SignerProvider>
    </Provider>
  );
}
