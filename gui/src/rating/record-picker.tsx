import type { Translator } from "@abth/i18n";
import { Box, Slider, Typography } from "@mui/material";
import { useEffect, useRef } from "react";

import { holdGestures } from "../ui/gesture-hold";

/** A stop for each record, oldest first, and when the one picked stood. */
export function RecordPicker({
  times,
  place,
  onPick,
  i18n,
}: {
  /** Each record's time, oldest first. */
  readonly times: readonly string[];
  /** The picked record's place among them. */
  readonly place: number;
  readonly onPick: (place: number) => void;
  readonly i18n: Translator;
}) {
  const { t, dateTime } = i18n;
  const release = useRef<(() => void) | null>(null);
  const letGo = () => {
    release.current?.();
    release.current = null;
  };
  useEffect(() => () => release.current?.(), []);
  const timeAt = (at: number) => dateTime(times[at] ?? "");
  return (
    <Box id="rating-records" sx={{ display: "flex", alignItems: "center", gap: 2, px: 2 }}>
      <Slider
        aria-label={t("rating.record")}
        value={place}
        min={0}
        max={times.length - 1}
        step={1}
        marks
        getAriaValueText={timeAt}
        onChange={(_, picked) => onPick(picked)}
        // A finger along the slider is no swipe for the menu nor a pull to read again.
        onTouchStart={() => {
          letGo();
          release.current = holdGestures();
        }}
        onTouchEnd={letGo}
        onTouchCancel={letGo}
        sx={{ flex: 1 }}
      />
      <Typography
        id="rating-record-time"
        variant="body2"
        color="textSecondary"
        sx={{ flexShrink: 0 }}
      >
        {timeAt(place)}
      </Typography>
    </Box>
  );
}
