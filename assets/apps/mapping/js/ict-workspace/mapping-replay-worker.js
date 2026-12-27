import {backfillLiquidity} from './liquidity-audit.js';
self.onmessage = ({data}) => self.postMessage(backfillLiquidity(data));
