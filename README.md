# Web3 Demo (Hardhat + Foundry + React/ethers v6)

## Structure
- `contracts/DemoToken.sol` — ERC20 with Ownable mint (OpenZeppelin)
- `scripts/deploy.js` — Hardhat deploy script
- `foundry/` — Foundry config & tests (`forge`)
- `frontend/` — Vite + React + ethers v6 demo UI

## Prereqs
- Node.js 18+
- pnpm/npm/yarn
- MetaMask (for frontend)
- Foundry (`curl -L https://foundry.paradigm.xyz | bash` then `foundryup`)

## Hardhat (compile & deploy)
```bash
pnpm i   # or npm i
cp .env.example .env  # fill PRIVATE_KEY, RPC_URL, ETHERSCAN_API_KEY
pnpm compile
pnpm deploy:sepolia
# then (optional) verify):
pnpm verify:sepolia <deployed_address>
```

## Foundry (tests)
```bash
cd foundry
forge init --no-commit  # if you don't have a foundry structure yet
forge install OpenZeppelin/openzeppelin-contracts --no-commit
forge install foundry-rs/forge-std --no-commit
# go back to repo root (this README level) if needed:
forge test -vv
```

## Frontend (React + ethers v6)
```bash
cd frontend
pnpm i  # or npm i
cp .env.example .env  # set VITE_TOKEN_ADDR=<your deployed token address>
pnpm dev
```
Open http://localhost:5173 and connect MetaMask (make sure it’s on the same network).

## Notes
- Use a testnet like Sepolia.
- For production, prefer wagmi + viem + RainbowKit for wallet UX.
