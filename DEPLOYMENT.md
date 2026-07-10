# PUSD Deployment Information

> Authoritative source: [`contracts/deployed.txt`](contracts/deployed.txt). This
> file mirrors the latest deployment for human reference.

## Current deployment — Deployment 6, fresh full redeploy on V2.1 logic (2026-05-18)

> ADR: [docs/design/decisions/0006-direct-vault-deposit.md](docs/design/decisions/0006-direct-vault-deposit.md)
>
> Deployment 6 redeployed all four proxies because four USDT wrapper addresses
> on Donut changed and a new USDC.bsc wrapper was added (BNB pair naming
> migrated `.bnb` → `.bsc` in the manager registry). Contract logic is
> unchanged from V2.1 (Deployment 5, 2026-05-06).

### Contract Addresses (Push Chain Donut Testnet, chain 42101)

| Contract                    | Proxy                                        | Latest impl                                  |
| --------------------------- | -------------------------------------------- | -------------------------------------------- |
| PUSD                        | `0x774c799646bB60103e38Fd65b18D81bbDD1Aa760` | `0x8C9f40792079dA0FBb4e95Fc175a067e2a5f5322` (Deployment 6) |
| PUSDManager (v2.1 logic)    | `0x775A23E81fCd1f9C2997663b45401bEe80e4242A` | `0x04785d6214151C607ae6D800FB2f7c405BFDEe93` (Deployment 6) |
| PUSDPlusVault (v2.1 logic)  | `0x9C7A8Bae46d4dd0496bD3016d1D8FB9e83E68F16` | `0xA82591c7c1b978A918b905c6f5347E6Da3169327` (Deployment 6) |
| InsuranceFund               | `0x995348eABc39ecdF591b8A93B3568Dc3C1c0BBAD` | `0xC21F074681F35BDA10102588D0fC3Fe6220E028e` (Deployment 6) |
| V3Math library              | n/a (linked at deploy)                       | see [`contracts/deployed.txt`](contracts/deployed.txt) |
| Admin / Deployer            | `0xA1c1AF949C5752E9714cFE54f444cE80f078069A` |                                              |

All four contracts are UUPS proxies — interact via the proxy address only.

### V2.1 changes summary

- **PUSDManager.depositToPlus rewrite**: direct path forwards reserves directly to vault (no PUSD round-trip); wrap path basket-redeems caller's PUSD into vault inventory. Function-body-only — storage layout below `__gap_v2` unchanged.
- **PUSDPlusVault**: `_convertIdleReservesToPusd` drains preferred asset first; `rebalance` permissionless after a 1h cooldown (KEEPER bypasses); new `setPublicRebalanceCooldown` setter (capped at 24h).
- **Storage**: PUSDPlusVault gained one slot for `(lastRebalanceAt, publicRebalanceCooldown)` packed; `__gap[40]` → `__gap[39]`.
- **Pre-upgrade**: POOL_ADMIN ran `PopulateVaultBasket.s.sol` so all 9 supported tokens are in `vault.basket` (required by direct-deposit defensive `inBasket` check).
- **Post-upgrade**: `setPublicRebalanceCooldown(3600)` called (UUPS swap doesn't re-run `initialize`); legacy 253 PUSD held by vault drained via `UnwrapLegacyPUSD.s.sol` proportional split.

### Explorer Links
- PUSD: https://donut.push.network/address/0x774c799646bB60103e38Fd65b18D81bbDD1Aa760
- PUSDManager: https://donut.push.network/address/0x775A23E81fCd1f9C2997663b45401bEe80e4242A
- PUSDPlusVault: https://donut.push.network/address/0x9C7A8Bae46d4dd0496bD3016d1D8FB9e83E68F16
- InsuranceFund: https://donut.push.network/address/0x995348eABc39ecdF591b8A93B3568Dc3C1c0BBAD

### Configuration
- **Chain ID**: 42101
- **RPC URL**: https://evm.donut.rpc.push.org/
- **Base Fee**: 0.05% (5 bps) — capped at 100 bps
- **Surplus Haircut Cap (v2)**: 1000 bps (10%) — currently 0 on every token
- **Supported Tokens**: 10 stablecoins across 5 chains (see [`contracts/deployed.txt`](contracts/deployed.txt) Deployment 6 for the current list)

### Supported Tokens

All registered with `decimals = 6`, `status = ENABLED`, `surplusHaircutBps = 0`:

| #  | Symbol     | Origin chain     | Address                                       |
| -- | ---------- | ---------------- | --------------------------------------------- |
| 0  | USDT.eth   | Ethereum Sepolia | `0x0f97A213207703923F5f0C613C9827f7C9A0f96B`  |
| 1  | USDC.eth   | Ethereum Sepolia | `0x7A58048036206bB898008b5bBDA85697DB1e5d66`  |
| 2  | USDT.sol   | Solana Devnet    | `0x4f1A3D22d170a2F4Bddb37845a962322e24f4e34`  |
| 3  | USDC.sol   | Solana Devnet    | `0x04B8F634ABC7C879763F623e0f0550a4b5c4426F`  |
| 4  | USDT.base  | Base Sepolia     | `0x148823809B853e1db187BC09A9ac909BC42F971a`  |
| 5  | USDC.base  | Base Sepolia     | `0xD7C6cA1e2c0CE260BE0c0AD39C1540de460e3Be1`  |
| 6  | USDT.arb   | Arbitrum Sepolia | `0xFE6E9DF2BbC9ce05D98b83B1365df6DcA9951891`  |
| 7  | USDC.arb   | Arbitrum Sepolia | `0x1091cCBA2FF8d2A131AE4B35e34cf3308C48572C`  |
| 8  | USDT.bsc   | BNB Testnet      | `0x731aF1Da5365259d27528557EE4aFBA4baC90ef2`  |
| 9  | USDC.bsc   | BNB Testnet      | `0x120EBf25Dad7D6a09Ad2316f23f9Be95DBb90639`  |

> Verify on-chain with `cast call $PUSDManager "getSupportedTokenAt(uint256)(address)" $i --rpc-url https://evm.donut.rpc.push.org/`.

### Build flags

`contracts/foundry.toml` carries `via_ir = true` and `evm_version = "shanghai"` — both required for `PUSDPlusVault` to fit under EIP-170.

## Frontend Setup

The frontend is located in the `app/` directory and uses:
- React + TypeScript
- Vite
- @pushchain/ui-kit for wallet connection
- ethers.js for contract interactions
- Tailwind CSS for styling

### Environment Variables
Create `app/.env.local`:
```
VITE_PUSD_ADDRESS=0x774c799646bB60103e38Fd65b18D81bbDD1Aa760
VITE_PUSD_MANAGER_ADDRESS=0x775A23E81fCd1f9C2997663b45401bEe80e4242A
VITE_PUSD_PLUS_ADDRESS=0x9C7A8Bae46d4dd0496bD3016d1D8FB9e83E68F16
VITE_INSURANCE_FUND_ADDRESS=0x995348eABc39ecdF591b8A93B3568Dc3C1c0BBAD
VITE_CHAIN_ID=42101
VITE_RPC_URL=https://evm.donut.rpc.push.org/
```

### Run Frontend
```bash
cd app
npm install
npm run dev
```

## Historical deployments

See [`contracts/deployed.txt`](contracts/deployed.txt) for Deployment 3 (pre-V2)
and earlier entries.
