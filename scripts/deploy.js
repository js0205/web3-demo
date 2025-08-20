const hre = require("hardhat");

async function main() {
  const DemoToken = await hre.ethers.getContractFactory("DemoToken");
  const token = await DemoToken.deploy();
  await token.waitForDeployment();
  const addr = await token.getAddress();
  console.log("DemoToken deployed to:", addr);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
