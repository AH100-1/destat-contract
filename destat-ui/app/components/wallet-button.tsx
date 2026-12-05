import { useAccount, useDisconnect } from "wagmi";
import { Button } from "~/components/ui/button";
import { rabbykit } from "~/lib/wallet";

export default function WalletButton() {
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();

  if (!isConnected || !address) {
    return <Button onClick={() => rabbykit.open()}>Connect</Button>;
  }
  return (
    <Button variant="outline" onClick={() => disconnect()}>
      {address.slice(0, 6)}...{address.slice(-4)}
    </Button>
  );
}
