import { Project } from '../types';

export const project: Project = {
  slug: 'counsel',
  name: 'Counsel',
  line: 'An AI refund agent for PayPal merchants. Code decides every amount. The AI only talks.',
  result: '119 offline tests · 21 evaluation conversations · PayPal AI Global Hackathon',
  order: 3,
  place: 'courtroom',
  hasClip: true,
  videoId: 'sk7A_KOF1a4',
  stack: ['Next.js', 'TypeScript', 'Gemini', 'Vercel AI SDK', 'PayPal API', 'MCP', 'Supabase', 'Tailwind'],
  links: [
    { label: 'Live demo', address: 'https://counsel-15rm.onrender.com' },
    { label: 'Devpost', address: 'https://devpost.com/software/counsel-ai-dispute-agent-for-paypal-merchants' },
  ],
  note: 'I built the photo check, the negotiation agent and the buyer’s pages. The live demo takes about a minute to wake up.',
  log: [
    { by: 'me', problem: 'Buyers can try to trick the AI', fix: 'Messages, and any text hidden in photos, are screened before the agent acts on them.' },
    { by: 'me', problem: 'One good chat proves nothing', fix: 'I tested the agent on 21 conversations, so a prompt change is judged on all of them.' },
    { by: 'team', problem: 'An AI should not decide refunds', fix: 'Plain code sets each amount from the merchant’s rules, then checks it again at payment.' },
    { by: 'team', problem: 'Refunds fail once a dispute opens', fix: 'PayPal holds the payment, so Counsel takes the right action for the stage the case is in.' },
  ],
};
