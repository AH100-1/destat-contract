import { useAccount, useSwitchChain } from "wagmi";
import { TARGET_CHAIN } from "./wallet";

// 지갑이 Kairos 가 아닌 체인에 있으면 트랜잭션 전에 전환
export function useEnsureChain() {
  const { chainId } = useAccount();
  const { switchChainAsync } = useSwitchChain();
  return async () => {
    if (chainId !== TARGET_CHAIN.id) {
      await switchChainAsync({ chainId: TARGET_CHAIN.id });
    }
  };
}
