/* To add one, copy a line and change the words. "link" is optional. With a "project" it becomes a large card. */
export type Certificate = { name: string; from: string; link?: string; project?: string };

export const certificates: Certificate[] = [
  { name: 'AI and Machine Learning using AWS ML Services', from: 'AWS Training and Certification' },
  { name: 'Artificial Intelligence programme, Grade O', from: 'NUS School of Computing, with Corporate Gurukul' },
  { name: 'Financial Markets', from: 'Yale University, on Coursera' },
  { name: 'Certified app developer', from: 'WhiteHat Jr' },
];

export const awards: Certificate[] = [
  { name: '1st place and $5,000', from: 'Velocity x Stellar Innovation Challenge, for RateRace', link: 'https://devpost.com/software/raterace', project: 'raterace' },
  { name: '1st Runner-up', from: 'PointClickCare Challenge, Hack the Valley 11, for ClinicQuick', link: 'https://devpost.com/software/clinicquick', project: 'clinicquick' },
  { name: 'Sheikh Sultan Award', from: 'Youth Achievement, UAE' },
  { name: '3rd prize', from: 'Global Innovation Challenge UAE, Clean Water and Sanitation' },
  { name: 'Bronze award', from: 'The Duke of Edinburgh’s International Award' },
];
