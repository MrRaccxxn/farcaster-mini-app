import { farcasterFrame } from "@farcaster/frame-wagmi-connector";
import { http, createConfig } from "wagmi";
import { liskSepolia } from "wagmi/chains";

export const config = createConfig({
  chains: [liskSepolia],
  connectors: [farcasterFrame()],
  transports: {
    [liskSepolia.id]: http(),
  },
});

declare module "wagmi" {
  interface Register {
    config: typeof config;
  }
}
