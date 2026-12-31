import { WorldContent } from './worldTypes';

export const parkplus: WorldContent = {
  slug: 'parkplus',
  name: 'Park+',
  line: 'Vehicle orientation and number plate detection, trained on 454,685 labelled images.',
  result: 'Machine learning internship at Park+',
  photoDescription: 'An underground car park at night, with a car driving towards the camera',
  light: '#ffb35c',
  demo: {
    description: 'A car park with thin boxes drawn round the cars, marked front, rear or plate.',
    caption: 'An illustration of the task. The boxes were placed by hand on a sample picture and are not model output.',
  },
  problem: 'A lane camera has to know which way each vehicle faces, day and night, before its number plate can be read.',
  myPart: 'I owned the project from start to finish: the data plan, the labelling, the training runs and the decisions between them.',
  outcome: 'The 7-class model reached 0.937 mAP@0.5.',
  steps: [
    { title: 'Collect', text: 'Real vehicle images, including pictures from site cameras.' },
    { title: 'Clean', text: 'Remove copies, dark frames and images with no readable plate.' },
    { title: 'Label', text: 'Models draw the boxes and name the direction. A plate check filters mistakes.' },
    { title: 'Train', text: 'Start with 5 classes, then carry that learning over to 7.' },
    { title: 'Compare', text: 'Ten experiments, each written down with its result.' },
  ],
  logWord: 'Bay',
  log: [
    {
      by: 'me',
      problem: 'The first model I used for labelling kept mixing up the front and rear of motorcycles.',
      fix: 'I replaced it with three steps: one model finds the vehicle, a second names the direction, and a number plate check catches wrong answers.',
    },
    {
      by: 'me',
      problem: 'A model trained with computer-made images did not carry over to real cameras.',
      fix: 'I dropped them and put the time into real images. The set grew from 46,141 to 454,685.',
    },
    {
      by: 'me',
      problem: 'Images collected from many places are full of near copies, which make the scores look better than they are.',
      fix: 'I matched exact copies and look-alikes, and moved them aside instead of deleting them, so any mistake could be undone.',
    },
    {
      by: 'me',
      problem: 'The project needed 7 classes, after days of training had already gone into 5.',
      fix: 'I started the new model from what the 5-class one had learned, instead of from nothing.',
    },
  ],
  numbers: [
    { value: '454,685', meaning: 'labelled images' },
    { value: '0.937', meaning: 'mAP@0.5 for the 7-class model' },
    { value: '0.990', meaning: 'mAP@0.5 for the earlier 5-class model' },
  ],
  limits: 'The code and images belong to Park+, so there is no public demo or repository.',
  next: 'I am happy to talk through the decisions and trade-offs in an interview.',
  stack: 'Python, YOLOv5, YOLO, Gemini for labelling, perceptual hashing',
  team: 'I made the decisions and used Claude Code to write much of the code.',
  links: [],
};
