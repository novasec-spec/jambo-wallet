const { ethers } = require("ethers");

const RPC_URL = "https://ethereum-sepolia-rpc.publicnode.com";

const CONTRACT_ADDRESS =
    "0x5301Cd0F150532E8b0b4f0A4c2626B92c1C9aC47";

const WALLET_ADDRESS =
    "0xF6B6e5720a9EeA2b42AD6ac9b3b832BCbf75664C";

const provider = new ethers.JsonRpcProvider(RPC_URL);

const ABI = [
    "function name() view returns (string)",
    "function symbol() view returns (string)",
    "function decimals() view returns (uint8)",
    "function totalSupply() view returns (uint256)",
    "function balanceOf(address) view returns (uint256)"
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

    const balance = await token.balanceOf(
        WALLET_ADDRESS
    );

    console.log("Token:", name);
    console.log("Symbol:", symbol);

    console.log(
        "Balance:",
        ethers.formatUnits(balance, decimals),
        symbol
    );
}

main();
