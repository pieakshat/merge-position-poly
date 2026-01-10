import { Hex } from "viem";
import { ethers } from "ethers";
import ctf_abi from "./contract_abi.json";
import { env } from "./env";
import { Transaction } from "@polymarket/builder-relayer-client";
import {
    createRelayClient,
    encodeMergePositions,
    encodeRedeemPosition,
    CTF_ADDRESS
} from "./relaytxn";

const provider = new ethers.AlchemyProvider(137, env.ALCHEMY_API_KEY);
const wallet = new ethers.Wallet(env.PRIVATE_KEY, provider);

const contract = new ethers.Contract(env.CTF_ADDRESS, ctf_abi, provider);
const contractWithSigner = contract.connect(wallet);

/**
 * Merges positions to receive collateral (gasless via Builder Relayer)
 * Converts YES + NO tokens back to USDC (before resolution)
 * 
 * @param conditionId - The ID of the condition to merge on (bytes32 hex string)
 * @param amount - The number of full sets to merge in USDC (6 decimals), e.g., 2 USDC = 2000000n
 * @returns Transaction result from relayer
 */
export async function mergePositionsGasless(
    conditionId: Hex,
    amount: bigint
): Promise<any> {
    console.log(`[MERGE] Merging ${amount / 1000000n} USDC worth of positions...`);
    console.log(`   Condition ID: ${conditionId}`);
    console.log(`   Target: CTF Contract (${CTF_ADDRESS})`);
    console.log(`   Using parent=0 for CLOB tokens`);

    // Create relayer client
    const client = await createRelayClient();

    // Encode the merge call data
    const data = encodeMergePositions(conditionId, amount);

    // Create transaction object
    const transaction: Transaction = {
        to: CTF_ADDRESS,
        data: data,
        value: "0"
    };

    // Execute via Builder Relayer (gasless)
    const response = await client.execute([transaction], "CTF Merge via Builder Relayer");

    console.log(`   Transaction submitted via relayer`);
    console.log(`   Transaction ID: ${response.transactionID}`);

    // Wait for transaction to be mined
    const result = await response.wait();

    if (result?.transactionHash) {
        console.log(`   TX Hash: ${result.transactionHash}`);
        console.log(`   View: https://polygonscan.com/tx/${result.transactionHash}`);
    }

    return result;
}

/**
 * Redeems positions after market resolution (gasless via Builder Relayer)
 * Claims USDC after market resolution
 * 
 * @param conditionId - The ID of the condition to redeem (bytes32 hex string)
 * @param indexSets - Outcome index sets to redeem, default [1, 2] for YES and NO
 * @returns Transaction result from relayer
 */
export async function redeemPositionsGasless(
    conditionId: Hex,
    indexSets: bigint[] = [1n, 2n]
): Promise<any> {
    console.log(`[REDEEM] Redeeming positions after resolution...`);
    console.log(`   Condition ID: ${conditionId}`);
    console.log(`   Index Sets: [${indexSets.join(", ")}]`);
    console.log(`   Target: CTF Contract (${CTF_ADDRESS})`);
    console.log(`   Using parent=0 for CLOB tokens`);

    // Create relayer client
    const client = await createRelayClient();

    // Encode the redeem call data
    const data = encodeRedeemPosition(conditionId, indexSets);

    // Create transaction object
    const transaction: Transaction = {
        to: CTF_ADDRESS,
        data: data,
        value: "0"
    };

    // Execute via Builder Relayer (gasless)
    const response = await client.execute([transaction], "CTF Redemption via Builder Relayer");

    console.log(`   Transaction submitted via relayer`);
    console.log(`   Transaction ID: ${response.transactionID}`);

    // Wait for transaction to be mined
    const result = await response.wait();

    if (result?.transactionHash) {
        console.log(`   TX Hash: ${result.transactionHash}`);
        console.log(`   View: https://polygonscan.com/tx/${result.transactionHash}`);
    }

    return result;
}

/**
 * Merges positions to receive collateral (direct transaction - requires gas)
 * Converts YES + NO tokens back to USDC (before resolution)
 * 
 * @param conditionId - The ID of the condition to merge on
 * @param partition - An array of disjoint index sets representing a nontrivial partition of the outcome slots
 * @param amount - The number of full sets to merge (also the amount of collateral to receive)
 * @returns Transaction receipt
 */
export async function mergePositions(
    conditionId: string,
    partition: bigint[],
    amount: bigint
): Promise<ethers.ContractTransactionReceipt> {
    // these remain constant for every call 
    const parentCollectionId = ethers.ZeroHash;
    const collateralToken = env.USDC_ADDRESS;

    const tx = await (contractWithSigner as any).mergePositions(
        collateralToken,
        parentCollectionId,
        conditionId,
        partition,
        amount
    );

    console.log(`Transaction submitted: ${tx.hash}`);
    const receipt = await tx.wait();
    console.log(`Transaction confirmed in block: ${receipt?.blockNumber}`);

    return receipt!;
}