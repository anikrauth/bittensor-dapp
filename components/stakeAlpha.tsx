"use client";

import { useAccounts, useMutation } from "@reactive-dot/react";
import { idle, pending, MutationError } from "@reactive-dot/core";
import { useGetPrice } from "@/hooks/use-get-price";
import { Button } from "./ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function BuyAlphaComponent() {
  const [amount, setAmount] = useState<string>("");
  const accounts = useAccounts();
  const account = accounts.at(0);

  const { getCurrentPrice, handleHumanTaoToBigInt } = useGetPrice();

  const [swapStakeState, submitSwapStake] = useMutation(
    (
      tx,
      {
        amountStaked,
        netuid,
        hotkey,
      }: {
        amountStaked: bigint;
        netuid: number;
        hotkey: string;
      }
    ) =>
      tx.SubtensorModule.add_stake({
        amount_staked: amountStaked,
        netuid,
        hotkey,
      }),
    {
      // Provide signer via hook options
      signer: account?.polkadotSigner,
    }
  );

  const [unstakeState, submitUnstake] = useMutation(
    (
      tx,
      {
        hotkey,
      }: {
        hotkey: string;
      }
    ) =>
    //   tx.SubtensorModule.remove_stake({
    //     amount_unstaked: amountStaked,
    //     netuid,
    //     hotkey,
    //   }),
    tx.SubtensorModule.unstake_all({
      hotkey,
    }),
    {
      // Provide signer via hook options
      signer: account?.polkadotSigner,
    }
  );

  const onClickStake = async () => {
    if (!account) return;
    const currentPrice = await getCurrentPrice({ amount: Number(amount) });
    console.log("currentPrice:", currentPrice);
    const taoAmount = handleHumanTaoToBigInt(Number(amount));

    // 202.04209 alpha
    const amountStaked = BigInt(taoAmount);

    submitSwapStake({
      variables: {
        amountStaked,
        hotkey: "5GHczYXpzd5xmNwjxWs63hw9DannNBGDp6tG6aPmsqP5WiwM",
        netuid: 0,
      },
    });
  };

  const onClickUnstake = async () => {
    if (!account) return;

     submitUnstake({
      variables: {
        hotkey: "5GHczYXpzd5xmNwjxWs63hw9DannNBGDp6tG6aPmsqP5WiwM",
      },
    });
    console.log("unstakeState:", unstakeState);
  };

  console.log("unstakeState:", unstakeState);

  console.log("swapStakeState:", swapStakeState);
  // console.log("buyAlphaState.message:", buyAlphaState.message);

  const taoAmount = handleHumanTaoToBigInt(Number(amount));

    const price = getCurrentPrice({ amount: Number(amount) });

  console.log("price:", price);
  if (swapStakeState === idle) {
    return (
      <>
        <div className="flex items-center py-4">
        <Input placeholder="Enter amount" type="text" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <Button onClick={onClickStake} disabled={!account || !taoAmount}>
          Stake ALPHA
        </Button>
        <Button onClick={onClickUnstake}>
          unstake ALPHA
        </Button>
      </div>
      <p>{BigInt(taoAmount)}</p>
      </> 
    );  
  }

  if (swapStakeState === pending) {
    return <div>Submitting transaction…</div>;
  }

  if (swapStakeState instanceof MutationError) {
    return <div>Error: {swapStakeState.message}</div>;
  }

  return (
    <div>
      Tx hash: {swapStakeState.txHash} | Status: {swapStakeState.type}

      {unstakeState === idle && (
        <Button onClick={onClickUnstake}>Unstake</Button>
      )}
      {unstakeState === pending && (
        <div>Submitting unstake transaction…</div>
      )}
      {unstakeState instanceof MutationError && (
        <div>Error: {unstakeState.message}</div>
      )}

    </div>
  );
}
