import type { Translator } from "@abth/i18n";
import type { ReactNode } from "react";

import type { PictureLane } from "../pictures/picture-lane";
import type { SystemToast } from "../platform";
import type { AreaBand } from "../ui/time-chart";
import type { Segment } from "./segments";
import { ShareLegend } from "./share-block";

/** What a legend draws with: its words, the lane its icons come through, and the shell's Toast. */
export interface LegendParts {
  readonly i18n: Translator;
  readonly lane: PictureLane;
  /** Where a long-press names an item, on a touch screen. */
  readonly toast: SystemToast | undefined;
}

/** An area chart's stack: its layers from the bottom up, each drawn as its segment. */
export interface Stack<K extends string | number> {
  /** The card's, which each legend item's id starts with. */
  readonly id: string;
  readonly layers: readonly K[];
  readonly segmentOf: (layer: K) => Segment | undefined;
}

export const stackedBands = <K extends string | number>({
  layers,
  segmentOf,
}: Stack<K>): AreaBand[] =>
  layers.map((layer) => ({ id: String(layer), colour: segmentOf(layer)?.colour ?? "" }));

/** The legend at the chart's right: each layer's value on the day chosen, named unless `figuresOnly`. */
export function stackedLegend<K extends string | number>(
  { id, layers, segmentOf }: Stack<K>,
  points: readonly { readonly value: Readonly<Record<K, number>> }[],
  shows: "percent" | "count",
  figuresOnly: boolean,
  { lane, toast, i18n }: LegendParts,
): (place: number, tops: readonly number[]) => ReactNode {
  return (place, tops) => {
    const point = points[place];
    return point === undefined ? null : (
      <ShareLegend
        shows={shows}
        figuresOnly={figuresOnly}
        tops={tops}
        items={layers.flatMap((layer) => {
          const segment = segmentOf(layer);
          return segment === undefined
            ? []
            : [{ ...segment, id: `${id}-${layer}`, count: point.value[layer] }];
        })}
        lane={lane}
        toast={toast}
        i18n={i18n}
      />
    );
  };
}
