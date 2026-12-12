import { useState } from "react";


declare global {
  interface Window {
    cardano?: {
      eternl?: {
        enable: () => Promise<any>;
        isEnabled: () => Promise<boolean>;
      };
    };
  }
}

function WalletConnect() {
  const [walletApi, setWalletApi] = useState<any>(null);
  const [walletAddress, setWalletAddress] = useState("");

  const connectWallet = async () => {
    try {
      if (!window.cardano?.eternl) {
  alert("Please install Eternl Wallet extension.");
  return;
}

const api = await window.cardano.eternl.enable();
      const addresses = await api.getUsedAddresses();
      const networkId = await api.getNetworkId();
      try {
  const balance = await api.getBalance();
  console.log("Wallet Balance:", balance);
} catch (error) {
  console.error("Balance Error:", error);
}

console.log("Cardano Network ID:", networkId);

console.log("Wallet addresses:", addresses);


const changeAddress = await api.getChangeAddress();

console.log("Change address type:", typeof changeAddress);
console.log("Change address length:", changeAddress?.length);
console.log("Change address available:", !!changeAddress);

setWalletApi(api);
setWalletAddress(addresses[0] || changeAddress || "");
     
      alert("Eternl Wallet connected successfully!");
    } catch (error) {
      console.error("Wallet connection failed:", error);
      alert("Wallet connection failed.");
    }
  };

  const disconnectWallet = () => {
    setWalletApi(null);
    setWalletAddress("");
  };

  return (
    <div>
      {!walletApi ? (
        <button onClick={connectWallet}>
          Connect Eternl Wallet
        </button>
      ) : (
        <div>
          <span>
           Connected: {walletAddress ? `${walletAddress.slice(0, 12)}...` : "Address not received"}
           </span>

          <button onClick={disconnectWallet}>
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
}

export default WalletConnect;