import type { Course } from "./library";

const FAST = 1.5;

export interface FastNote {
  readonly at: number;
  readonly kind: number;
}
export interface FastRun {
  readonly notes: readonly FastNote[];
  readonly speed: number;
}

/** The runs of notes that come far faster than the chart's usual speed. */
export function fastRuns(course: Course): readonly FastRun[] {
  const runs: { notes: FastNote[]; speed: number }[] = [];
  let run: (typeof runs)[number] | null = null;
  course.speeds.forEach((speed, i) => {
    if (speed < FAST) {
      run = null;
      return;
    }
    if (run === null) {
      run = { notes: [], speed: 0 };
      runs.push(run);
    }
    run.notes.push({ at: course.times[i] as number, kind: course.kinds[i] as number });
    run.speed = Math.max(run.speed, speed);
  });
  return runs;
}
