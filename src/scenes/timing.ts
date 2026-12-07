/**
 * Master scroll timeline, in "screens" (1 unit = one viewport height of scroll).
 * Each scene slides up over the previous one (curtain) while the previous keeps moving.
 */
export const T = {
  seaLen: 1.0,
  shoreIn: 1.0, shoreInLen: 0.9,
  shorePan: 1.9, shorePanLen: 1.5,
  carryIn: 3.4, carryInLen: 0.9,
  carryRun: 4.3, carryRunLen: 1.2,
  marketIn: 5.5, marketInLen: 0.9,
  marketPan: 6.4, marketPanLen: 1.5,
  total: 8.3,
}

/** The market photo starts already scrolled this far down its pan range (0 to 1), so vendors are in view on arrival. */
export const MARKET_START = 0.3
