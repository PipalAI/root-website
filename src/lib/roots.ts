/**
 * Grows a root system at build time. The home page draws it below the logo.
 *
 * The method is space colonization. Scatter targets through the soil. On every round,
 * each target pulls on the nearest root it can reach, and each pulled root grows one
 * step toward its targets. A target disappears once a root arrives. Thickness follows
 * the pipe model: a root is as thick as the tips it feeds.
 *
 * A fixed seed makes every build draw the same roots.
 */

export interface Point { x: number; y: number }

export interface GrowOptions {
  /** Any integer. Change it to grow a different root system. */
  seed: number;
  /** The point every root starts from. */
  foot: Point;
  /** Roots that already exist, each listed from the foot outward. New growth starts along them. */
  seeds: readonly (readonly Point[])[];
  /** True where a root may grow. */
  inside: (x: number, y: number) => boolean;
  /** How crowded the soil is at a point, from 0 to 1. Lower values spread the roots out. */
  density?: (x: number, y: number) => number;
  /** The rectangle to scatter targets in. */
  box: { left: number; right: number; top: number; bottom: number };
  /** Distance between targets where the soil is most crowded. */
  spacing: number;
  /** How far away a target can pull on a root. */
  reach: number;
  /** How close a root must come for a target to count as reached. */
  arrive: number;
  /** Length of one step of growth. */
  step: number;
  /** How strongly a root keeps its heading. */
  momentum?: number;
  /** A steady downward pull. */
  gravity?: number;
  /** Width of a root at its tip. */
  tipWidth: number;
  /** Width of the thickest root. */
  maxWidth: number;
  /** Side roots shorter than this are removed. */
  minTwig?: number;
}

export interface Root {
  /** The outline of the root, as path data. Fill it. */
  d: string;
  /** The middle line of the root, from its base to its tip. */
  line: Point[];
  /** Width at the base. */
  width: number;
  /** Length along the middle line. */
  length: number;
  /** Distance from the foot to the base of this root, along the roots. */
  from: number;
}

export interface RootSystem {
  /** Thickest first. */
  roots: Root[];
  /** The farthest distance any tip lies from the foot, along the roots. */
  span: number;
}

/** A small seeded random number generator (mulberry32). */
export function seeded(seed: number): () => number {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Scatter targets so that no two are closer than the local spacing. */
function scatter(options: GrowOptions, random: () => number): Point[] {
  const { box, spacing, inside, density } = options;
  const width = box.right - box.left;
  const height = box.bottom - box.top;
  const cell = spacing / Math.SQRT2;
  const columns = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const grid: number[][] = Array.from({ length: columns * rows }, () => []);
  const points: Point[] = [];
  const gaps: number[] = [];

  for (let attempt = columns * rows * 14; attempt > 0; attempt--) {
    const x = box.left + random() * width;
    const y = box.top + random() * height;
    if (!inside(x, y)) continue;
    const gap = spacing / Math.sqrt(Math.max(0.05, density ? density(x, y) : 1));
    const column = Math.floor((x - box.left) / cell);
    const row = Math.floor((y - box.top) / cell);
    const around = Math.ceil(gap / cell);
    let free = true;
    for (let r = Math.max(0, row - around); free && r <= Math.min(rows - 1, row + around); r++) {
      for (let c = Math.max(0, column - around); free && c <= Math.min(columns - 1, column + around); c++) {
        for (const other of grid[r * columns + c]) {
          const need = Math.max(gap, gaps[other]);
          if (Math.hypot(points[other].x - x, points[other].y - y) < need) { free = false; break; }
        }
      }
    }
    if (!free) continue;
    grid[row * columns + column].push(points.length);
    points.push({ x, y });
    gaps.push(gap);
  }
  return points;
}

const fixed = (value: number) => {
  const text = value.toFixed(1);
  return text.endsWith('.0') ? text.slice(0, -2) : text;
};

/** Path data for a tapered outline around a middle line. */
function outline(line: Point[], widths: number[]): string {
  const last = line.length - 1;
  const left: Point[] = [];
  const right: Point[] = [];
  for (let i = 0; i <= last; i++) {
    const before = line[Math.max(0, i - 1)];
    const after = line[Math.min(last, i + 1)];
    const length = Math.hypot(after.x - before.x, after.y - before.y) || 1;
    const dx = (after.x - before.x) / length;
    const dy = (after.y - before.y) / length;
    const half = widths[i] / 2;
    // Open from a point inside the parent. Reach full width before leaving
    // the fork, so the cap neither sticks through it nor pinches the join.
    const advance = i === 0 ? Math.min(half / 2, length / 2) : 0;
    const cx = line[i].x + dx * advance;
    const cy = line[i].y + dy * advance;
    left.push({ x: cx - dy * half, y: cy + dx * half });
    right.push({ x: cx + dy * half, y: cy - dx * half });
  }
  const ring = [line[0], ...left, ...right.reverse()];
  let d = `M${fixed(ring[0].x)} ${fixed(ring[0].y)}`;
  let x = Number(fixed(ring[0].x));
  let y = Number(fixed(ring[0].y));
  // Relative line commands keep the markup small. Round as we go so errors do not add up.
  for (const point of ring.slice(1)) {
    const dx = fixed(Number(fixed(point.x)) - x);
    const dy = fixed(Number(fixed(point.y)) - y);
    if (dx === '0' && dy === '0') continue;
    d += `l${dx}${dy.startsWith('-') ? '' : ' '}${dy}`;
    x = Number(fixed(point.x));
    y = Number(fixed(point.y));
  }
  return d + 'Z';
}

export function growRoots(options: GrowOptions): RootSystem {
  const { foot, seeds, reach, arrive, step, tipWidth, maxWidth } = options;
  const momentum = options.momentum ?? 0.6;
  const gravity = options.gravity ?? 0;
  const minTwig = options.minTwig ?? step * 2.5;
  const random = seeded(options.seed);
  const targets = scatter(options, random);
  const alive = targets.map(() => true);

  // The tree, as parallel arrays. A parent always comes before its children.
  const xs: number[] = [];
  const ys: number[] = [];
  const parents: number[] = [];
  const kids: number[][] = [];
  const cells = new Map<number, number[]>();
  const key = (x: number, y: number) => Math.floor(x / reach) * 8192 + Math.floor(y / reach);
  const add = (x: number, y: number, parent: number) => {
    const index = xs.length;
    xs.push(x); ys.push(y); parents.push(parent); kids.push([]);
    if (parent >= 0) kids[parent].push(index);
    const bucket = cells.get(key(x, y));
    if (bucket) bucket.push(index); else cells.set(key(x, y), [index]);
    return index;
  };
  const nearest = (x: number, y: number, within: number) => {
    let best = -1;
    let bestDistance = within;
    const cx = Math.floor(x / reach);
    const cy = Math.floor(y / reach);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      for (const index of cells.get((cx + dx) * 8192 + cy + dy) ?? []) {
        const distance = Math.hypot(xs[index] - x, ys[index] - y);
        if (distance < bestDistance) { bestDistance = distance; best = index; }
      }
    }
    return best;
  };

  const root = add(foot.x, foot.y, -1);
  const seedCount = { value: 1 };
  for (const chain of seeds) {
    let previous = root;
    for (const point of chain) previous = add(point.x, point.y, previous);
  }
  seedCount.value = xs.length;

  for (let round = 0; round < 900; round++) {
    const pulls = new Map<number, [number, number, number]>();
    for (let t = 0; t < targets.length; t++) {
      if (!alive[t]) continue;
      const node = nearest(targets[t].x, targets[t].y, reach);
      if (node < 0) continue;
      const dx = targets[t].x - xs[node];
      const dy = targets[t].y - ys[node];
      const distance = Math.hypot(dx, dy) || 1;
      const pull = pulls.get(node) ?? [0, 0, 0];
      pull[0] += dx / distance; pull[1] += dy / distance; pull[2]++;
      pulls.set(node, pull);
    }
    if (!pulls.size) break;

    let grew = 0;
    for (const [node, [sumX, sumY, count]] of pulls) {
      let dx = sumX / count;
      let dy = sumY / count + gravity;
      const parent = parents[node];
      if (parent >= 0) {
        const hx = xs[node] - xs[parent];
        const hy = ys[node] - ys[parent];
        const heading = Math.hypot(hx, hy) || 1;
        dx += (hx / heading) * momentum;
        dy += (hy / heading) * momentum;
      }
      const length = Math.hypot(dx, dy);
      if (length < 0.25) continue;
      const x = xs[node] + (dx / length) * step;
      const y = ys[node] + (dy / length) * step;
      if (y < options.box.top) continue;
      if (kids[node].some(kid => Math.hypot(xs[kid] - x, ys[kid] - y) < step * 0.7)) continue;
      add(x, y, node);
      grew++;
    }
    for (let t = 0; t < targets.length; t++) {
      if (alive[t] && nearest(targets[t].x, targets[t].y, arrive) >= 0) alive[t] = false;
    }
    if (!grew) break;
  }

  // Remove short side roots. They read as burrs.
  const count = xs.length;
  const removed = new Array<boolean>(count).fill(false);
  const reachBelow = new Float64Array(count);
  const segment = (index: number) => parents[index] < 0 ? 0 : Math.hypot(xs[index] - xs[parents[index]], ys[index] - ys[parents[index]]);
  for (let pass = 0; pass < 2; pass++) {
    reachBelow.fill(0);
    for (let i = count - 1; i > 0; i--) {
      if (removed[i]) continue;
      reachBelow[parents[i]] = Math.max(reachBelow[parents[i]], reachBelow[i] + segment(i));
    }
    for (let i = seedCount.value; i < count; i++) {
      if (removed[i] || removed[parents[i]]) { removed[i] = true; continue; }
      const siblings = kids[parents[i]].filter(kid => !removed[kid]);
      if (siblings.length > 1 && reachBelow[i] + segment(i) < minTwig) {
        const longest = Math.max(...siblings.map(kid => reachBelow[kid] + segment(kid)));
        if (reachBelow[i] + segment(i) < longest) removed[i] = true;
      }
    }
  }
  const living = (index: number) => kids[index].filter(kid => !removed[kid]);

  // Ease the corners. Each point moves toward the midpoint of its parent and its main child.
  const tips = new Float64Array(count);
  const measure = () => {
    tips.fill(0); reachBelow.fill(0);
    for (let i = count - 1; i >= 0; i--) {
      if (removed[i]) continue;
      if (!living(i).length) tips[i] = 1;
      if (parents[i] >= 0) {
        tips[parents[i]] += tips[i];
        reachBelow[parents[i]] = Math.max(reachBelow[parents[i]], reachBelow[i] + segment(i));
      }
    }
  };
  measure();
  const main = (index: number) => {
    let best = -1;
    for (const kid of living(index)) {
      if (best < 0 || tips[kid] > tips[best] || (tips[kid] === tips[best] && reachBelow[kid] > reachBelow[best])) best = kid;
    }
    return best;
  };
  for (let pass = 0; pass < 3; pass++) {
    const nextX = xs.slice();
    const nextY = ys.slice();
    for (let i = seedCount.value; i < count; i++) {
      if (removed[i]) continue;
      const child = main(i);
      if (child < 0) continue;
      nextX[i] = xs[i] * 0.5 + xs[parents[i]] * 0.25 + xs[child] * 0.25;
      nextY[i] = ys[i] * 0.5 + ys[parents[i]] * 0.25 + ys[child] * 0.25;
    }
    for (let i = seedCount.value; i < count; i++) { xs[i] = nextX[i]; ys[i] = nextY[i]; }
  }
  measure();

  // Thickness. The busiest root gets the full width, and every root thins toward its tip.
  const busiest = Math.max(1, ...living(root).map(kid => tips[kid]));
  const power = busiest > 1 ? Math.log(maxWidth / tipWidth) / Math.log(busiest) : 0;
  const widthAt = (index: number) => {
    const base = Math.min(maxWidth, tipWidth * Math.pow(Math.max(1, tips[index]), power));
    return base * Math.min(1, 0.4 + reachBelow[index] / (step * 5));
  };

  // Distance from the foot, along the roots.
  const travelled = new Float64Array(count);
  for (let i = 1; i < count; i++) if (!removed[i]) travelled[i] = travelled[parents[i]] + segment(i);

  // Cut the tree into roots. Each one follows its main child to a tip.
  const roots: Root[] = [];
  let span = 0;
  const starts: [number, number][] = living(root).map(kid => [kid, root]);
  while (starts.length) {
    const [first, from] = starts.pop()!;
    const chain = [from, first];
    let node = first;
    for (;;) {
      const next = main(node);
      if (next < 0) break;
      for (const kid of living(node)) if (kid !== next) starts.push([kid, node]);
      chain.push(next);
      node = next;
    }
    const line = chain.map(index => ({ x: xs[index], y: ys[index] }));
    const widths = chain.map(widthAt);
    widths[0] = widths[1];
    let length = 0;
    for (let i = 1; i < line.length; i++) length += Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y);
    span = Math.max(span, travelled[node]);
    roots.push({ d: outline(line, widths), line, width: widths[0], length, from: travelled[from] });
  }
  roots.sort((a, b) => b.width - a.width);
  return { roots, span };
}
