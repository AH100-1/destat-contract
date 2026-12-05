import { createModal } from "@rabby-wallet/rabbykit";
import { createConfig, http } from "wagmi";
import { kairos } from "wagmi/chains";

// wallet connector kits: rainbowkit, appkit, rabbykit ...
// Kaia 테스트넷(Kairos, chainId 1001)에 연결
export const TARGET_CHAIN = kairos;

export const config = createConfig({
  chains: [kairos],
  transports: {
    [kairos.id]: http(),
  },
  ssr: true,
});

export const rabbykit = createModal({
  wagmi: config,
});
