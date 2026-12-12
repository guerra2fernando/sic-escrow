# SIC Escrow — Autonomous Agent Demo

Demonstrates a machine agent autonomously executing the full SIC escrow lifecycle on Base Sepolia.

## What it does

1. Creates an escrow between buyer and seller
2. Buyer deposits the agreed amount
3. Checks escrow state programmatically
4. Buyer confirms delivery — funds release to seller automatically

No human intervention at any step. The agent drives the entire flow.

## Setup

```bash
cd agent-demo
npm init -y
npm install ethers
```

## Environment variables

| Variable | Description |
|---|---|
| `CONTRACT_ADDRESS` | Deployed SIC escrow contract address |
| `RPC_URL` | Base Sepolia RPC (default: https://sepolia.base.org) |
| `PRIVATE_KEY_DEPLOYER` | Deployer private key |
| `PRIVATE_KEY_BUYER` | Buyer private key |
| `PRIVATE_KEY_SELLER` | Seller private key |

## Run

```bash
CONTRACT_ADDRESS=0x... node demo.js
```

## Payout address

If this submission is accepted, please send the 10 USDC bounty to:
`0x6bf8ac13aaf4c928b75998cf06ce256e59936400` (USDC on Base)