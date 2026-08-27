import "@nomiclabs/hardhat-ethers";
import "@nomiclabs/hardhat-etherscan";
import "@typechain/hardhat";
import "hardhat-preprocessor";
import "hardhat-deploy";
import "hardhat-abi-exporter";
import "hardhat-change-network";

import "@nomicfoundation/hardhat-foundry";

import { config as dotenvConfig } from "dotenv";
import type { HardhatUserConfig } from "hardhat/config";
import type { NetworkUserConfig } from "hardhat/types";
import { resolve } from "path";
import fs from "fs";

import {
  ChainSlugToId,
  HardhatChainName,
  hardhatChainNameToSlug,
} from "@socket.tech/dl-core";
import { getJsonRpcUrl, rpcKeys } from "./script/helpers/networks";

const dotenvConfigPath: string = process.env.DOTENV_CONFIG_PATH || "./.env";
dotenvConfig({ path: resolve(__dirname, dotenvConfigPath) });

function getChainConfig(chain: HardhatChainName): NetworkUserConfig {
  const ownerSignerKey = process.env.OWNER_SIGNER_KEY;
  if (!ownerSignerKey) {
    throw new Error(
      "OWNER_SIGNER_KEY must be set when configuring a live network"
    );
  }

  const privateKey = ownerSignerKey.startsWith("0x")
    ? ownerSignerKey
    : `0x${ownerSignerKey}`;

  return {
    accounts: [privateKey],
    chainId: ChainSlugToId[hardhatChainNameToSlug[chain]],
    url: getJsonRpcUrl(hardhatChainNameToSlug[chain]),
  };
}

function getRemappings() {
  return fs
    .readFileSync("remappings.txt", "utf8")
    .split("\n")
    .filter(Boolean) // remove empty lines
    .map((line) => line.trim().split("="));
}

const liveNetworks = [
  HardhatChainName.ARBITRUM_SEPOLIA,
  HardhatChainName.OPTIMISM_SEPOLIA,
  HardhatChainName.POLYGON_MAINNET,
  HardhatChainName.ARBITRUM,
  HardhatChainName.BSC,
  HardhatChainName.AEVO,
  HardhatChainName.MAINNET,
  HardhatChainName.OPTIMISM,
  HardhatChainName.BSC_TESTNET,
  HardhatChainName.SEPOLIA,
  HardhatChainName.AEVO_TESTNET,
  HardhatChainName.LYRA_TESTNET,
  HardhatChainName.LYRA,
  HardhatChainName.SX_NETWORK_TESTNET,
  HardhatChainName.BASE,
  HardhatChainName.REYA_CRONOS,
  HardhatChainName.REYA,
  HardhatChainName.SYNDR_SEPOLIA_L3,
];

const hardhatNetworkDetails: Record<string, NetworkUserConfig> = {};
liveNetworks.forEach((n) => {
  const rpcKey = rpcKeys(hardhatChainNameToSlug[n]);
  // Only register live networks when their RPC endpoint is configured.
  if (!rpcKey || !process.env[rpcKey]) return;

  hardhatNetworkDetails[n] = getChainConfig(n);
});

const config: HardhatUserConfig = {
  defaultNetwork: "hardhat",
  abiExporter: {
    path: "artifacts/abi",
    flat: true,
  },
  etherscan: {
    apiKey: {
      arbitrumOne: process.env.ARBISCAN_API_KEY || "",
      arbitrumTestnet: process.env.ARBISCAN_API_KEY || "",
      arbitrumSepolia: process.env.ARBISCAN_API_KEY || "",
      bsc: process.env.BSCSCAN_API_KEY || "",
      bscTestnet: process.env.BSCSCAN_API_KEY || "",
      goerli: process.env.ETHERSCAN_API_KEY || "",
      mainnet: process.env.ETHERSCAN_API_KEY || "",
      sepolia: process.env.ETHERSCAN_API_KEY || "",
      optimisticEthereum: process.env.OPTIMISM_API_KEY || "",
      optimisticTestnet: process.env.OPTIMISM_API_KEY || "",
      optimisticSepolia: process.env.OPTIMISM_API_KEY || "",
      polygon: process.env.POLYGONSCAN_API_KEY || "",
      base: process.env.BASESCAN_API_KEY || "",
      polygonMumbai: process.env.POLYGONSCAN_API_KEY || "",
      lyra: "none",
      "lyra-testnet": "none",
      reya_cronos: "none",
      reya: "none",
    },
    customChains: [
      {
        network: "optimisticTestnet",
        chainId:
          ChainSlugToId[
            hardhatChainNameToSlug[HardhatChainName.OPTIMISM_GOERLI]
          ],
        urls: {
          apiURL: "https://api-goerli-optimistic.etherscan.io/api",
          browserURL: "https://goerli-optimism.etherscan.io/",
        },
      },
      {
        network: "optimisticSepolia",
        chainId:
          ChainSlugToId[
            hardhatChainNameToSlug[HardhatChainName.OPTIMISM_SEPOLIA]
          ],
        urls: {
          apiURL: "https://api-sepolia-optimistic.etherscan.io/api",
          browserURL: "https://sepolia-optimism.etherscan.io/",
        },
      },
      {
        network: "arbitrumTestnet",
        chainId:
          ChainSlugToId[
            hardhatChainNameToSlug[HardhatChainName.ARBITRUM_GOERLI]
          ],
        urls: {
          apiURL: "https://api-goerli.arbiscan.io/api",
          browserURL: "https://goerli.arbiscan.io/",
        },
      },
      {
        network: "arbitrumSepolia",
        chainId:
          ChainSlugToId[
            hardhatChainNameToSlug[HardhatChainName.ARBITRUM_SEPOLIA]
          ],
        urls: {
          apiURL: "https://api-sepolia.arbiscan.io/api",
          browserURL: "https://sepolia.arbiscan.io/",
        },
      },
      {
        network: "base",
        chainId: ChainSlugToId[hardhatChainNameToSlug[HardhatChainName.BASE]],
        urls: {
          apiURL: "https://api.basescan.org/api",
          browserURL: "https://basescan.org/",
        },
      },
      {
        network: "lyra",
        chainId: ChainSlugToId[hardhatChainNameToSlug[HardhatChainName.LYRA]],
        urls: {
          apiURL: "https://explorer.lyra.finance/api",
          browserURL: "https://explorer.lyra.finance",
        },
      },
      {
        network: "lyra-testnet",
        chainId:
          ChainSlugToId[hardhatChainNameToSlug[HardhatChainName.LYRA_TESTNET]],
        urls: {
          apiURL:
            "https://explorerl2new-prod-testnet-0eakp60405.t.conduit.xyz/api",
          browserURL:
            "https://explorerl2new-prod-testnet-0eakp60405.t.conduit.xyz/",
        },
      },
      {
        network: "reya_cronos",
        chainId:
          ChainSlugToId[hardhatChainNameToSlug[HardhatChainName.REYA_CRONOS]],
        urls: {
          apiURL: "https://reya-cronos.blockscout.com/api",
          browserURL: "https://reya-cronos.blockscout.com/",
        },
      },
      {
        network: "reya",
        chainId: ChainSlugToId[hardhatChainNameToSlug[HardhatChainName.REYA]],
        urls: {
          apiURL: "https://explorer.reya.network/api",
          browserURL: "https://explorer.reya.network/",
        },
      },
    ],
  },
  networks: {
    hardhat: {
      chainId: ChainSlugToId[hardhatChainNameToSlug.hardhat],
    },
    ...hardhatNetworkDetails,
  },
  paths: {
    sources: "./contracts",
    cache: "./cache_hardhat",
    artifacts: "./artifacts",
    tests: "./test",
  },
  // This fully resolves paths for imports in the ./lib directory for Hardhat
  preprocess: {
    eachLine: (hre) => ({
      transform: (line: string) => {
        if (line.match(/^\s*import /i)) {
          getRemappings().forEach(([find, replace]) => {
            if (line.match(find)) {
              line = line.replace(find, replace);
            }
          });
        }
        return line;
      },
    }),
  },
  solidity: {
    version: "0.8.13",
    settings: {
      optimizer: {
        enabled: true,
        runs: 999999,
      },
    },
  },
};

export default config;
