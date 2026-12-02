import type { AudiencePage } from './audience-types'
import { site } from '@/lib/site'

/**
 * The persona pages, in menu order: mining, capital, ecosystem. Each speaks to one reader
 * in that reader's words, from the marketing partner's persona cards, written from Matteo
 * Spinosa's voice model (vendor/doefin-brand/brand/matteo/). Awaiting his review: worked
 * examples, settlement and collateral wording, access language and named companies.
 * A slug is permanent once published.
 */
const audiences: readonly AudiencePage[] = [
  {
    "slug": "mining-companies",
    "navLabel": "Mining companies",
    "group": "Mining",
    "seo": {
      "title": "Hedge difficulty exposure: Doefin for mining companies",
      "description": "When difficulty rises, the same hashrate is expected to produce less BTC. A Doefin position can offset part of it. Book 20 minutes with the team."
    },
    "eyebrow": "For mining companies",
    "h1": "Hedge part of the next difficulty rise.",
    "subhead": "When difficulty rises, the same machines on the same power bill are expected to produce less BTC. Your cost per BTC produced rises with it.",
    "proof": "production",
    "primaryCta": {
      "label": "Book 20 minutes",
      "href": "/contact",
      "cta": "contact"
    },
    "secondaryCta": {
      "label": "Try the hedge planner",
      "href": "/tools/hedge-planner"
    },
    "cards": [
      {
        "title": "Your budget assumes one difficulty",
        "body": "Difficulty adjusts about every two weeks. Choose a market whose threshold and block are close to your plan."
      },
      {
        "title": "The board asks for a plan",
        "body": "Bring one: how much expected production a difficulty rise removes, and how much of it you aim to offset."
      },
      {
        "title": "It loses when production holds up",
        "body": "If difficulty ends at or below the threshold, you lose what you paid. Your mine is then expected to produce more."
      }
    ],
    "widget": {
      "kind": "fleet-shortfall",
      "title": "Size a position to your shortfall",
      "intro": "Enter your hashrate in EH/s and a difficulty rise. See the expected BTC shortfall per epoch (2,016 blocks) and a position's cost and payout in both outcomes.",
      "tool": {
        "label": "Open the hedge planner",
        "href": "/tools/hedge-planner"
      }
    },
    "steps": [
      {
        "title": "Book 20 minutes",
        "body": "Tell us your hashrate, your power cost and the difficulty your budget assumes."
      },
      {
        "title": "Review the simulation",
        "body": "On your numbers: a position sized to part of your shortfall, and both outcomes."
      },
      {
        "title": "Decide with your board",
        "body": "If you go ahead, fund the account and trade. The app shows fees before you confirm."
      }
    ],
    "proofPoints": [
      {
        "title": "Settled on Bitcoin block data",
        "body": "Your exposure is network hashrate; difficulty, read from Bitcoin block headers, decides the outcome. Anyone can submit them, and the contract checks them."
      },
      {
        "title": "One standard contract per market",
        "body": "Positions are held as shares, tokens that carry the same threshold, block and payout for every holder. Nothing is negotiated bilaterally."
      },
      {
        "title": "PoW.RE took a position",
        "body": "In March 2025, PoW.RE, a miner, took a position on Doefin to hedge difficulty on about 100 PH/s."
      }
    ],
    "trust": "Doefin is for professional investors only. Markets settle on difficulty from Bitcoin block data. A position does not cover uptime, energy costs or the BTC price. You can lose the full amount paid for a position.",
    "faq": [
      {
        "q": "We are a low-cost miner. Why not keep the risk?",
        "a": "Low cost gives you more room when difficulty rises. It does not change the arithmetic: a 10% rise still means about 9.1% less expected BTC production at the same hashrate, all else equal. So yes, you can keep the risk. A position lets you choose how much of it you keep."
      },
      {
        "q": "How is a hedge different from speculation?",
        "a": "A hedge starts from an exposure you already have. Your mine is expected to produce less when difficulty rises; a position that pays out above a threshold can offset part of that. Without the exposure, the same position is a view on difficulty. Its payout may not match your production loss."
      },
      {
        "q": "Do we have to move our BTC to another network?",
        "a": "Yes, while you hold a position. Positions are funded in cbBTC on Base. cbBTC is a wrapped Bitcoin asset; it is not native BTC, and it has custody and redemption dependencies. You can deposit and withdraw native BTC through SwapKit. Smart-contract or network failures can delay access to funds or cause losses."
      },
      {
        "q": "How does a market work?",
        "a": "Each market asks whether difficulty will be above a threshold at a specified block. Yes wins above it; No wins at or below. A winning share pays 1 cbBTC, however far difficulty moves. A share's price reads as the market-implied probability that its side wins. You pay that price plus fees, shown before you trade."
      },
      {
        "q": "Can we exit before settlement?",
        "a": "The market settles six blocks after the specified block. Before then, you can sell shares if there are orders on the other side. Liquidity is early: an order may fill only in part, or at a price below what you paid. You may not be able to sell before settlement."
      }
    ],
    "goDeeper": [
      {
        "label": "Estimate production across difficulty scenarios",
        "href": "/tools/difficulty-exposure"
      },
      {
        "label": "What hashprice measures",
        "href": "/academy/what-hashprice-means"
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
    "audienceType": "Listed and institutional Bitcoin mining companies"
  },
  {
    "slug": "miners",
    "navLabel": "Independent miners",
    "group": "Mining",
    "seo": {
      "title": "Trade your hashrate view: Doefin for independent miners",
      "description": "You track every difficulty adjustment. On Doefin that view can pay out on top of what you mine, or cost what you paid. Start with a small position."
    },
    "eyebrow": "For independent miners",
    "h1": "Trade what you know about hashrate.",
    "subhead": "You track block times, hashprice and the next adjustment. On Doefin that view can pay out on top of what you mine, or cost what you paid.",
    "proof": "production",
    "primaryCta": {
      "label": "Enter app",
      href: site.appUrl,
      "cta": "app"
    },
    "secondaryCta": {
      "label": "Contact the team",
      "href": "/contact"
    },
    "cards": [
      {
        "title": "Your hashrate view sits idle",
        "body": "Hashrate is the exposure you know; difficulty decides each market. Take a position on where it lands."
      },
      {
        "title": "Difficulty jumps, hashprice drops",
        "body": "Same hashrate, a 10% difficulty rise: about 9.1% less expected BTC, all else equal. A position can offset part of it."
      },
      {
        "title": "No bank product to decode",
        "body": "Each market asks one thing: will difficulty be above a threshold at a specified block? A winning position pays a fixed amount."
      }
    ],
    "widget": {
      "kind": "view-position",
      "title": "See both outcomes before you trade",
      "intro": "Choose above the threshold, or at or below it. Set a price and an amount. See the payout if right and the loss if wrong, before fees.",
      "tool": {
        "label": "See the open markets",
        "href": "/markets"
      }
    },
    "steps": [
      {
        "title": "Deposit native BTC",
        "body": "SwapKit converts it to cbBTC, a wrapped Bitcoin asset on Base, not native BTC."
      },
      {
        "title": "Choose a market and side",
        "body": "Pick the market whose block and threshold fit your view, then your side."
      },
      {
        "title": "Start with a small order",
        "body": "Shares are the tokens for your side. Hold to settlement, or sell if there are buyers."
      }
    ],
    "proofPoints": [
      {
        "title": "Check the outcome yourself",
        "body": "Difficulty at the specified block is read from Bitcoin block headers. Anyone can submit them, you included, and the contract checks them."
      },
      {
        "title": "PoW.RE took a position",
        "body": "In March 2025, PoW.RE, a miner, took a position on Doefin to hedge difficulty on about 100 PH/s."
      },
      {
        "title": "Same terms on every share",
        "body": "Every share in a market has the same threshold, block and payout. Nothing is negotiated one to one."
      }
    ],
    "trust": "Doefin is for professional investors only. Markets settle on difficulty from Bitcoin block data. A position does not cover uptime, energy costs or the BTC price. You can lose the full amount paid for a position.",
    "faq": [
      {
        "q": "Why move my BTC to Base?",
        "a": "Bitcoin decides the outcome; the contract that holds positions and pays them out runs on Base. You deposit and withdraw native BTC through SwapKit. So yes, it is a step off Bitcoin: cbBTC adds custody and redemption dependencies, and the contract adds smart-contract risk."
      },
      {
        "q": "When does a market settle?",
        "a": "Six blocks after the specified block. Yes wins if difficulty at that block is above the threshold; No wins at or below. Each winning share pays 1 cbBTC, however far difficulty moves. Calendar dates are estimates; the specified block decides."
      },
      {
        "q": "What does a share's price tell me?",
        "a": "The market-implied probability that its side wins. A low price means the market sees that side as unlikely. If you think the market is wrong, that is your trade. Prices move as traders buy and sell."
      },
      {
        "q": "What happens if I am wrong?",
        "a": "Your shares pay nothing, and you lose the amount you paid for them, plus fees. The app shows the fees before you trade."
      },
      {
        "q": "Can I get out before settlement?",
        "a": "You can sell shares if there are orders on the other side. Liquidity is early, so an order may fill only in part, or at a price below what you paid. You may not be able to sell before settlement."
      }
    ],
    "goDeeper": [
      {
        "label": "See open markets and prices",
        "href": "/markets"
      },
      {
        "label": "Place an order, step by step",
        "href": "/docs/your-first-trade"
      },
      {
        "label": "Fund your account with native BTC",
        "href": "/docs/getting-collateral"
      },
      {
        "label": "How a market settles and pays",
        "href": "/docs/how-settlement-works"
      }
    ],
    "audienceType": "Independent Bitcoin mining operators"
  },
  {
    "slug": "pools-and-hosting",
    "navLabel": "Pools and hosting",
    "group": "Mining",
    "seo": {
      "title": "Offer miners a difficulty hedge: Doefin for pools and hosts",
      "description": "Your miners face a difficulty adjustment about every two weeks. Offer them a way to hedge it, starting with a pilot for a small group you choose."
    },
    "eyebrow": "For pools and hosting",
    "h1": "Give your miners a way to hedge difficulty.",
    "subhead": "Your miners live with a difficulty adjustment about every two weeks. When it rises, their expected BTC production falls, and some look at other pools and hosts.",
    "proof": "production",
    "primaryCta": {
      "label": "Propose a pilot",
      "href": "/contact",
      "cta": "contact"
    },
    "secondaryCta": {
      "label": "See how settlement works",
      "href": "/product/settlement"
    },
    "cards": [
      {
        "title": "Every rise cuts expected production",
        "body": "A 10% rise means about 9.1% less expected BTC at the same hashrate, all else equal. Clients can hedge part of it."
      },
      {
        "title": "Stand out without cutting fees",
        "body": "Clients compare pools and hosts on fees, rates and FPPS terms. Helping them hedge difficulty can give them a reason to stay."
      },
      {
        "title": "What the pool gets",
        "body": "Any fee or revenue share for the pool is agreed with Doefin in writing. Ask for terms when you propose a pilot."
      }
    ],
    "widget": {
      "kind": "pool-exposure",
      "title": "Your clients' expected BTC per 1% rise",
      "intro": "Enter your pool or hosted hashrate in EH/s. See how much less BTC your clients are expected to produce per epoch (2,016 blocks) for each 1% difficulty rise.",
      "tool": {
        "label": "Estimate one client's exposure",
        "href": "/tools/difficulty-exposure"
      }
    },
    "steps": [
      {
        "title": "Propose a pilot",
        "body": "Tell us your pool or site and the hashrate it serves."
      },
      {
        "title": "Choose a small group",
        "body": "Clients you pick, who must be professional investors."
      },
      {
        "title": "Decide what comes next",
        "body": "Offer it more widely, or stop, based on what the pilot showed."
      }
    ],
    "proofPoints": [
      {
        "title": "Settled on Bitcoin block data",
        "body": "Your clients' exposure is network hashrate; difficulty, read from Bitcoin block headers, decides each market. Anyone can submit them; the contract checks them."
      },
      {
        "title": "One contract for every client",
        "body": "Positions are held as shares, tokens with the same threshold, block and payout for every holder. No terms to negotiate client by client."
      },
      {
        "title": "PoW.RE took a position",
        "body": "In March 2025, PoW.RE, a miner, took a position on Doefin to hedge difficulty on about 100 PH/s."
      }
    ],
    "trust": "Doefin is for professional investors only, including clients you introduce. Markets settle on difficulty from Bitcoin block data. A position does not cover uptime, energy costs or the BTC price. You can lose the full amount paid for a position.",
    "faq": [
      {
        "q": "What if our miners do not understand it?",
        "a": "Then start with the ones who will. A pilot runs with a small group you choose, and we work through it with them, with a short guide and an example written for your miners."
      },
      {
        "q": "Do clients have to move BTC to another network?",
        "a": "Yes, while they hold a position. Positions are funded in cbBTC on Base. cbBTC is a wrapped Bitcoin asset; it is not native BTC, and it has custody and redemption dependencies. Clients can deposit and withdraw native BTC through SwapKit. Smart-contract or network failures can delay access to funds or cause losses."
      },
      {
        "q": "How does a market work?",
        "a": "Each market asks whether difficulty will be above a threshold at a specified block. Yes wins above it; No wins at or below. A winning share pays 1 cbBTC, however far difficulty moves. A share's price reads as the market-implied probability that its side wins. Clients pay that price plus fees, shown before they trade."
      },
      {
        "q": "Can clients sell before settlement?",
        "a": "The market settles six blocks after the specified block. Before then, clients can sell shares if there are orders on the other side. Liquidity is early: an order may fill only in part, or at a price below what they paid. They may not be able to sell before settlement."
      },
      {
        "q": "What should we tell clients a position will not do?",
        "a": "That it may offset part of a difficulty rise, not all of it. The payout follows difficulty at one specified block, so it may not match their production loss over the same period. And that they can lose the full amount paid for a position."
      }
    ],
    "goDeeper": [
      {
        "label": "Estimate production across difficulty scenarios",
        "href": "/tools/difficulty-exposure"
      },
      {
        "label": "Work out a hosting effective rate",
        "href": "/tools/hosting-effective-rate"
      },
      {
        "label": "How difficulty adjustment works",
        "href": "/academy/how-difficulty-adjustment-works"
      },
      {
        "label": "What hashprice measures",
        "href": "/academy/what-hashprice-means"
      }
    ],
    "audienceType": "Bitcoin mining pools and hosting providers"
  },
  {
    "slug": "funds",
    "navLabel": "Funds and desks",
    "group": "Capital",
    "seo": {
      "title": "Doefin for funds and desks: trade Bitcoin hashrate",
      "description": "Trade a view on Bitcoin network hashrate, not only its price, through markets on mining difficulty settled from Bitcoin block headers."
    },
    "eyebrow": "For funds and desks",
    "h1": "Trade hashrate, not only Bitcoin's price.",
    "subhead": "Bitcoin's price moves on sentiment and liquidity; hashrate on industrial fundamentals. Take a view on hashrate in a BTC book, through markets on mining difficulty.",
    "proof": "markets",
    "primaryCta": {
      "label": "See open markets",
      "href": "/markets",
      "cta": "institutions"
    },
    "secondaryCta": {
      "label": "Request a quote",
      "href": "/contact"
    },
    "cards": [
      {
        "title": "Take the other side of hedges",
        "body": "Miners can hedge rising difficulty with positions that pay out above a threshold. Take the other side when you think they overpay."
      },
      {
        "title": "Or trade your own view",
        "body": "When your hashrate model and a market's price disagree, buy your model's side. If it is wrong, you lose what you paid."
      },
      {
        "title": "An outcome you can check",
        "body": "Each market is decided by difficulty, read from Bitcoin block headers. Anyone can submit them; the contract checks them."
      }
    ],
    "widget": {
      "kind": "price-view",
      "title": "Compare your view with the market's price",
      "intro": "Enter the market price and your probability. See the market-implied probability, your gap to it, and the gross return if right or loss if wrong, before fees.",
      "tool": {
        "label": "See the open markets",
        "href": "/markets"
      }
    },
    "steps": [
      {
        "title": "Choose a market",
        "body": "Each asks whether difficulty will be above a threshold at a specified Bitcoin block."
      },
      {
        "title": "Fund your account",
        "body": "Deposit cbBTC, a wrapped Bitcoin asset on Base. It is not native BTC."
      },
      {
        "title": "Buy Yes or No shares",
        "body": "Shares are tokens for one side. Yes wins above the threshold; No, at or below."
      }
    ],
    "proofPoints": [
      {
        "title": "A defined payout per share",
        "body": "A winning share pays 1 cbBTC, however far difficulty moves. A losing share pays nothing. So a share's price reads as the market-implied probability."
      },
      {
        "title": "Data with its block and date",
        "body": "Difficulty and hashrate data carry the block and date they were read at. Research comes with datasets you can download."
      }
    ],
    "trust": "Doefin is for professional investors only. Markets settle on difficulty at a specified block, not on hashrate estimates or Bitcoin's price. You can lose the full amount paid for a position.",
    "faq": [
      {
        "q": "Liquidity looks thin. Can I get in and out?",
        "a": "Liquidity is early. You can sell shares before settlement if there are orders on the other side. An order may fill only in part, so a full exit is not guaranteed. For larger sizes, contact the team."
      },
      {
        "q": "What does a position depend on besides difficulty?",
        "a": "Funding and payouts depend on cbBTC, smart contracts, networks and the settlement process. cbBTC carries custody and redemption dependencies on its issuer. Smart-contract, wallet, network or settlement failures can delay access to funds or cause losses."
      },
      {
        "q": "How long is my capital committed?",
        "a": "Until you sell, or until the market settles six blocks after its specified block. Calendar dates shown for that block are estimates, because blocks do not arrive on a timetable. The block decides."
      },
      {
        "q": "What if difficulty lands exactly on the threshold?",
        "a": "No wins. Yes wins only when difficulty at the specified block is above the threshold. Check the threshold of each market before you trade."
      },
      {
        "q": "What does a trade cost?",
        "a": "The price of the shares, plus fees. The app shows the fees for an order before you place it. The calculator on this page shows figures gross, before fees."
      }
    ],
    "goDeeper": [
      {
        "label": "Read a price as a probability",
        "href": "/docs/prices-and-probability"
      },
      {
        "label": "How a market settles",
        "href": "/docs/how-settlement-works"
      },
      {
        "label": "Difficulty data, with block and date",
        "href": "/data/difficulty"
      },
      {
        "label": "Risks and limitations",
        "href": "/docs/risks-and-limitations"
      }
    ],
    "audienceType": "Funds, trading desks and treasuries"
  },
  {
    "slug": "lenders",
    "navLabel": "Lenders and banks",
    "group": "Capital",
    "seo": {
      "title": "Doefin for lenders: difficulty and miners' repayments",
      "description": "A 10% difficulty rise means about 9.1% less expected BTC production at the same hashrate, all else equal. Test what it does to a borrower's repayment."
    },
    "eyebrow": "For lenders to miners",
    "h1": "Rising difficulty cuts expected production, not repayments.",
    "subhead": "Your borrowers repay from future Bitcoin production, so difficulty affects the assumptions behind every loan. Miners who manage that exposure are stronger borrowers.",
    "proof": "production",
    "primaryCta": {
      "label": "Plan a joint note",
      "href": "/contact",
      "cta": "contact"
    },
    "secondaryCta": {
      "label": "Estimate BTC production",
      "href": "/tools/difficulty-exposure"
    },
    "cards": [
      {
        "title": "The arithmetic behind a repayment",
        "body": "A 10% difficulty rise means about 9.1% less expected BTC production at the same hashrate, all else equal."
      },
      {
        "title": "A price for future difficulty",
        "body": "Market prices read as the implied probability that difficulty will be above a threshold. Use them as one input to borrower forecasts."
      },
      {
        "title": "Borrowers can hedge part of it",
        "body": "A position that pays out if difficulty is above a threshold may offset part of the fall in expected production."
      }
    ],
    "widget": {
      "kind": "borrower-coverage",
      "title": "Test a borrower's repayment coverage",
      "intro": "Enter a fleet's hashrate (EH/s) and monthly repayment (BTC). Move difficulty to see expected monthly production and repayment coverage, before energy and other costs.",
      "tool": {
        "label": "Estimate a fleet's exposure",
        "href": "/tools/difficulty-exposure"
      }
    },
    "steps": [
      {
        "title": "Read a market",
        "body": "Each asks whether difficulty will be above a threshold at a specified Bitcoin block."
      },
      {
        "title": "Compare it with your model",
        "body": "Set the market's implied probability against the difficulty your credit model assumes."
      },
      {
        "title": "Plan a joint note",
        "body": "Write a note or host a webinar with us for the miners you finance."
      }
    ],
    "proofPoints": [
      {
        "title": "Difficulty decides, from block headers",
        "body": "Hashrate is the exposure; difficulty decides each market. It is read from Bitcoin block headers, which anyone can submit and the contract checks."
      },
      {
        "title": "Dated data for credit models",
        "body": "We publish the latest adjustment, the current estimate for the next and network hashrate, each with the block and date it was read at."
      }
    ],
    "trust": "Doefin is for professional investors only. A position does not cover every risk in a mining business or a loan. You can lose the full amount paid for a position.",
    "faq": [
      {
        "q": "Is Doefin regulated?",
        "a": "Access depends on jurisdiction and Doefin's eligibility requirements. For detailed legal questions about your institution, contact the team."
      },
      {
        "q": "How is the production effect calculated?",
        "a": "If difficulty changes by x, expected BTC production at the same hashrate changes by 1/(1 + x) − 1, all else equal. Difficulty adjusts about every two weeks, so the production behind a repayment can change many times over a loan."
      },
      {
        "q": "Can a hedge pay nothing while production falls?",
        "a": "Yes. A position that pays out above a threshold pays nothing if difficulty is at or below it at the specified block. Difficulty can rise and still stay at or below the threshold, so expected production falls with no payout."
      },
      {
        "q": "How far can I rely on a market price?",
        "a": "As one input, next to your own estimate. Liquidity is early, so a price can rest on a few orders and move when new ones arrive. Treat it as a price traders pay, not a Doefin forecast."
      },
      {
        "q": "What is a joint note?",
        "a": "A short note or webinar we prepare with you for the miners you finance: how difficulty changes expected production, and what a position can and cannot offset. Contact the team to plan one."
      }
    ],
    "goDeeper": [
      {
        "label": "Observed difficulty adjustments, with the data",
        "href": "/research/observed-difficulty-adjustments"
      },
      {
        "label": "Difficulty data, with block and date",
        "href": "/data/difficulty"
      },
      {
        "label": "How a market settles",
        "href": "/docs/how-settlement-works"
      },
      {
        "label": "Risks and limitations",
        "href": "/docs/risks-and-limitations"
      }
    ],
    "audienceType": "Lenders, banks and insurers to Bitcoin miners"
  },
  {
    "slug": "media",
    "navLabel": "Media and data",
    "group": "Ecosystem",
    "seo": {
      "title": "Doefin for media: cite the next difficulty adjustment",
      "description": "The latest Bitcoin difficulty adjustment and the current estimate for the next, each with its block and date. Market prices, datasets and interviews."
    },
    "eyebrow": "For press and podcasts",
    "h1": "Put a number on the next difficulty adjustment.",
    "subhead": "Your audience asks where difficulty goes next. Answer with a figure you can source: our current estimate, or what open markets price in.",
    "primaryCta": {
      "label": "Request an interview",
      "href": "/contact",
      "cta": "contact"
    },
    "secondaryCta": {
      "label": "Open the data",
      "href": "/data/difficulty"
    },
    "cards": [
      {
        "title": "The story behind each adjustment",
        "body": "When difficulty rises 10%, the same hashrate is expected to produce about 9.1% less BTC, all else equal."
      },
      {
        "title": "What the market prices in",
        "body": "Open markets price whether difficulty will be above a threshold at a specified block. A price reads as the market-implied probability."
      },
      {
        "title": "Datasets you can download",
        "body": "Every difficulty adjustment since 2009 and a daily hashrate estimate are free to download under CC BY 4.0, with a DOI to cite."
      }
    ],
    "widget": {
      "kind": "media-figure",
      "title": "The latest figures, ready to cite",
      "intro": "The latest difficulty adjustment and our current estimate for the next, each with the block and date it was read at, and a citation line to copy.",
      "tool": {
        "label": "Open the difficulty data",
        "href": "/data/difficulty"
      }
    },
    "steps": [
      {
        "title": "Take the figure",
        "body": "Copy the citation line, or download the dataset behind a chart."
      },
      {
        "title": "Check it against Bitcoin",
        "body": "Every Bitcoin block header carries the difficulty target. Check an adjustment against your own node."
      },
      {
        "title": "Ask the team",
        "body": "Request an interview, or ask for data you cannot find on the site."
      }
    ],
    "proofPoints": [
      {
        "title": "Outcomes read from block headers",
        "body": "Hashrate is the exposure; difficulty decides each market. Anyone can submit the Bitcoin block headers it is read from, and the contract checks them."
      },
      {
        "title": "Estimates marked as estimates",
        "body": "Network hashrate is estimated from difficulty and block timing. It is not a direct count of Bitcoin mining machines."
      }
    ],
    "trust": "We publish this data and run markets on mining difficulty. Doefin is for professional investors only. You can lose the full amount paid for a position. Nothing here is investment advice.",
    "faq": [
      {
        "q": "Is Doefin another Polymarket?",
        "a": "Doefin specialises in one underlying: Bitcoin mining difficulty. It decides how much Bitcoin the same hashrate is expected to produce, all else equal, so it follows the real economics of mining. Our markets, data and research all start there."
      },
      {
        "q": "Can I quote a market price?",
        "a": "Yes, with the date and time, the market, its threshold and its block. Liquidity is early, so a price can rest on a few orders. A price is what traders pay for an outcome, not a forecast we publish."
      },
      {
        "q": "Who earns, and at whose expense?",
        "a": "Traders on opposite sides, at a price both accept. A miner might pay to hedge rising difficulty while a fund takes the other side. A winning position pays a fixed amount and a losing one pays nothing, so one side gains what the other loses. The app shows fees before each trade."
      },
      {
        "q": "How often does difficulty change?",
        "a": "Every 2,016 blocks, about two weeks. Each adjustment targets an average block interval of about ten minutes, so when network hashrate grows, difficulty follows at the next adjustment."
      },
      {
        "q": "Can I interview someone from Doefin?",
        "a": "Yes. Send the outlet, the topic and the date through the contact page. We can talk about difficulty, hashrate, the markets and what we have seen so far, and we keep opinion apart from fact."
      }
    ],
    "goDeeper": [
      {
        "label": "Network hashrate estimates",
        "href": "/data/hashrate"
      },
      {
        "label": "Observed difficulty adjustments, with the data",
        "href": "/research/observed-difficulty-adjustments"
      },
      {
        "label": "How to compare difficulty forecasts",
        "href": "/research/difficulty-forecast-accuracy-2026"
      },
      {
        "label": "Difficulty index methodology",
        "href": "/methodology/difficulty-index"
      }
    ],
    "audienceType": "Journalists, podcasters and data publishers covering Bitcoin mining"
  },
  {
    "slug": "investors",
    "navLabel": "Investors",
    "group": "Ecosystem",
    "seo": {
      "title": "Doefin for investors: markets on Bitcoin mining economics",
      "description": "Doefin specialises in the economics of Bitcoin mining: markets on mining difficulty, settled from Bitcoin block headers. Judge it by trading."
    },
    "eyebrow": "For venture investors",
    "h1": "Specialised in the economics of Bitcoin mining.",
    "subhead": "Trade and hedge Bitcoin hashrate exposure through markets on mining difficulty. We measure Doefin by how often those markets trade, not by announcements.",
    "primaryCta": {
      "label": "Read the diligence page",
      "href": "/diligence",
      "cta": "evidence"
    },
    "secondaryCta": {
      "label": "Contact the team",
      "href": "/contact"
    },
    "cards": [
      {
        "title": "A number every miner depends on",
        "body": "At the same hashrate, expected production falls as difficulty rises. It adjusts about every two weeks; any Bitcoin node can verify it."
      },
      {
        "title": "Hedgers and traders, one market",
        "body": "Miners can hedge rising difficulty. Funds and desks can take the other side, or trade their own view on hashrate."
      },
      {
        "title": "Distribution through published data",
        "body": "We publish difficulty and hashrate data, each figure with its block and date, and research with datasets you can download."
      }
    ],
    "steps": [
      {
        "title": "A question about difficulty",
        "body": "Will Bitcoin mining difficulty be above a threshold at a specified block?"
      },
      {
        "title": "Two sides, each priced",
        "body": "Yes wins above the threshold; No, at or below. Each price reads as the market-implied probability."
      },
      {
        "title": "Settled from Bitcoin",
        "body": "Six blocks after the specified block, the outcome is read from Bitcoin block headers."
      }
    ],
    "proofPoints": [
      {
        "title": "Headers anyone can submit",
        "body": "Anyone can submit the Bitcoin block headers a market settles on, and the contract checks them."
      },
      {
        "title": "Open markets to inspect",
        "body": "The markets page lists each open market with its threshold, specified block and prices. Look before you talk to us."
      }
    ],
    "trust": "Doefin is registered in Port Louis, Mauritius, and is for professional investors only. You can lose the full amount paid for a position. Nothing here is investment advice.",
    "faq": [
      {
        "q": "What stops a generalist platform from copying this?",
        "a": "Nothing stops one opening a difficulty market. Our advantage is specialisation: settlement on Bitcoin block data, relationships with miners and pools, and data published to be cited, each figure with its block and date. A listing is easy to copy; that work takes time."
      },
      {
        "q": "Why settle on difficulty and not on hashrate?",
        "a": "Hashrate is the economic exposure, but it can only be estimated, from difficulty and block timing. Difficulty is exact and public at every block, so it can decide a contract."
      },
      {
        "q": "Why are there no traction figures here?",
        "a": "We keep traction figures off public pages. Ask the team for current trading figures, with their dates and how each was measured."
      },
      {
        "q": "How deep is liquidity today?",
        "a": "It is early. You can sell a position before settlement only if there are orders on the other side, and orders may fill only in part. Larger sizes go through the team."
      },
      {
        "q": "What do traders use as collateral?",
        "a": "cbBTC on Base, a wrapped Bitcoin asset; it is not native BTC. It carries custody and redemption dependencies. A winning share, the token for one side of a market, pays 1 cbBTC however far difficulty moves; a losing share pays nothing."
      }
    ],
    "goDeeper": [
      {
        "label": "About Doefin and the team",
        "href": "/about"
      },
      {
        "label": "How a market settles",
        "href": "/docs/how-settlement-works"
      },
      {
        "label": "Difficulty data, with block and date",
        "href": "/data/difficulty"
      },
      {
        "label": "Risks and limitations",
        "href": "/docs/risks-and-limitations"
      }
    ],
    "audienceType": "Venture investors focused on Bitcoin"
  },
]

export const allAudiences = (): readonly AudiencePage[] => audiences
export const getAudience = (slug: string): AudiencePage | undefined => audiences.find(page => page.slug === slug)
