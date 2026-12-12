// Leaf veins and attachment points from PipalAI/website, HeroTree.astro.
import { crownLeaf, crownRib, joints, leftLeaf, leftRib, rightLeaf, rightRib } from './logo'

export const leaves = [
  {
    name: 'crown', joint: joints.crown, blade: crownLeaf, rib: crownRib,
    veins: 'M39.9 27.5q-3.6-1.5-6.2-5.1m5.9.8q-2.3-1.7-4-4.8m4.4.9q-1.5-1.5-2.2-3.5M40 27q3.7-1.4 6.6-5m-6.9.4q3.2-1.6 5.1-4.6m-4.7.4q1.9-1.4 3.1-3.7'
  },
  {
    name: 'left', joint: joints.left, blade: leftLeaf, rib: leftRib,
    veins: 'M18.6 27.2q-4.3-1.2-7.1-3.4m10.2 8.7q-5-.1-9.1-2.7m12.4 8.1q-4.6.6-9-2.1m12.1 6.3q-4.1.8-7.5-1M19.1 28.3q.7-4.1-.9-7.6m4.2 13q1.3-5.2-.6-10.1m3.9 15.1q2-5.6.3-10.8m2.6 15q2-4 .9-8.2'
  },
  {
    name: 'right', joint: joints.right, blade: rightLeaf, rib: rightRib,
    veins: 'M53.6 31.4q-.2-5.7 3.2-11.5m.4 7.5q.4-5.3 4.1-10.8m.6 5.5q.9-5.1 4.1-9.1M53.4 31.7q6.1.1 11.6-4m-7.5-.5q6.6-.3 11.9-4.9m-7.6-.1q5.1-.6 9.1-4.2m-5.6.2q3.7-.8 6.1-3.2'
  }
];
