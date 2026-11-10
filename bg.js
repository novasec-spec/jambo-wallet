const { ethers } = require("ethers");

const RPC_URL = "https://ethereum-sepolia-rpc.publicnode.com";

const CONTRACT_ADDRESS =
    "0x5301Cd0F150532E8b0b4f0A4c2626B92c1C9aC47";
    "0x5301Cd0F150532E8b0b4f0A4c2626B92c1C9aC47";
const provider = new ethers.JsonRpcProvider(RPC_URL);

const ABI = [
    "function name() view returns (string)",
    "function symbol() view returns (string)",
    "function decimals() view returns (uint8)",
    "function totalSupply() view returns (uint256)",
];

const token = new ethers.Contract(
    CONTRACT_ADDRESS,
    ABI,
    provider
);

async function main() {

    const name = await token.name();
    const symbol = await token.symbol();
    const decimals = await token.decimals();
    const totalSupply = await token.totalSupply();

    console.log("Name:", name);
    console.log("Symbol:", symbol);
    console.log("Decimals:", decimals);

    console.log(
        "Total Supply:",
        ethers.formatUnits(totalSupply, decimals),
        symbol
    );
}

main();
