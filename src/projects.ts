/* The four projects in the order they hang on the wall, left to right. */
export const projects = [
  { slug: 'clinicquick', name: 'ClinicQuick', line: 'AI symptom intake that gives clinics a one-page summary.' },
  { slug: 'raterace', name: 'RateRace', line: 'Providers bid to deliver the most money to your family.' },
  { slug: 'counsel', name: 'Counsel', line: 'An AI refund and dispute agent for PayPal merchants.' },
  { slug: 'parkplus', name: 'Park+', line: 'Reads which way a vehicle faces and finds its number plate.' },
] as const;

export type Slug = (typeof projects)[number]['slug'];
