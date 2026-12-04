/**
 * Docs text in Sanity on funding, collateral and withdrawals, corrected on 4 December 2026.
 *
 * The app funds and pays out in cbBTC on Base, and offers two Bitcoin routes through SwapKit:
 * Deposit Bitcoin (native BTC in, cbBTC credited) and Withdraw as Bitcoin (cbBTC out, native
 * BTC to a Bitcoin address). The docs said a withdrawal "is not a bridge or a conversion to
 * native Bitcoin", and the collateral page never named cbBTC. The audience pages already
 * describe both routes.
 *
 * Text patches name the exact text they replace, as in launch-claims.mjs.
 * Collateral and withdrawal wording: Matteo reviews before launch.
 */
const WITHDRAW = 'docs-withdrawing-funds'
const COLLATERAL = 'docs-collateral-tokens'
const FUNDING = 'docs-getting-collateral'
const why = {
  bitcoin: 'Withdraw as Bitcoin converts cbBTC to native BTC through SwapKit. Review before publishing.',
  cbbtc: 'Markets are funded and paid in cbBTC on Base. Collateral wording: review before publishing.',
}

export const FUNDING_PATCHES = [
  // ── Withdrawing funds ─────────────────────────────────────────────────────
  {
    id: WITHDRAW, why: why.bitcoin, path: 'summary',
    before: 'Choose a recipient, review available collateral and follow the withdrawal through confirmation.',
    after: 'Withdraw cbBTC to an address on Base, or as native BTC through SwapKit, and follow the withdrawal through confirmation.',
  },
  {
    id: WITHDRAW, why: why.bitcoin, path: 'sections[_key=="section-0"].paragraphs[0]',
    before: 'Open Funds and select Withdraw. Enter the recipient address, then select the token and amount. External-wallet users can use the connected-address shortcut when it is offered. Check that the recipient supports the selected token on the network shown in the app.',
    after: 'Open Funds and select Withdraw. To send tokens on Base, enter the recipient address, then select the token and amount. External-wallet users can use the connected-address shortcut when it is offered. Check that the recipient supports the selected token on Base.',
  },
  {
    id: WITHDRAW, why: why.bitcoin, path: 'sections[_key=="section-0"].paragraphs[1]',
    before: 'A withdrawal transfers a token from your Doefin Smart Contract Wallet. It is not a bridge or a conversion to native Bitcoin. Verify the complete recipient address before confirming.',
    after: 'To receive native BTC, select Withdraw as Bitcoin when it is available. SwapKit converts cbBTC from your Doefin wallet on Base and sends BTC to the Bitcoin address you enter. The estimate shows the expected receipt, the conversion cost and the minimum and maximum amounts. The final receipt may change. Bitcoin transfers are irreversible, so verify the complete address before confirming.',
  },
  // ── Collateral tokens ─────────────────────────────────────────────────────
  {
    id: COLLATERAL, why: why.cbbtc, path: 'summary',
    before: 'Match the market’s collateral to the token, contract and network used for funding and payout.',
    after: 'Doefin markets use cbBTC on Base as collateral. Check the token, contract and network before you fund, trade or withdraw.',
  },
  {
    id: COLLATERAL, why: why.cbbtc, path: 'sections[_key=="section-0"].paragraphs[0]',
    before: 'Collateral is the asset you use to fund a position. Its payout is in the same asset. Check the token listed for your market and the supported-token list in Funds. This guide does not keep a live token list.',
    after: 'Collateral is the asset you use to fund a position, and payouts are in the same asset. Doefin markets use cbBTC on Base, a wrapped Bitcoin token issued by Coinbase. Its contract on Base is 0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf. A winning share pays 1 cbBTC.',
  },
  {
    id: COLLATERAL, why: why.cbbtc, path: 'sections[_key=="section-0"].paragraphs[1]',
    before: 'Tokens with similar names can have different contracts, networks and redemption arrangements. A wrapped or bridged Bitcoin token is not native Bitcoin, and a stablecoin carries its own issuer and redemption risks.',
    after: 'cbBTC is not native Bitcoin. It depends on its issuer for custody and redemption. Tokens with similar names can sit on other contracts and networks, so match the contract address, not only the name. You can deposit and withdraw native BTC through SwapKit, which converts it to and from cbBTC.',
  },
  // ── Funding your Doefin account ───────────────────────────────────────────
  {
    id: FUNDING, why: why.bitcoin, path: 'sections[_key=="section-2"].paragraphs[0]',
    before: 'Read any quote, fee, minimum, expiry and receiving-asset information shown for the chosen route. A Bitcoin conversion route, if offered, has different instructions from an ordinary token transfer. Do not send native BTC to a token-deposit address.',
    after: 'Read any quote, fee, minimum, expiry and receiving-asset information shown for the chosen route. To fund with native BTC, select Deposit Bitcoin when it is offered: SwapKit converts it to cbBTC in your Doefin wallet on Base. Do not send native BTC to a token-deposit address.',
  },
]
