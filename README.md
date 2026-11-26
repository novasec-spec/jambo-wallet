# Jambo Wallet

A browser wallet for **Jambo Coin (JB)**, an ERC-20 test token on the Ethereum
**Sepolia** testnet. Connect MetaMask, see your JB balance, send JB and view
your transaction history.

> Testnet only. JB has no real value.

## Features

- Connect a wallet with MetaMask
- Live JB balance
- Send JB to any address
- Transaction history

## Project layout

| Path | Purpose |
|---|---|
| `public/index.html`, `public/app.js` | The wallet web app |
| `index.js` | Checks the connection to Sepolia and prints the latest block |
| `indeX.js`, `bg.js` | Read the token's name, symbol, decimals and total supply |
| `jambo.js` | Reads token info and the balance of one wallet address |

All scripts use the public Sepolia RPC at `ethereum-sepolia-rpc.publicnode.com`.

## Getting started

```bash
npm install
node index.js        # check the network connection
node jambo.js        # read token info and a wallet balance
npx serve public     # open the wallet in your browser
```

You need MetaMask set to the Sepolia network, plus some Sepolia ETH for gas
(from any Sepolia faucet).
