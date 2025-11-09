"use client";
import { useSpendableBalance, useNativeTokenAmountFromPlanck } from "@reactive-dot/react";
import { use } from "react";

interface AccountBalanceDisplayProps {
  selectedAccount: string | null;
}

export default function AccountBalanceDisplay({
  selectedAccount,
}: AccountBalanceDisplayProps) {
  //   const balance = useSpendableBalance(selectedAccount || "");
  const balancePromise = useSpendableBalance(selectedAccount || "", {
    use: false,
  });
  const balance = use(balancePromise);
  console.log("balance:", balance);
  const taoAmount = useNativeTokenAmountFromPlanck(balance?.planck);
  console.log("taoAmount balance:", taoAmount);
  return (
    <div className="mt-3 pt-3 border-t border-blue-300 space-y-2">
      {/* TAO Balance */}
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-700">TAO Balance:</span>
        <span className="text-sm font-semibold text-blue-900">
          {taoAmount.toLocaleString()} τ
        </span>
      </div>
    </div>
  );
}
