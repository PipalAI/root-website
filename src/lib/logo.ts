/**
 * The Pipal logo, in its own 80 × 80 box.
 *
 * The paths are copied from the brand file (branding/svg/logo.svg in the
 * Pipal repository). The only change is that the dark shape is split in two, so the
 * crown leaf can move apart from the trunk. Drawn together they are the original shape.
 */

/** The heart-shaped leaf at the top of the tree. Its flat base sits behind the trunk. */
export const crownLeaf =
  'M42 4C40.3 9.3 37.8 11.2 34.6 14.5C31.4 17.7 29.7 20.4 29.9 24C30.1 28.1 32.7 31.9 36.3 31.8' +
  'C37.2 31.8 38 31.4 38.5 31L41.6 31C42.5 31.6 43.4 31.9 44.6 31.8C48.1 31.5 50.3 27.8 50.4 24.3' +
  'C50.5 20.7 48.6 17.4 46 14C43.6 10.9 42 7.8 42 4Z';

/** The trunk, its two branch stubs and three roots. The top is capped inside the crown leaf. */
export const trunk =
  'M38.5 31C39.1 30.6 38.8 37.7 38.7 40.2L38.7 45.4C38.7 47.5 38.1 48.1 36 47.5' +
  'C33.1 46.7 31.1 45.1 29.1 42.3L27.9 43.4C29.8 46.9 32.2 49.5 35.4 50.8C37.4 51.5 38.4 52.8 38.4 55.3' +
  'L38.4 61C38.4 64.4 37.3 65.9 33.8 67.1C28.5 68.9 23.6 71.1 20.2 74Q19.5 74.7 20.5 74.4' +
  'C25.5 71.8 31 70.1 35.3 69.3C37.3 68.9 38.5 69.5 38.7 71.4L39.3 75.6Q39.7 77.2 40.2 75.6L41 71.3' +
  'C41.3 69.4 42.4 68.9 44.5 69.3C49.2 70.1 54.6 71.9 59.3 74.4Q60.3 74.8 59.6 74' +
  'C56.3 71 51.7 69 46.2 67.1C43 66 41.8 64.2 41.6 61C41.3 56.2 41.3 49.6 41.4 45.3' +
  'C41.5 42.9 42.3 42 44.6 41.2C48.2 39.9 50.5 36.2 52.4 32.8L51 31.9C49.2 34.6 47.5 36.8 44.9 37.8' +
  'C42.8 38.5 41.6 37.6 41.5 35.6C41.4 33.5 41.1 30.6 41.6 31L41.5 28.6Q40.1 27.4 38.6 28.6Z';

export const leftLeaf =
  'M30 44.9C22.4 45.1 16 41.8 12.2 35.8C9.1 30.9 8.5 25.8 8.9 21Q9.2 17.5 8.7 14.6Q11.1 15.8 14.3 16.5' +
  'C22.3 18.2 28 22.5 30.7 28.4C33.1 33.6 32.7 39.8 30 44.9Z';

export const rightLeaf =
  'M50.1 34.7C49.2 27 52.3 19.4 58.5 14.4C62.6 11.1 66.7 9.9 70 8.8Q73 7.8 74.9 6.3Q74.5 8.9 74.5 11.5' +
  'C74.5 18.9 71.5 26 65.8 30.5C61.5 33.9 55.8 35.6 50.1 34.7Z';

export const leftRib = 'M30 44.9C24.7 39.6 21.1 28.5 13.1 20.1C20.6 26.5 25.3 36.2 30 44.9Z';
export const rightRib = 'M50.1 34.7C56.5 29.3 62.5 21.3 69.9 13C62.1 20.2 54.5 28.4 50.1 34.7Z';
export const crownRib = 'M40.1 30.2C38.6 24.3 39.1 17.5 41.2 10C40.2 17.8 40.3 24.7 40.1 30.2Z';

/** Where each leaf meets the wood. A leaf turns around this point when it moves. */
export const joints = {
  crown: { x: 40.05, y: 31 },
  left: { x: 30, y: 44.9 },
  right: { x: 50.1, y: 34.7 }
} as const;

/**
 * The middle line of each of the logo's three roots, from the foot of the trunk to the
 * tip. The grown roots on the home page start along these lines, so they leave the logo
 * where its own roots end.
 */
export const rootLines = {
  foot: { x: 40, y: 66.4 },
  left: [{ x: 36, y: 67.6 }, { x: 32, y: 68.9 }, { x: 28, y: 70.3 }, { x: 24, y: 72.1 }, { x: 20.3, y: 74.2 }],
  tap: [{ x: 39.9, y: 69 }, { x: 39.85, y: 71.6 }, { x: 39.75, y: 74.2 }, { x: 39.7, y: 76.6 }],
  right: [{ x: 44, y: 67.6 }, { x: 48, y: 68.9 }, { x: 52, y: 70.3 }, { x: 56, y: 72.1 }, { x: 59.5, y: 74.3 }]
} as const;
