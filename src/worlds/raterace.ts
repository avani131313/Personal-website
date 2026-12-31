import { WorldContent } from './worldTypes';

export const raterace: WorldContent = {
  slug: 'raterace',
  name: 'RateRace',
  line: 'Every transfer home becomes a live auction. Providers bid to deliver the most money to your family.',
  result: '1st place and $5,000, Velocity x Stellar hackathon',
  photoDescription: 'An auction hall in the evening, with bidders raising paddles towards the auctioneer',
  light: '#ffbe73',
  demo: {
    image: 'worlds/raterace-demo.webp',
    description: 'The RateRace send screen: 200 US dollars going to Mexico, with the live market rate.',
    videoId: 'gljvHKSHINE',
    caption: 'Sending $200 to Mexico, before the bids come in.',
  },
  problem: 'The average $200 sent home loses about $13 to fees and hidden exchange rates. One provider sets the price and the family never sees a better offer.',
  myPart: 'I wrote the settlement part of the smart contract and its 20 tests, plus the automatic checks that run on every change.',
  outcome: 'A working app on the Stellar test network. If a provider fails, the sender gets the money back with a penalty on top.',
  steps: [
    { title: 'Ask', text: 'The sender enters an amount and who it is for.' },
    { title: 'Bid', text: 'Each provider signs the exact amount the family will receive.' },
    { title: 'Check and lock', text: 'The contract checks the winning bid against the market rate and holds the money.' },
    { title: 'Pay', text: 'The provider pays the family first, and only then gets paid.' },
    { title: 'Confirm or refund', text: 'If the money does not arrive, the sender is refunded from the provider’s deposit.' },
  ],
  logWord: 'Lot',
  log: [
    {
      by: 'me',
      problem: 'Paying on time is the easy case. What if the provider is late, the sender disputes it, or the wrong person calls the function?',
      fix: 'I gave each case its own rule in the contract. Late means a full refund plus a 5% penalty. A dispute freezes the order. Every guarded step refuses anyone without the right signature.',
    },
    {
      by: 'me',
      problem: 'With so many ways for an order to end, a small mistake could leave money stuck or missing.',
      fix: 'I wrote 20 tests for settlement. One runs four orders with different endings and checks that the contract always holds exactly the deposits plus the open orders.',
    },
    {
      by: 'team',
      problem: 'A blockchain can’t see whether a bank payout really arrived.',
      fix: 'Providers put down a deposit, get a deadline, and face a short window in which the sender can dispute. Lying costs more than paying.',
    },
    {
      by: 'team',
      problem: 'Bids are signed in JavaScript but checked in Rust. One different byte and every signature fails.',
      fix: 'The contract itself hands out the exact message to sign, so both sides always agree.',
    },
    {
      by: 'team',
      problem: 'An old or extreme exchange rate could make a bad bid look good.',
      fix: 'The contract refuses a rate that is out of date, and any bid more than 3% below the market.',
    },
    {
      by: 'me',
      problem: 'A change that broke the contract could be merged without anyone noticing.',
      fix: 'I set up checks that run every contract test and check the TypeScript on each pull request.',
    },
  ],
  numbers: [
    { value: '$210', meaning: 'returned on a failed $200 transfer: the full amount plus a 5% penalty' },
    { value: '20', meaning: 'settlement tests I wrote' },
    { value: '3%', meaning: 'is the furthest below market a bid may be' },
  ],
  limits: 'It runs on a test network, so no real money moves. The providers and bank payouts are simulated, using the same interface real ones use.',
  next: 'Bring in real providers, starting with Mexico, and let families confirm delivery by text message.',
  stack: 'Rust, Soroban smart contracts, Stellar, TypeScript, React, Express, GitHub Actions',
  team: 'Built with Abhiraj Dutta and Pranav Jain.',
  links: [
    { label: 'Code', address: 'https://github.com/jpranav0802/raterace' },
    { label: 'Devpost', address: 'https://devpost.com/software/raterace' },
  ],
};
