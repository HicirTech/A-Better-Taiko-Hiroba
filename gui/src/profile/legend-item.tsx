import { Box, Tooltip, Typography } from "@mui/material";
import { useRef } from "react";

import { type PictureLane, viewOf } from "../pictures/picture-lane";
import { IN_THE_WINDOW, usePicture } from "../pictures/use-picture";
import type { SystemToast } from "../platform";
import type { IconWant } from "../shared/session-port";
import { nameByLongPress } from "../ui/name-by-long-press";
import { useLongPress } from "../ui/use-long-press";
import { VISUALLY_HIDDEN } from "../ui/visually-hidden";

const ICON_HEIGHT_PX = 24;
const DOT_PX = 8;
/** A rank icon's width, as items in a column keep their figures in line. */
const COLUMN_ICON_PX = 32;
const NOTHING = () => undefined;
// The art's proportions, kept until the picture gives its own: a rank's icon is wider than tall.
const RESERVED_RATIO = { rankIcon: 128 / 96, crownIcon: 52 / 59 } as const;

/** What a count gained or lost today: "+3" at its figure's top right, and the screen readers' words. */
export interface ItemChange {
  readonly shown: string;
  readonly said: string;
}

export interface LegendItemProps {
  /** The id of its count, the text for screen readers: rank-8, crowns-silver. */
  readonly id: string;
  readonly name: string;
  /** What it shows beside its icon: its percent, or its count. */
  readonly figure: string;
  /** The dot that stands in until the icon comes. */
  readonly colour: string;
  /** None where the dot is all the item has. */
  readonly icon: IconWant | null;
  /** The count as screen readers get it: "4 of 102". */
  readonly count: string;
  /** Its change today; none where it neither gained nor lost. */
  readonly change?: ItemChange | undefined;
  /** Among the legend's items, left to right: the lane asks for the earlier icons first. */
  readonly order: number;
  /** Its line and column where the legend lines its items up; none in a legend of one line. */
  readonly place: { readonly row: number; readonly column: number } | null;
  /** Centred at this height in its list, where a chart beside it says where each item stands. */
  readonly top?: number;
  /** Only its figure, with no icon or dot, where the bars under the chart name it. */
  readonly figureOnly?: boolean;
  readonly lane: PictureLane;
  /** Where a long-press names the item by the shell's Toast, in place of the hover's tooltip. */
  readonly toast: SystemToast | undefined;
}

/** A share legend's item: its icon and figure, named for screen readers and as helper text. */
export function LegendItem({
  id,
  name,
  figure,
  colour,
  icon,
  count,
  change,
  order,
  place,
  top,
  figureOnly = false,
  lane,
  toast,
}: LegendItemProps) {
  const iconBox = useRef<HTMLSpanElement>(null);
  const picture = viewOf(
    usePicture(lane, figureOnly ? null : icon, iconBox, {
      ...IN_THE_WINDOW,
      order,
    }),
  );
  const held = nameByLongPress(name, toast);
  const longPress = useLongPress(held !== null, held ?? NOTHING);
  const item = (
    <Box
      component="li"
      tabIndex={0}
      aria-label={change === undefined ? `${name} ${figure}` : `${name} ${figure}, ${change.said}`}
      {...(held === null ? {} : longPress)}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        position: "relative",
        borderRadius: 1,
        ...(place !== null && { gridRow: place.row, gridColumn: place.column }),
        ...(top !== undefined && {
          position: "absolute",
          left: 0,
          top,
          transform: "translateY(-50%)",
          whiteSpace: "nowrap",
        }),
        // A long-press names the item: never a selection of its text.
        ...(held !== null && { userSelect: "none" }),
        "&:focus-visible": {
          outline: "2px solid",
          outlineColor: "primary.main",
          outlineOffset: "2px",
        },
      }}
    >
      {!figureOnly && (
        <Box
          ref={iconBox}
          component="span"
          aria-hidden
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            height: ICON_HEIGHT_PX,
            ...(top !== undefined
              ? { width: COLUMN_ICON_PX }
              : {
                  aspectRatio:
                    picture !== null
                      ? picture.width / picture.height
                      : icon === null
                        ? undefined
                        : RESERVED_RATIO[icon.kind],
                }),
          }}
        >
          {picture === null ? (
            <Box
              component="span"
              sx={{
                width: DOT_PX,
                height: DOT_PX,
                borderRadius: "50%",
                background: colour,
              }}
            />
          ) : (
            <Box
              component="img"
              src={picture.src}
              alt=""
              draggable={false}
              sx={{
                display: "block",
                width: 1,
                height: 1,
                objectFit: "contain",
                pointerEvents: "none",
              }}
            />
          )}
        </Box>
      )}
      <Box component="span" sx={{ display: "inline-flex", alignItems: "flex-start", gap: 0.25 }}>
        <Typography id={`${id}-percent`} component="span" variant="body2">
          {figure}
        </Typography>
        {change !== undefined && (
          <Typography
            id={`${id}-change`}
            component="span"
            variant="caption"
            color="textSecondary"
            aria-hidden
            sx={{ lineHeight: 1 }}
          >
            {change.shown}
          </Typography>
        )}
      </Box>{" "}
      <Box component="span" id={id} sx={VISUALLY_HIDDEN}>
        {count}
      </Box>
    </Box>
  );
  // With a Toast, a long-press names the item; the tooltip still serves hover and keyboard focus.
  return (
    <Tooltip title={name} disableTouchListener={held !== null}>
      {item}
    </Tooltip>
  );
}
