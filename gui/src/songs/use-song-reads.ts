import { DIFFICULTIES, type Result } from "@abth/core";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ChartSource } from "../shared/song-catalogue/chart-source";
import type { ChartFileFailure } from "../shared/song-catalogue/types";
import type { ListedSong } from "../shared/song-catalogue/use-song-catalogue";
import type { DensityState } from "./chart-density";
import type { ChartPort } from "./chart-port";
import { drawChart } from "./draw-chart";
import { reloadCharts } from "./find-chart-picture";

/** What a song's page reads: its density, its chart file, and the whole song again. */
export interface SongReads {
  readonly density: DensityState;
  /** Where its chart pictures come from, as Settings chose it when the details opened. */
  readonly source: ChartSource;
  readonly readTja: () => Promise<Result<string, ChartFileFailure>>;
  /** Counts the whole song's reads again, so its pictures are drawn anew after each. */
  readonly generation: number;
  /** A read runs, so another waits. */
  readonly busy: boolean;
  readonly readDensity: (again: boolean) => Promise<void>;
  readonly reloadSong: () => Promise<void>;
}

/** The reads of a song's page, the first of them once `active`. */
export function useSongReads({
  port,
  songNo,
  song,
  chartSource,
  active,
}: {
  readonly port: ChartPort;
  readonly songNo: string;
  /** The song list's entry, whose charts' pictures a whole read takes again. */
  readonly song: ListedSong | null;
  readonly chartSource: ChartSource;
  readonly active: boolean;
}): SongReads {
  const [density, setDensity] = useState<DensityState>({
    reading: true,
    read: null,
    failure: null,
  });
  const readDensity = useCallback(
    async (again: boolean) => {
      setDensity((was) => ({ ...was, reading: true }));
      const result = await port.readChartDensity(songNo, again);
      setDensity((was) =>
        result.ok
          ? { reading: false, read: result.value, failure: null }
          : { reading: false, read: was.read, failure: result.error.code },
      );
    },
    [port, songNo],
  );
  useEffect(() => {
    if (active) {
      void readDensity(false);
    }
  }, [active, readDensity]);
  const [source] = useState(chartSource);
  // The song's chart file, held for the details' life alone: a failed read is not held.
  const tjaRead = useRef<Promise<Result<string, ChartFileFailure>> | null>(null);
  const readTja = useCallback(() => {
    const reading =
      tjaRead.current ??
      port.readChartTja(songNo).then((result) => {
        if (!result.ok) {
          tjaRead.current = null;
        }
        return result;
      });
    tjaRead.current = reading;
    return reading;
  }, [port, songNo]);
  const [generation, setGeneration] = useState(0);
  const [reloading, setReloading] = useState(false);
  const reloadSong = async () => {
    setReloading(true);
    tjaRead.current = null;
    const reread = readDensity(true);
    await reloadCharts({
      songNo,
      charts: DIFFICULTIES.flatMap((difficulty) =>
        song === null || song.levels[difficulty] === null
          ? []
          : [{ difficulty, images: song.charts[difficulty]?.images ?? [] }],
      ),
      source,
      port,
      tja: readTja,
      draw: drawChart,
    });
    await reread;
    setGeneration((now) => now + 1);
    setReloading(false);
  };
  return {
    density,
    source,
    readTja,
    generation,
    busy: density.reading || reloading,
    readDensity,
    reloadSong,
  };
}
