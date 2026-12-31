/* Newest first. */
export const experience = [
  {
    role: 'Machine Learning Intern',
    place: 'Park+',
    dates: 'Jul to Sept 2026',
    points: [
      'Trained a YOLOv5 vehicle detector, then extended it from 5 to 7 classes (0.937 mAP@0.5) through transfer learning.',
      'Built the three-stage auto-labelling pipeline that grew the training set.',
      'Removed near-duplicates using SHA-256 and perceptual hashing with a BK-tree.',
      'Distilled a 93M-parameter vision encoder to 13.4M parameters.',
    ],
    numbers: [
      { value: '454,685', label: 'labelled images, up from 46,141' },
      { value: '0.990', label: 'mAP@0.5 on 5 vehicle classes' },
      { value: '7x', label: 'smaller vision encoder, after distillation' },
    ],
    project: 'parkplus',
  },
  {
    role: 'AI Internship for Young Achievers',
    place: 'Corporate Gurukul, taught by NUS School of Computing',
    dates: 'Dec 2024 to Jan 2025',
    points: ['Built a model that predicts airline passenger satisfaction. Grade O, 95%.', 'Included a module on machine learning with AWS.'],
  },
  {
    role: 'Volunteer',
    place: 'Best Buddies',
    dates: 'Since 2022',
    points: ['Long-running volunteer, and a member of the Best Buddies Council.'],
  },
];
