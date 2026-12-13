#!/usr/bin/env bash
set -euo pipefail

# sic-escrow v0.4 — Base Sepolia deployment script
# Requires: PRIVATE_KEY, RPC_URL (Base Sepolia)

: "${PRIVATE_KEY:?PRIVATE_KEY must be set}"
: "${RPC_URL:?RPC_URL must be set (Base Sepolia)}"

echo "Deploying sic-escrow v0.4 to Base Sepolia..."

forge script script/Deploy.s.sol:DeployScript \
  --rpc-url "$RPC_URL" \
  --private-key "$PRIVATE_KEY" \
  --broadcast \
  --verify \
  --etherscan-api-key "${BASESCAN_API_KEY:-}" \
  -vvvv

echo "Deployment complete. Check above for contract addresses."