import { Project } from '../types';

export const project: Project = {
  slug: 'parkplus',
  name: 'Park+',
  line: 'Reads which way a vehicle faces and finds its number plate.',
  result: 'Machine learning internship. 0.937 mAP@0.5 on 7 classes',
  order: 4,
  place: 'garage',
  hasClip: true,
  stack: ['Python', 'YOLOv5', 'YOLO26', 'Gemini', 'Perceptual hashing', 'Transfer learning'],
  links: [],
  note: 'Trained on 454,685 labelled images. The code belongs to Park+, so the screen shows an illustration, not model output.',
  log: [
    { by: 'me', problem: 'Labels mixed up front and rear', fix: 'I replaced one model with three steps: find the vehicle, name the direction, then check it against the number plate.' },
    { by: 'me', problem: 'Computer-made images did not help', fix: 'They did not carry over to real cameras. I dropped them and grew the real set from 46,141 to 454,685.' },
    { by: 'me', problem: 'Near copies made scores look better', fix: 'I matched look-alikes and moved them aside instead of deleting them, so mistakes could be undone.' },
    { by: 'me', problem: 'The project needed 7 classes, not 5', fix: 'I started the new model from what the 5-class one had already learned.' },
  ],
};
