/**
 * The people on the farm, in the order they appear on /story.
 *
 * Each portrait is one of the photo slots in src/assets/photos. Replacing one is
 * a file copy at the same filename — but the `alt` below describes the picture,
 * so a new photograph of the same person still needs its description checked.
 * See PHOTOS.md.
 */
import type { ImageMetadata } from 'astro';

import kevin from '../assets/photos/team-kevin.jpg';
import max from '../assets/photos/team-max.jpg';
import patrick from '../assets/photos/team-patrick.jpg';
import daniel from '../assets/photos/team-daniel.jpg';
import julian from '../assets/photos/team-julian.jpg';

export interface Member {
  name: string;
  role: string;
  bio: string;
  photo: ImageMetadata;
  /** Describes the portrait itself, not the person's job. */
  alt: string;
}

export const TEAM: ReadonlyArray<Member> = [
  {
    name: 'Kevin',
    role: 'CEO',
    bio:
      'Kevin brought the farm to us in the first place — it had been his cousin’s. He runs the ' +
      'strategic side of the business: what gets built next, where the fruit goes, and who we ' +
      'work with. The step from a plantation with two tractors to what is here now was largely ' +
      'his argument to make.',
    photo: kevin,
    alt:
      'Kevin in a navy suit and dark red tie, wearing sunglasses, in one of the glasshouse rows ' +
      'with fruit on the trees behind him',
  },
  {
    name: 'Max',
    role: 'COO',
    bio:
      'Max runs the day-to-day: growing, quality, packing and everything that has to leave the ' +
      'estate on time. His desk is mostly the orchard, on the grounds that a decision made in ' +
      'the row takes effect the same afternoon.',
    photo: max,
    alt:
      'Max in a navy suit and dark red tie, smiling, in one of the glasshouse rows with fruit on ' +
      'the trees behind him',
  },
  {
    name: 'Patrick',
    role: 'CFO / CIO',
    bio:
      'Patrick keeps the numbers straight — investment, financing, controlling and the long ' +
      'view. The habit of putting the crop back into the farm rather than taking it out has ' +
      'paid for every expansion since 2017, and structuring that so it stayed safe is his ' +
      'side of it. The whole of the farm’s IT sits with him as well.',
    photo: patrick,
    alt:
      'Patrick in a navy suit and dark red tie, in one of the glasshouse rows with fruit on the ' +
      'trees behind him',
  },
  {
    name: 'Daniel',
    role: 'Chief mechanic',
    bio:
      'Daniel keeps the machines running: thirteen tractors, the harvest robots, the irrigation ' +
      'and fertigation lines, and the workshop they all come back to. He is usually at the ' +
      'breakdown before anyone has got round to reporting it.',
    photo: daniel,
    alt:
      'Daniel in a navy suit and dark red tie, wearing sunglasses, in one of the glasshouse rows ' +
      'with fruit on the trees behind him',
  },
  {
    name: 'Julian',
    role: 'Head of picking',
    bio:
      'Julian plans the harvest. Through the six weeks he runs the crews, sets the order the ' +
      'rows are cut in, and decides what is ready — which, with a fruit that will not ripen ' +
      'after picking, is the whole job.',
    photo: julian,
    alt:
      'Julian in a navy suit and dark red tie, smiling, in one of the glasshouse rows with fruit ' +
      'on the trees behind him',
  },
];
