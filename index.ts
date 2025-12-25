import { ethers } from "ethers";
import ctf_abi from "./contract_abi.json";
import { env } from "./env";

const provider = new ethers.AlchemyProvider(137, env.ALCHEMY_API_KEY);
const wallet = new ethers.Wallet(env.PRIVATE_KEY, provider);

const contract = new ethers.Contract(env.CTF_ADDRESS, ctf_abi, provider);
const contractWithSigner = contract.connect(wallet);

/**
 * Merges positions to receive collateral
 * @param conditionId - The ID of the condition to merge on
 * @param partition - An array of disjoint index sets representing a nontrivial partition of the outcome slots
 * @param amount - The number of full sets to merge (also the amount of collateral to receive)
 * @returns Transaction receipt
 */
async function mergePositions(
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