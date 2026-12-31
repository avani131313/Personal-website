import { Project } from '../types';

export const project: Project = {
  slug: 'raterace',
  name: 'RateRace',
  line: 'Providers bid live to deliver the most money to your family.',
  result: 'Overall winner · $5,000 · Velocity x Stellar Innovation Challenge',
  order: 2,
  place: 'auction',
  hasClip: true,
  videoId: 'gljvHKSHINE',
  stack: ['Rust', 'Soroban', 'Stellar', 'TypeScript', 'React', 'Tailwind', 'Express', 'GitHub Actions'],
  links: [
    { label: 'GitHub', address: 'https://github.com/jpranav0802/raterace' },
    { label: 'Devpost', address: 'https://devpost.com/software/raterace' },
  ],
  note: 'I wrote the settlement contract and its 20 tests. It runs on a test network, so no real money moves.',
  problem: 'Families lose part of every transfer to fees and exchange rates nobody explains. One provider sets the rate, and they never see a better offer.',
  numbers: [{ value: '1st', label: 'place, and $5,000' }, { value: '20', label: 'contract tests I wrote' }, { value: '5%', label: 'penalty if a provider fails' }],
  learned: 'Moving money on a blockchain is already cheap. The cost sits where money is converted and paid out.',
  log: [
    { by: 'me', problem: 'What if a provider is late, or lies?', fix: 'Each case has its own rule in the contract. Late means a full refund plus a 5% penalty. A dispute freezes the order.' },
    { by: 'me', problem: 'A small mistake could lose money', fix: 'One of my 20 tests runs four orders with different endings and checks that every dollar is still accounted for.' },
    { by: 'me', problem: 'A broken contract could be merged unnoticed', fix: 'I set up checks that run every contract test on each pull request.' },
    { by: 'team', problem: 'A blockchain can’t see a bank payout', fix: 'Providers put down a deposit and get a deadline. Lying costs more than paying.' },
    { by: 'team', problem: 'Signatures failed between JavaScript and Rust', fix: 'The contract hands out the exact message to sign, so both sides always agree.' },
  ],
};
