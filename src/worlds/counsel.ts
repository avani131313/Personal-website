import { WorldContent } from './worldTypes';

export const counsel: WorldContent = {
  slug: 'counsel',
  name: 'Counsel',
  line: 'An AI refund and dispute agent for PayPal merchants. The code decides every amount. The AI only does the talking.',
  result: 'Built for the PayPal AI Global Hackathon',
  photoDescription: 'A courtroom at dusk, with green desk lamps lit on both tables',
  light: '#eabb92',
  demo: {
    image: 'worlds/counsel-demo.webp',
    description: 'The Counsel home page, where a buyer enters an order number to get help.',
    videoId: 'sk7A_KOF1a4',
    caption: 'Where a buyer starts: enter an order, or try a demo one.',
  },
  problem: 'Many payment disputes start as a complaint nobody answered. By then the merchant is defending a case instead of fixing an order.',
  myPart: 'I built the AI and buyer side: the photo check, the negotiation agent and its tests, the dispute summaries and the buyer’s pages.',
  outcome: 'Buyers get an answer in the chat, inside limits the merchant sets. If a dispute is opened, the evidence is gathered for the merchant.',
  steps: [
    { title: 'The merchant sets rules', text: 'Written in plain English, then turned into hard limits in code.' },
    { title: 'The buyer explains', text: 'In a chat, with a photo if something arrived damaged.' },
    { title: 'Code sets the offer', text: 'The amount comes from the rules, and is checked again when it is paid.' },
    { title: 'The AI words it', text: 'It reads the message and writes the reply. It can’t change the number.' },
    { title: 'PayPal pays', text: 'The buyer accepts and the refund goes through PayPal.' },
  ],
  logWord: 'Exhibit',
  log: [
    {
      by: 'team',
      problem: 'An AI that can be talked into things should not be deciding refunds.',
      fix: 'The AI can suggest, but plain code decides. Every amount comes from the merchant’s rules and is checked a second time at payment.',
    },
    {
      by: 'me',
      problem: 'A buyer can hide instructions in a message, or inside the photo they upload.',
      fix: 'Messages and any text found in photos are screened before the agent acts on them. A separate check looks at whether the photo shows the damage being claimed.',
    },
    {
      by: 'me',
      problem: 'One good chat does not prove a prompt works.',
      fix: 'I tested the agent on a set of 21 conversations, so a change to the prompt is judged on all of them and not on one lucky reply.',
    },
    {
      by: 'team',
      problem: 'Once a buyer opens a formal dispute, PayPal holds the payment and a normal refund fails.',
      fix: 'We designed around the stages of a dispute, so Counsel takes the right action for the stage the case is in.',
    },
    {
      by: 'team',
      problem: 'A buyer’s own AI assistant might accept an offer the buyer never saw.',
      fix: 'Accepting needs the buyer’s clear confirmation and the exact amount. Anything else is refused.',
    },
  ],
  numbers: [
    { value: '150+', meaning: 'automated tests across the project' },
    { value: '21', meaning: 'conversations in the test set for the agent' },
    { value: '5', meaning: 'actions a buyer’s own AI assistant can use' },
  ],
  limits: 'It runs in PayPal’s test environment, so refunds are real PayPal calls but no real money moves. The live demo can take about a minute to wake up.',
  next: 'Onboard live merchants, follow parcels with the carriers, and create return labels.',
  stack: 'Next.js, TypeScript, Gemini, Vercel AI SDK, PayPal Orders, Payments and Disputes, MCP, Supabase, Tailwind',
  team: 'Built with Pranav Jain.',
  links: [
    { label: 'Live demo', address: 'https://counsel-15rm.onrender.com' },
    { label: 'Devpost', address: 'https://devpost.com/software/counsel-ai-dispute-agent-for-paypal-merchants' },
  ],
};
