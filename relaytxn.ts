import { createWalletClient, http, Hex, encodeFunctionData } from "viem";
import { Address, privateKeyToAccount } from "viem/accounts";
import { polygon } from "viem/chains";
import { RelayClient, RelayerTxType } from "@polymarket/builder-relayer-client";
import { BuilderConfig } from "@polymarket/builder-signing-sdk";
import { env } from "./env";
import ctf_abi from "./contract_abi.json";

const CTF_ADDRESS = env.CTF_ADDRESS as Address;
const USDC_ADDRESS = env.USDC_ADDRESS as Address;
const ZERO_BYTES32 = "0x0000000000000000000000000000000000000000000000000000000000000000" as Hex;

async function createRelayClient() {
    const account = privateKeyToAccount(env.PRIVATE_KEY as Hex);
    const wallet = createWalletClient({
        account,
        chain: polygon,
        transport: http(env.RPC_URL)
    })

    const builderConfig = new BuilderConfig({
        localBuilderCreds: {
            key: process.env.POLY_BUILDER_API_KEY!,
            secret: process.env.POLY_BUILDER_SECRET!,
            passphrase: process.env.POLY_BUILDER_PASSPHRASE!
        }
    });

    const RELAYER_URL = "https://relayer-v2.polymarket.com/";
    const CHAIN_ID = 137;

    const client = new RelayClient(
        RELAYER_URL,
        CHAIN_ID,
        wallet,
        builderConfig,
        RelayerTxType.PROXY
    );

    return client;
}

function encodeSplitPosition(
    conditionId: Hex,
    amount: bigint
): Hex {
    return encodeFunctionData({
        abi: ctf_abi,
        functionName: "splitPosition",
        args: [
            USDC_ADDRESS,
            ZERO_BYTES32,
            conditionId,
            [1n, 2n],
            amount // amount in 6 decimals
        ]
    })
}

function encodeMergePositions(
    conditionId: Hex,
    amount: bigint
): Hex {
    return encodeFunctionData({
        abi: ctf_abi,
        functionName: "mergePositions",
        args: [
            USDC_ADDRESS,
            ZERO_BYTES32,
            conditionId,
            [1n, 2n],
            amount // amount in 6 decimals 2 USDC = 2000000n
        ]
    })
}

function encodeRedeemPosition(
    conditionId: Hex,
    indexSets: bigint[] = [1n, 2n],
): Hex {
    return encodeFunctionData({
        abi: ctf_abi,
        functionName: "redeemPositions",
        args: [
            USDC_ADDRESS,
            ZERO_BYTES32,
            conditionId,
            indexSets
        ]
    })
}

export {
    createRelayClient,
    encodeSplitPosition,
    encodeMergePositions,
    encodeRedeemPosition,
    CTF_ADDRESS,
    USDC_ADDRESS
};

