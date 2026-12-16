import { useCallback, useEffect, useRef, useState } from "react";

import type { Page } from "../navigation/pages";
import type { DetailsKeeping, OpenedSong } from "../songs/use-song-details";
import { forgetDetails, keepDetails, loadDetails } from "./kept-details";

/** The details left open on the device: given back to the page they stood over, once. */
export function useKeptDetails({
  page,
  noSession,
}: {
  readonly page: Page;
  readonly noSession: boolean;
}): DetailsKeeping {
  const [left, setLeft] = useState(loadDetails);
  const keptOn = useRef<Page | null>(left?.from ?? null);
  const onChange = useCallback(
    (opened: OpenedSong | null) => {
      setLeft(null);
      if (opened === null) {
        forgetDetails();
        keptOn.current = null;
      } else {
        keepDetails({ from: page, opened });
        keptOn.current = page;
      }
    },
    [page],
  );
  // What was kept over one page is no business of another, nor of the next player.
  useEffect(() => {
    if (noSession || (keptOn.current !== null && keptOn.current !== page)) {
      forgetDetails();
      keptOn.current = null;
      setLeft(null);
    }
  }, [page, noSession]);
  return { left: left?.from === page ? left.opened : null, onChange };
}
