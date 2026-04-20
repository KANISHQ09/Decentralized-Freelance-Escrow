const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying FreelanceEscrow...");

  const FreelanceEscrow = await hre.ethers.getContractFactory("FreelanceEscrow");
  const escrow = await FreelanceEscrow.deploy();

  await escrow.deployed();

  console.log(`✅ FreelanceEscrow deployed to: ${escrow.address}`);
  console.log("---");
  console.log("To verify the contract on Core Scan, run:");
  console.log(`npx hardhat verify --network core_testnet ${escrow.address}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
