export type WorkModelConfig = {
  rimColors: [string, string]
  viewSize: number
  baseRotationX?: number
  baseRotationY?: number
}

export const WORK_MODEL_CONFIG: Record<string, WorkModelConfig> = {
  gmail: {
    rimColors: ['#ef4444', '#38bdf8'],
    viewSize: 2.95,
    baseRotationX: -0.14,
    baseRotationY: 0.45,
  },
  keep: {
    rimColors: ['#facc15', '#fb923c'],
    viewSize: 2.65,
  },
  nest: {
    rimColors: ['#38bdf8', '#fb923c'],
    viewSize: 3.15,
  },
  tinytown: {
    rimColors: ['#34d399', '#fb923c'],
    viewSize: 2.9,
  },
}
