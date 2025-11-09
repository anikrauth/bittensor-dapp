import { useTypedApi } from "@reactive-dot/react";

export function useGetPrice() {
  const api = useTypedApi({ chainId: "bittensor" });

  function handleHumanTaoToBigInt(humanTaoInput: number) {
    // 1 tao = 1e9 rao 
    // Convert to rao first to handle decimals, then to BigInt
    const raoAmount = Math.round(Number(humanTaoInput) * 1e9);
    return BigInt(raoAmount);
  }

  async function getCurrentPrice({ amount }: { amount: number }) {
    const taoAmount = handleHumanTaoToBigInt(amount);
    console.log("taoAmount:", taoAmount);
    const currentPrice = await api.apis.SwapRuntimeApi.sim_swap_tao_for_alpha(
      335,
      taoAmount
    );

    console.log("currentPrice:", currentPrice);

    return currentPrice;
  }

  return {
    getCurrentPrice,
    handleHumanTaoToBigInt,
  };
}
