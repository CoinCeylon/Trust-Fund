import { BlockfrostProvider } from '@meshsdk/core';

const BLOCKFROST_API_KEY = process.env.BLOCKFROST_API_KEY;
const CARDANO_RECEIVING_ADDRESS = process.env.CARDANO_RECEIVING_ADDRESS;

console.log('Cardano receiving address loaded:', !!CARDANO_RECEIVING_ADDRESS);
console.log('Blockfrost API key loaded:', !!BLOCKFROST_API_KEY);

type VerificationResult =
  | {
      verified: true;
      message: string;
      receivedLovelace: number;
      receivedADA: number;
      transaction: any;
    }
  | {
      verified: false;
      message: string;
    };

export const verifyCardanoTransaction = async (
  txHash: string
): Promise<VerificationResult> => {
  if (!BLOCKFROST_API_KEY) {
    throw new Error('BLOCKFROST_API_KEY is not configured');
  }

  if (!CARDANO_RECEIVING_ADDRESS) {
    throw new Error('CARDANO_RECEIVING_ADDRESS is not configured');
  }

  if (!/^[a-fA-F0-9]{64}$/.test(txHash)) {
    throw new Error('Invalid Cardano transaction hash');
  }

  const provider = new BlockfrostProvider(BLOCKFROST_API_KEY);

  try {
    const transaction = await provider.fetchTxInfo(txHash);

    if (!transaction) {
      return {
        verified: false,
        message: 'Transaction not found',
      };
    }

    const matchingOutputs = transaction.outputs.filter(
      (output: any) => output.address === CARDANO_RECEIVING_ADDRESS
    );

    if (matchingOutputs.length === 0) {
      return {
        verified: false,
        message: 'Transaction does not send funds to the configured receiving address',
      };
    }

    const receivedLovelace = matchingOutputs.reduce(
      (total: number, output: any) => {
        const lovelace = output.amount.find(
          (asset: any) => asset.unit === 'lovelace'
        );

        return total + Number(lovelace?.quantity || 0);
      },
      0
    );

    if (receivedLovelace < 1_000_000) {
      return {
        verified: false,
        message: 'Minimum donation of 1 tADA not received',
      };
    }

    return {
      verified: true,
      message: 'Cardano Preprod transaction verified successfully',
      receivedLovelace,
      receivedADA: receivedLovelace / 1_000_000,
      transaction,
    };
  } catch (error) {
    console.error(
      'Cardano transaction verification failed:',
      error instanceof Error ? error.message : error
    );

    return {
      verified: false,
      message: 'Unable to verify transaction on Cardano Preprod',
    };
  }
};