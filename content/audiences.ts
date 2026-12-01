import type { AudiencePage } from './audience-types'

/**
 * The audience pages, in the order the homepage and the menus show them. Copy drafted
 * from Matteo Spinosa's voice model (vendor/doefin-brand/brand/matteo/) and awaiting his
 * review: worked examples, settlement and collateral wording, and access language.
 * A slug is permanent once published.
 */
const audiences: readonly AudiencePage[] = [
  {
    "slug": "miners",
    "navLabel": "For miners",
    "seo": {
      "title": "Doefin for mining operators: hedge rising difficulty",
      "description": "A position on Bitcoin mining difficulty may offset part of a fall in expected BTC production. How a market works, what it costs and what it does not cover."
    },
    "eyebrow": "For mining operators",
    "h1": "Hedge the effect of rising difficulty.",
    "subhead": "Network hashrate is your exposure; mining difficulty decides the outcome. A position may offset part of a fall in expected production.",
    "proof": "production",
    "primaryCta": {
      "label": "Plan a hedge",
      "href": "/tools/hedge-planner",
      "cta": "planner"
    },
    "secondaryCta": {
      "label": "Contact the team",
      "href": "/contact"
    },
    "cards": [
      {
        "title": "Match a market to your plan",
        "body": "Your plan assumes a difficulty by a certain date. Look for an open market with a threshold and block close to both."
      },
      {
        "title": "Know the payout before you trade",
        "body": "A winning position pays a fixed amount, however far difficulty moves past the threshold. Size it to the shortfall you want offset."
      },
      {
        "title": "Check the result yourself",
        "body": "The outcome follows the difficulty your machines mine against, read from Bitcoin block headers. Anyone can submit them; the contract checks them."
      }
    ],
    "steps": [
      {
        "title": "Estimate your exposure",
        "body": "Use the hedge planner to see how difficulty scenarios change your expected BTC production."
      },
      {
        "title": "Choose a market",
        "body": "Yes wins if difficulty is above the threshold at its block. No wins at or below."
      },
      {
        "title": "Fund and buy shares",
        "body": "Fund in cbBTC, a wrapped Bitcoin asset (not native BTC). Shares are tokens for your position."
      }
    ],
    "example": {
      "text": "You pay 0.40 cbBTC for a Yes share, which pays 1 cbBTC if difficulty ends above the threshold. If it does, your gain of 0.60, (1 − 0.40) / 0.40 = 150%, offsets part of the lower expected production. If not, you lose the 0.40.",
      "note": "Illustrative, gross, before fees. A payout includes the amount you originally paid; it is not all profit."
    },
    "trust": "Doefin is for professional investors only. Markets settle on Bitcoin block data. A position does not cover uptime, energy costs or the BTC price. You can lose the full amount paid for a position.",
    "faq": [
      {
        "q": "Why Base and not Bitcoin?",
        "a": "Bitcoin decides the outcome; Base runs the contract that holds positions and pays them out. Positions are funded in cbBTC, which depends on its issuer for custody and redemption. You can deposit and withdraw native BTC through SwapKit, so you can start from the BTC you mine."
      },
      {
        "q": "Who holds my funds?",
        "a": "Your Doefin account is a non-custodial wallet, so Doefin does not take possession of what is in it. The cbBTC behind open positions is held in the market contract on Base. Smart-contract, wallet or network failures can delay access to funds or cause losses."
      },
      {
        "q": "Can I exit before settlement?",
        "a": "You can sell your shares before settlement if there are orders on the other side. Liquidity is early: an order may fill only in part, and the price may be below what you paid, so a full exit is not guaranteed. For larger sizes, contact the team."
      },
      {
        "q": "Is this gambling?",
        "a": "A hedge starts from your exposure: higher difficulty means less expected production at the same hashrate, all else equal. A position that pays out if difficulty ends above a threshold can offset part of that. Without the exposure, it is a view on difficulty. You can lose the full amount paid for a position."
      },
      {
        "q": "When does a market settle?",
        "a": "Six blocks after the block it asks about. Dates shown for that block are estimates, because blocks do not arrive on a timetable. Once the market has settled, redeem winning shares in the app; losing shares pay nothing."
      },
      {
        "q": "What does a hedge cost?",
        "a": "The price of the shares you buy, plus fees, which the app shows before you trade. Prices move as traders buy and sell. A share's price reads as the market-implied probability that its side wins, so 0.40 reads as 40%."
      }
    ],
    "goDeeper": [
      {
        "label": "Compare your production with a market",
        "href": "/tools/hedge-planner"
      },
      {
        "label": "Estimate production across difficulty scenarios",
        "href": "/tools/difficulty-exposure"
      },
      {
        "label": "How difficulty adjustment works",
        "href": "/academy/how-difficulty-adjustment-works"
      },
      {
        "label": "How a market settles and pays",
        "href": "/docs/how-settlement-works"
      }
    ],
    "audienceType": "Bitcoin mining operators"
  },
  {
    "slug": "funds",
    "navLabel": "For funds and desks",
    "seo": {
      "title": "Doefin for funds and desks: trade a view on hashrate",
      "description": "Trade your view on Bitcoin network hashrate through markets on mining difficulty, settled on Bitcoin block data. Liquidity, collateral and costs."
    },
    "eyebrow": "For funds and desks",
    "h1": "Trade your view on Bitcoin network hashrate.",
    "subhead": "Difficulty, the public number that follows network hashrate, decides the outcome. Trading involves the risk of loss.",
    "proof": "markets",
    "primaryCta": {
      "label": "See open markets",
      "href": "/markets",
      "cta": "institutions"
    },
    "secondaryCta": {
      "label": "Contact the team",
      "href": "/contact"
    },
    "cards": [
      {
        "title": "A view beyond the BTC price",
        "body": "Bitcoin's price moves on sentiment and liquidity; hashrate on industrial fundamentals. Add a hashrate view to a BTC book."
      },
      {
        "title": "An outcome you can verify",
        "body": "The outcome is read from Bitcoin block headers, which carry the difficulty target. Anyone can submit them; the contract checks them."
      },
      {
        "title": "Sell before settlement, or hold",
        "body": "You can sell a position before settlement if there are orders on the other side, or hold it until the market settles."
      }
    ],
    "steps": [
      {
        "title": "Choose a market",
        "body": "Each asks whether difficulty will be above a threshold at a specified Bitcoin block."
      },
      {
        "title": "Fund your account",
        "body": "Deposit cbBTC, a wrapped Bitcoin asset (not native BTC), or convert BTC through SwapKit."
      },
      {
        "title": "Buy Yes or No shares",
        "body": "Yes wins above the threshold; No wins at or below. Shares are tokens for each side."
      }
    ],
    "example": {
      "text": "Your view is that hashrate growth will lift difficulty above the threshold. Yes trades at 0.40 cbBTC, a market-implied probability of 40%. A share pays 1 cbBTC if you are right: (1 − 0.40) / 0.40 = 150%. If not, you lose the 0.40.",
      "note": "Illustrative, gross, before fees. A payout includes the amount you originally paid; it is not all profit."
    },
    "trust": "Doefin is for professional investors only. Markets settle on difficulty from Bitcoin block data, not on hashrate estimates or the BTC price. You can lose the full amount paid for a position.",
    "faq": [
      {
        "q": "How much liquidity is there?",
        "a": "Liquidity is early. An order may fill only in part, and execution depends on available liquidity and price, so a full exit is not guaranteed. Prices on the markets page are indicative, not executable quotes. For larger sizes, contact the team before you trade."
      },
      {
        "q": "What collateral backs a position?",
        "a": "cbBTC on Base. Each Yes and No pair is created by locking cbBTC in the market contract, and that cbBTC pays the winning share. cbBTC depends on its issuer for custody and redemption. The contract can be upgraded by its owner, so smart-contract risk applies on top of market risk."
      },
      {
        "q": "How long is my capital tied up?",
        "a": "Until you sell, or until the market settles six blocks after the block it asks about. Dates shown for that block are estimates; the block decides. After settlement, winning shares can be redeemed in the app and losing shares pay nothing."
      },
      {
        "q": "What happens if headers are not submitted?",
        "a": "The market does not settle until they are. You do not have to wait for anyone else: you can submit them yourself. A late submission delays settlement but does not change the outcome, which is fixed by difficulty at the specified block."
      },
      {
        "q": "What does a trade cost?",
        "a": "The price of the shares, plus fees. The app shows the fees for each order before you place it. The example on this page is gross, before fees."
      },
      {
        "q": "Can anyone use Doefin?",
        "a": "No. Doefin is for professional investors only. It is not offered to retail investors."
      }
    ],
    "goDeeper": [
      {
        "label": "Thresholds and prices in open markets",
        "href": "/markets"
      },
      {
        "label": "Read a price as a probability",
        "href": "/docs/prices-and-probability"
      },
      {
        "label": "How to compare difficulty forecasts",
        "href": "/research/difficulty-forecast-accuracy-2026"
      },
      {
        "label": "Risks and limitations",
        "href": "/docs/risks-and-limitations"
      }
    ],
    "audienceType": "Funds, trading desks and treasuries"
  },
]

export const allAudiences = (): readonly AudiencePage[] => audiences
export const getAudience = (slug: string): AudiencePage | undefined => audiences.find(page => page.slug === slug)
