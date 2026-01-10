# Polymarket CTF Split/Merge/Redeem - Gasless Operations

Gas-free operations for Polymarket Conditional Token Framework (CTF) positions using the Builder Relayer API on Polygon Mainnet.

## Overview

This TypeScript project enables gasless (sponsored) transactions for Polymarket CTF operations:
- **Split**: Convert USDC into YES + NO outcome tokens
- **Merge**: Convert YES + NO tokens back to USDC (before resolution)
- **Redeem**: Claim USDC after market resolution

All operations are executed via the Builder Relayer, which sponsors gas fees, making transactions completely free for users.

## Features

- ✅ Gasless transactions via Builder Relayer
- ✅ PROXY wallet support (Polymarket Proxy wallet)
- ✅ Direct CTF contract calls (CLOB tokens)
- ✅ TypeScript with full type safety
- ✅ Uses viem and ethers.js for blockchain interactions

## Prerequisites

- Node.js 18+ and pnpm 10.14.0+
- A Polymarket Builder Relayer API key (get from Polymarket)
- An Ethereum private key (for signing transactions)
- Polygon Mainnet RPC endpoint (Alchemy, Infura, etc.)

## Installation

1. **Clone the repository** (or navigate to the project directory)

2. **Install dependencies:**
   ```bash
   pnpm install
   ```

3. **Set up environment variables** (see Configuration section below)

## Configuration

Create a `.env` file in the project root with the following variables:

```env
# Ethereum Private Key (0x prefixed)
PRIVATE_KEY=0x...

# Polygon RPC URL
RPC_URL=https://polygon-rpc.com
# Or use Alchemy/Infura:
# RPC_URL=https://polygon-mainnet.g.alchemy.com/v2/YOUR_API_KEY

# Alchemy API Key (for ethers provider)
ALCHEMY_API_KEY=your_alchemy_api_key

# Polymarket Contract Addresses (Polygon Mainnet)
CTF_ADDRESS=0x4d97dcd97ec945f40cf65f87097ace5ea0476045
USDC_ADDRESS=0x2791bca1f2de4661ed88a30c99a7a9449aa84174

# Builder Relayer Credentials (from Polymarket)
POLY_BUILDER_API_KEY=your_builder_api_key
POLY_BUILDER_SECRET=your_builder_secret
POLY_BUILDER_PASSPHRASE=your_builder_passphrase
```

### Getting Builder Relayer Credentials

1. Contact Polymarket to get Builder Relayer API access
2. You'll receive:
   - API Key
   - Secret
   - Passphrase

These credentials authenticate your requests to the Builder Relayer API.

## Project Structure

```
.
├── index.ts           # Main functions: mergePositionsGasless, redeemPositionsGasless
├── relaytxn.ts        # Relayer client setup and encoding functions
├── env.ts             # Environment variable validation
├── contract_abi.json  # CTF contract ABI
└── package.json       # Dependencies
```

## Usage

### Import Functions

```typescript
import { mergePositionsGasless, redeemPositionsGasless } from "./index";
import { Hex } from "viem";
```

### Merge Positions (Gasless)

Convert YES + NO tokens back to USDC before market resolution:

```typescript
// Example: Merge 2 USDC worth of positions
const conditionId = "0x..." as Hex; // Market condition ID
const amount = 2000000n; // 2 USDC (6 decimals: 1 USDC = 1000000n)

const result = await mergePositionsGasless(conditionId, amount);

if (result?.transactionHash) {
    console.log(`Transaction confirmed: ${result.transactionHash}`);
}
```

**Parameters:**
- `conditionId` (Hex): The market condition ID (bytes32 hex string)
- `amount` (bigint): Amount in USDC with 6 decimals (e.g., `2000000n` = 2 USDC)

**Returns:** Transaction result object with `transactionHash` when mined

### Redeem Positions (Gasless)

Claim USDC after market resolution:

```typescript
// Example: Redeem positions after resolution
const conditionId = "0x..." as Hex; // Market condition ID
const indexSets = [1n, 2n]; // YES (1) and NO (2) - optional, defaults to [1n, 2n]

const result = await redeemPositionsGasless(conditionId, indexSets);

if (result?.transactionHash) {
    console.log(`Redemption confirmed: ${result.transactionHash}`);
}
```

**Parameters:**
- `conditionId` (Hex): The market condition ID (bytes32 hex string)
- `indexSets` (bigint[]): Optional, defaults to `[1n, 2n]` for YES and NO outcomes

**Returns:** Transaction result object with `transactionHash` when mined

## Complete Example

```typescript
import { mergePositionsGasless, redeemPositionsGasless } from "./index";
import { Hex } from "viem";

async function example() {
    // Market condition ID (get from Polymarket API or market data)
    const conditionId = "0x1234567890abcdef..." as Hex;
    
    // Merge 5 USDC worth of positions
    console.log("Merging positions...");
    const mergeResult = await mergePositionsGasless(conditionId, 5000000n);
    console.log(`Merge TX: ${mergeResult?.transactionHash}`);
    
    // Later, after market resolution, redeem
    console.log("Redeeming positions...");
    const redeemResult = await redeemPositionsGasless(conditionId);
    console.log(`Redeem TX: ${redeemResult?.transactionHash}`);
}

example().catch(console.error);
```

## Finding Market Condition IDs

You can find condition IDs from:
1. **Polymarket API**: `https://gamma-api.polymarket.com/markets`
2. **Market URLs**: Extract from Polymarket market page URLs
3. **CLOB API**: `https://clob.polymarket.com/book?token_id=<token_id>`

Example API call:
```bash
curl "https://gamma-api.polymarket.com/markets?closed=false&limit=10" | jq '.[0].conditionId'
```

## Important Notes

### CLOB Tokens vs Internal Tokens

- **This project uses CLOB tokens** (traded on Polymarket's order book)
- Uses `parentCollectionId = bytes32(0)` (zero bytes32)
- **DO NOT** use the NegRisk Adapter - it's for internal position tokens only
- Calling CTF contract directly with `parent=0` gives you CLOB token IDs

### Gasless Transactions

- All transactions are sponsored by the Builder Relayer
- No MATIC/POL needed in your wallet for gas
- Transactions are executed via PROXY wallet (Polymarket Proxy)
- First transaction may take longer (proxy wallet deployment)

### Amount Format

- USDC uses **6 decimals**
- `1 USDC = 1000000n` (bigint)
- `2.5 USDC = 2500000n`
- Always use `bigint` type, not numbers

### Transaction States

The relayer returns transaction states:
- `STATE_NEW`: Transaction submitted
- `STATE_EXECUTED`: Transaction executed
- `STATE_MINED`: Transaction mined (confirmed)
- `STATE_CONFIRMED`: Transaction fully confirmed
- `STATE_FAILED`: Transaction failed

The `wait()` method polls until `STATE_MINED` or `STATE_CONFIRMED`.

## Troubleshooting

### "Missing required environment variable"
- Ensure all variables in `.env` are set
- Check variable names match exactly (case-sensitive)

### "Transaction failed"
- Check you have sufficient USDC balance (for split) or token balance (for merge/redeem)
- Verify USDC is approved to CTF contract (for split operations)
- Ensure condition ID is correct and market exists

### "Relayer authentication failed"
- Verify Builder Relayer credentials are correct
- Check API key hasn't expired
- Ensure you're using the correct relayer URL

### "Insufficient token balance"
- For merge: You need equal amounts of YES and NO tokens
- For redeem: Market must be resolved first
- Check balances using CTF contract `balanceOf()` function

## Development

### Building

```bash
# Compile TypeScript
npx tsc
```

### Type Checking

```bash
# Check types without building
npx tsc --noEmit
```

## Contract Addresses (Polygon Mainnet)

- **CTF Contract**: `0x4d97dcd97ec945f40cf65f87097ace5ea0476045`
- **USDC**: `0x2791bca1f2de4661ed88a30c99a7a9449aa84174`
- **Relayer URL**: `https://relayer-v2.polymarket.com/`

## Security Notes

⚠️ **Never commit your `.env` file** - it contains sensitive credentials
⚠️ **Keep your private key secure** - anyone with it can control your wallet
⚠️ **Use environment variables** - never hardcode credentials in code

## License

ISC

## Support

For issues related to:
- **This project**: Open an issue in the repository
- **Builder Relayer API**: Contact Polymarket support
- **CTF Contract**: Check Polymarket documentation

## References

- [Polymarket Documentation](https://docs.polymarket.com/)
- [Builder Relayer Client](https://www.npmjs.com/package/@polymarket/builder-relayer-client)
- [Conditional Token Framework](https://github.com/gnosis/conditional-tokens-contracts)
