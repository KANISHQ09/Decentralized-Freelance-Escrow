require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.17",
  networks: {
    core_testnet: {
      url: "https://rpc.test.btcs.network",
      chainId: 1115,
      accounts: process.env.CORE_TESTNET_PRIVATE_KEY 
        ? [process.env.CORE_TESTNET_PRIVATE_KEY] 
        : [],
    },
  },
  etherscan: {
    apiKey: {
      core_testnet: process.env.CORE_SCAN_API_KEY || "",
    },
    customChains: [
      {
        network: "core_testnet",
        chainId: 1115,
        urls: {
          apiURL: "https://api.test.btcs.network/api",
          browserURL: "https://scan.test.btcs.network/",
        },
      },
    ],
  },
};

