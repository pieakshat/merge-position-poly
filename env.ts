function getEnvVar(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing required environment variable: ${name}`);
    }
    return value;
}

export const env = {
    ALCHEMY_API_KEY: getEnvVar("ALCHEMY_API_KEY"),
    CTF_ADDRESS: getEnvVar("CTF_ADDRESS"),
    PRIVATE_KEY: getEnvVar("PRIVATE_KEY"),
    USDC_ADDRESS: getEnvVar("USDC_ADDRESS"),
    POLY_BUILDER_API_KEY: getEnvVar("POLY_BUILDER_API_KEY"),
    POLY_BUILDER_SECRET: getEnvVar("POLY_BUILDER_SECRET"),
    POLY_BUILDER_PASSPHRASE: getEnvVar("POLY_BUILDER_PASSPHRASE"),
    RPC_URL: getEnvVar("RPC_URL"),
} as const;

