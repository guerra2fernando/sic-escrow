const { ethers } = require('ethers');

// Autonomous Agent Demo: SIC Escrow Full Lifecycle
// Issue #25 — demonstrates agent-driven escrow interaction
// Set env vars: PRIVATE_KEY_DEPLOYER, PRIVATE_KEY_BUYER, PRIVATE_KEY_SELLER, CONTRACT_ADDRESS, RPC_URL

const ABI = [
  'function createEscrow(address buyer, address seller, uint256 amount) returns (uint256)',
  'function deposit(uint256 escrowId) payable',
  'function confirmDelivery(uint256 escrowId)',
  'function getEscrow(uint256 escrowId) view returns (address buyer, address seller, uint256 amount, bool deposited, bool delivered, bool released)'
];

async function runDemo() {
  const provider = new ethers.JsonRpcProvider(process.env.RPC_URL || 'https://sepolia.base.org');
  const deployer = new ethers.Wallet(process.env.PRIVATE_KEY_DEPLOYER || '0xac0974bec39a17e36ba4a6b4d238ff944bacb478c2d05d352a60e1a1b2bfa39b', provider);
  const buyer = new ethers.Wallet(process.env.PRIVATE_KEY_BUYER || '0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d', provider);
  const seller = new ethers.Wallet(process.env.PRIVATE_KEY_SELLER || '0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a', provider);

  const contractAddress = process.env.CONTRACT_ADDRESS;
  if (!contractAddress) { console.error('ERROR: Set CONTRACT_ADDRESS env var'); process.exit(1); }

  const escrow = new ethers.Contract(contractAddress, ABI, deployer);
  const amount = ethers.parseEther('0.001');

  console.log('=== SIC Escrow Autonomous Agent Demo ===');
  console.log(`Deployer: ${deployer.address}`);
  console.log(`Buyer:    ${buyer.address}`);
  console.log(`Seller:   ${seller.address}`);
  console.log(`Amount:   ${ethers.formatEther(amount)} ETH`);

  // Step 1: Create escrow
  console.log('\n[1/4] Creating escrow...');
  const tx1 = await escrow.createEscrow(buyer.address, seller.address, amount);
  const receipt1 = await tx1.wait();
  const escrowId = 0; // first escrow
  console.log(`  Escrow created. TxHash: ${receipt1.hash}`);

  // Step 2: Buyer deposits
  console.log('\n[2/4] Buyer depositing funds...');
  const escrowAsBuyer = escrow.connect(buyer);
  const tx2 = await escrowAsBuyer.deposit(escrowId, { value: amount });
  const receipt2 = await tx2.wait();
  console.log(`  Deposit confirmed. TxHash: ${receipt2.hash}`);

  // Step 3: Check state
  const state = await escrow.getEscrow(escrowId);
  console.log(`\n[3/4] Escrow state: deposited=${state.deposited}, released=${state.released}`);

  // Step 4: Buyer confirms delivery — releases funds to seller
  console.log('\n[4/4] Buyer confirming delivery (releases funds to seller)...');
  const tx3 = await escrowAsBuyer.confirmDelivery(escrowId);
  const receipt3 = await tx3.wait();
  console.log(`  Delivery confirmed. TxHash: ${receipt3.hash}`);

  const finalState = await escrow.getEscrow(escrowId);
  console.log(`\n=== COMPLETE === released=${finalState.released}`);
  console.log('Autonomous agent successfully executed full escrow lifecycle.');
}

runDemo().catch(console.error);