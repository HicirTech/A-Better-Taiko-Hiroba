import { useContext } from "react";
import { BackClosersContext } from "./back-closers";
import { pointOf } from "./pull-gesture";
import { pagesSwipeStarted } from "./swipe-gesture";
import { inTextField, inTurnedPages, useSwipe } from "./use-swipe";

export interface PagesSwipeProps {
  /** Whether the screen is touch-first and the view stands open. */
  readonly active: boolean;
  readonly onFirstPage: boolean;
  /** A swipe turned the view to its other page. */
  readonly onTurn: () => void;
}

/** A two-page view's turn by a horizontal swipe begun in it, beside the menu's at the edge. */
export function usePagesSwipe({ active, onFirstPage, onTurn }: PagesSwipeProps): void {
  const closers = useContext(BackClosersContext);
  useSwipe({
    active,
    begin: (event) => {
      const finger = event.touches[0];
      return finger === undefined
        ? null
        : pagesSwipeStarted(pointOf(finger), {
            fingers: event.touches.length,
            onFirstPage,
            claimed: !inTurnedPages(event.target) || closers.isOpen() || inTextField(event.target),
          });
    },
    onReached: () => onTurn(),
  });
}
