import { Router } from 'express';
import { verifyCardanoTransaction } from '../cardano.js';

const router = Router();

router.get('/verify/:txHash', async (req, res) => {
  try {
    const { txHash } = req.params;

    const result = await verifyCardanoTransaction(txHash);

    if (!result.verified) {
      return res.status(404).json(result);
    }

    return res.json(result);
  } catch (error) {
    console.error('Cardano verification error:', error);
    return res.status(500).json({
      verified: false,
      message: 'Cardano verification failed',
    });
  }
});

export default router;