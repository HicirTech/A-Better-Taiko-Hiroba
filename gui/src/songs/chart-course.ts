import { courseLevel, type Difficulty } from "@abth/core";

import { LEVEL_DIFFICULTY } from "../shared/song-catalogue/genre-look";
import { type CourseSpecifier, getChartInfo } from "../vendor/tja-renderer";

const difficultyOf = (course: string): Difficulty | undefined => {
  const level = courseLevel(course);
  return level === undefined ? undefined : LEVEL_DIFFICULTY[level];
};

/** The single-player course `tja` holds for `difficulty`, as TJA Renderer names it, or null. */
export function courseOf(tja: string, difficulty: Difficulty): CourseSpecifier | null {
  const { courseSpecifiers } = getChartInfo(tja);
  return (
    courseSpecifiers.find(
      ({ playerSide, difficulty: course }) =>
        (playerSide === undefined || playerSide === "single") &&
        difficultyOf(course) === difficulty,
    ) ?? null
  );
}
