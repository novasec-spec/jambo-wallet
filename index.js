const { ethers } = require("ethers");

const RPC_URL = "https://ethereum-sepolia-rpc.publicnode.com";

const provider = new ethers.JsonRpcProvider(RPC_URL);

async function main() {
    const blockNumber = await provider.getBlockNumber();

    console.log("Connected to Ethereum Sepolia!");
    console.log("Latest block:", blockNumber);
}

main();
