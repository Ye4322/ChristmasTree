export enum TreeMode {
  CHAOS = 'CHAOS',
  FORMED = 'FORMED'
}

export interface TreeProps {
  mode: TreeMode;
}

export type PointData = {
  chaosPos: [number, number, number];
  targetPos: [number, number, number];
  color?: [number, number, number];
  scale?: number;
};