import { ethers } from "ethers";
import contractABI from "../contractABI.json";

const CONTRACT_ADDRESS = "0xD4426da5A9E4124ef021224A8B3b9500F62cFcF1";

export const getContract = (providerOrSigner) => {
  return new ethers.Contract(CONTRACT_ADDRESS, contractABI.abi, providerOrSigner);
};

export const getStatusLabel = (status) => {
  const labels = ["Active", "Completed", "Disputed", "Refunded", "Resolved"];
  return labels[status] || "Unknown";
};

export const getStatusClass = (status) => {
  const classes = ["active", "completed", "disputed", "refunded", "resolved"];
  return classes[status] || "active";
};

export const connectWallet = async () => {
  if (typeof window.ethereum !== "undefined") {
    try {
      await window.ethereum.request({ method: "eth_requestAccounts" });
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const address = await signer.getAddress();
      return { provider, signer, address };
    } catch (error) {
      console.error("User denied account access", error);
      return null;
    }
  } else {
    alert("Please install MetaMask!");
    return null;
  }
};
