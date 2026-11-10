const { ethers } = window;


// =====================================================
// Jambo Coin Contract
// =====================================================

const CONTRACT_ADDRESS =
    "0x5301Cd0F150532E8b0b4f0A4c2626B92c1C9aC47";


const ABI = [

    // Token information
    "function name() view returns (string)",
    "function symbol() view returns (string)",
    "function decimals() view returns (uint8)",

    // Balance
    "function balanceOf(address) view returns (uint256)",

    // Sending
    "function transfer(address,uint256) returns (bool)",

    // Transfer event
    "event Transfer(address indexed from, address indexed to, uint256 value)"
];


// =====================================================
// HTML Elements
// =====================================================

const connectButton =
    document.getElementById("connectButton");

const sendButton =
    document.getElementById("sendButton");

const walletElement =
    document.getElementById("wallet");

const balanceElement =
    document.getElementById("balance");

const tokenInfoElement =
    document.getElementById("tokenInfo");

const recipientElement =
    document.getElementById("recipient");

const amountElement =
    document.getElementById("amount");

const statusElement =
    document.getElementById("status");

const historyElement =
    document.getElementById("history");


// =====================================================
// Blockchain Variables
// =====================================================

let provider;
let token;
let decimals;


// =====================================================
// Button Events
// =====================================================

connectButton.addEventListener(
    "click",
    connectWallet
);

sendButton.addEventListener(
    "click",
    sendJB
);


// =====================================================
// Connect MetaMask
// =====================================================

async function connectWallet() {

    if (!window.ethereum) {

        alert(
            "MetaMask is not installed."
        );

        return;
    }


    try {

        // Ask MetaMask for permission

        const accounts =
            await window.ethereum.request({
                method: "eth_requestAccounts"
            });


        const address =
            accounts[0];


        // Create provider

        provider =
            new ethers.BrowserProvider(
                window.ethereum
            );


        // Create contract object

        token =
            new ethers.Contract(
                CONTRACT_ADDRESS,
                ABI,
                provider
            );


        // Display wallet

        walletElement.textContent =
            address;


        // Read decimals

        decimals =
            await token.decimals();


        // Read token information

        const tokenName =
            await token.name();

        const tokenSymbol =
            await token.symbol();


        tokenInfoElement.textContent =
            `${tokenName} (${tokenSymbol}) — ${decimals} decimals`;


        // Read balance

        await updateBalance(address);


        // Load transaction history

        await loadTransactionHistory(address);


        statusElement.textContent =
            "Wallet connected successfully.";

    }

    catch (error) {

        console.error(error);

        statusElement.textContent =
            "Error connecting wallet.";

    }
}


// =====================================================
// Update Balance
// =====================================================

async function updateBalance(address) {

    const balance =
        await token.balanceOf(address);


    const formattedBalance =
        ethers.formatUnits(
            balance,
            decimals
        );


    balanceElement.textContent =
        `${formattedBalance} JB`;
}


// =====================================================
// Send JB
// =====================================================

async function sendJB() {

    try {

        // Make sure wallet is connected

        if (!provider || !token) {

            alert(
                "Connect MetaMask first."
            );

            return;
        }


        // Read form values

        const recipient =
            recipientElement.value.trim();

        const amountInput =
            amountElement.value.trim();


        // Validate recipient

        if (!ethers.isAddress(recipient)) {

            statusElement.textContent =
                "❌ Invalid recipient address.";

            return;
        }


        // Validate amount

        if (
            amountInput === "" ||
            Number(amountInput) <= 0
        ) {

            statusElement.textContent =
                "❌ Enter a valid amount.";

            return;
        }


        // Get MetaMask signer

        const signer =
            await provider.getSigner();


        // Connect contract to signer

        const tokenWithSigner =
            token.connect(signer);


        // Convert human JB into
        // blockchain units

        const amount =
            ethers.parseUnits(
                amountInput,
                decimals
            );


        statusElement.textContent =
            "Waiting for MetaMask approval...";


        // Send transaction

        const tx =
            await tokenWithSigner.transfer(
                recipient,
                amount
            );


        // Transaction submitted

        statusElement.innerHTML =
            `Transaction submitted:<br>
            <a
                href="https://sepolia.etherscan.io/tx/${tx.hash}"
                target="_blank"
            >
                ${tx.hash}
            </a>`;


        // Wait for confirmation

        const receipt =
            await tx.wait();


        console.log(
            "Transaction receipt:",
            receipt
        );


        statusElement.textContent =
            "✅ Transaction confirmed!";


        // Get current wallet

        const accounts =
            await window.ethereum.request({
                method: "eth_accounts"
            });


        const address =
            accounts[0];


        // Refresh balance

        await updateBalance(address);


        // Refresh transaction history

        await loadTransactionHistory(address);


        // Clear form

        recipientElement.value = "";
        amountElement.value = "";

    }

    catch (error) {

        console.error(error);


        if (
            error.code ===
            "ACTION_REJECTED"
        ) {

            statusElement.textContent =
                "❌ Transaction rejected in MetaMask.";

        }

        else {

            statusElement.textContent =
                "❌ Transaction failed. Check the browser console.";

        }
    }
}


// =====================================================
// Load Transaction History
// =====================================================

async function loadTransactionHistory(address) {

    try {

        historyElement.textContent =
            "Loading transactions...";


        // -------------------------------------------------
        // Find transfers SENT by this wallet
        // -------------------------------------------------

        const sentFilter =
            token.filters.Transfer(
                address,
                null,
                null
            );


        const sentEvents =
            await token.queryFilter(
                sentFilter,
                -5000,
                "latest"
            );


        // -------------------------------------------------
        // Find transfers RECEIVED by this wallet
        // -------------------------------------------------

        const receivedFilter =
            token.filters.Transfer(
                null,
                address,
                null
            );


        const receivedEvents =
            await token.queryFilter(
                receivedFilter,
                -5000,
                "latest"
            );


        // Combine both lists

        const events = [
            ...sentEvents,
            ...receivedEvents
        ];


        // Remove duplicate events

        const uniqueEvents =
            Array.from(
                new Map(
                    events.map(event => [
                        event.transactionHash +
                        "-" +
                        event.index,

                        event
                    ])
                ).values()
            );


        // No transactions

        if (
            uniqueEvents.length === 0
        ) {

            historyElement.textContent =
                "No transactions found.";

            return;
        }


        // Sort newest first

        uniqueEvents.sort(
            (a, b) =>
                Number(b.blockNumber) -
                Number(a.blockNumber)
        );


        // Clear old history

        historyElement.innerHTML = "";


        // -------------------------------------------------
        // Process every event
        // -------------------------------------------------

        for (
            const event of uniqueEvents
        ) {

            const from =
                event.args[0];

            const to =
                event.args[1];

            const value =
                event.args[2];


            const formattedValue =
                ethers.formatUnits(
                    value,
                    decimals
                );


            // Determine whether sent
            // or received

            const isSent =
                from.toLowerCase() ===
                address.toLowerCase();


            // -------------------------------------------------
            // Get block timestamp
            // -------------------------------------------------

            const block =
                await provider.getBlock(
                    event.blockNumber
                );


            let dateText =
                "Unknown date";


            if (block) {

                const date =
                    new Date(
                        Number(block.timestamp) *
                        1000
                    );


                dateText =
                    date.toLocaleString();
            }


            // -------------------------------------------------
            // Create transaction element
            // -------------------------------------------------

            const item =
                document.createElement("div");


            item.style.border =
                "1px solid #ccc";

            item.style.padding =
                "10px";

            item.style.marginBottom =
                "10px";


            // -------------------------------------------------
            // Sent transaction
            // -------------------------------------------------

            if (isSent) {

                item.innerHTML = `

                    <strong>
                        ↑ Sent ${formattedValue} JB
                    </strong>

                    <br>

                    To:
                    <code>${to}</code>

                    <br>

                    Block:
                    ${event.blockNumber}

                    <br>

                    Date:
                    ${dateText}

                    <br>

                    Transaction:

                    <a
                        href="https://sepolia.etherscan.io/tx/${event.transactionHash}"
                        target="_blank"
                    >
                        View on Etherscan
                    </a>

                `;

            }

            // -------------------------------------------------
            // Received transaction
            // -------------------------------------------------

            else {

                item.innerHTML = `

                    <strong>
                        ↓ Received ${formattedValue} JB
                    </strong>

                    <br>

                    From:
                    <code>${from}</code>

                    <br>

                    Block:
                    ${event.blockNumber}

                    <br>

                    Date:
                    ${dateText}

                    <br>

                    Transaction:

                    <a
                        href="https://sepolia.etherscan.io/tx/${event.transactionHash}"
                        target="_blank"
                    >
                        View on Etherscan
                    </a>

                `;
            }


            historyElement.appendChild(
                item
            );
        }

    }

    catch (error) {

        console.error(error);

        historyElement.textContent =
            "❌ Could not load transaction history.";

    }
}
