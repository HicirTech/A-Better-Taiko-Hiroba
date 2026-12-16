import type { Translator } from "@abth/i18n";
import { Box } from "@mui/material";
import { type PointerEvent, useRef, useState, type WheelEvent } from "react";

import type { SystemShare } from "../platform";
import type { PictureView } from "../shared/session-port";
import type { ItemAction } from "../ui/item-actions";
import { ItemMenu, useItemMenu, useItemPress } from "../ui/item-menu";
import { LargeModal, type ModalLook } from "../ui/large-modal";
import { usePictureHand, WAY_LABEL } from "../ui/use-picture-hand";
import { heldPicture, pictureFileName, waysFor } from "./chart-picture-out";
import { distanceOf, FITTED, midpointOf, type Point, type ZoomView, zoomedView } from "./zoom";

const DOUBLE_CLICK_ZOOM = 2.5;
/** How far the wheel turns for the picture to grow by a factor of e. */
const WHEEL_PER_E = 300;

// The page lets no gesture through here: the fingers zoom and move the picture alone.
const FRAME = { position: "absolute", inset: 0, overflow: "hidden", touchAction: "none" } as const;
const STAGE = {
  position: "absolute",
  inset: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transformOrigin: "0 0",
} as const;

export interface ShownChart {
  readonly picture: PictureView;
  readonly label: string;
  /** Its file's name where it is saved or shared, before the extension its format gives. */
  readonly name: string;
}

/** A chart picture on the whole screen, zoomed by two fingers, the wheel or a double click. */
export function ChartViewer({
  chart,
  share,
  touchFirst,
  modalLook,
  i18n,
  onClose,
}: {
  chart: ShownChart | null;
  /** Where a long press or a right-click on the picture can send it. */
  share: SystemShare;
  touchFirst: boolean;
  modalLook: ModalLook;
  i18n: Translator;
  onClose: () => void;
}) {
  // Kept while the viewer slides away, so it does not go blank on its way.
  const [last, setLast] = useState(chart);
  if (chart !== null && chart !== last) {
    setLast(chart);
  }
  return (
    <LargeModal
      id="chart-viewer"
      open={chart !== null}
      title={last?.label ?? ""}
      picture
      touchFirst={touchFirst}
      modalLook={modalLook}
      i18n={i18n}
      onClose={onClose}
    >
      {last !== null && (
        <ZoomablePicture chart={last} share={share} touchFirst={touchFirst} i18n={i18n} />
      )}
    </LargeModal>
  );
}

function ZoomablePicture({
  chart,
  share,
  touchFirst,
  i18n,
}: {
  chart: ShownChart;
  share: SystemShare;
  touchFirst: boolean;
  i18n: Translator;
}) {
  const [view, setView] = useState<ZoomView>(FITTED);
  const { hand, note } = usePictureHand(share, "chart-viewer", i18n);
  const held = heldPicture(chart.picture);
  const actions = (): ItemAction[] =>
    held === null
      ? []
      : waysFor(share.ways, held.format).map((way) => ({
          key: way,
          label: i18n.t(WAY_LABEL[way]),
          // The dialog stays only under what an action opens; a save or a share opens nothing.
          onPick: () => {
            menu.close();
            hand(way, held.bytes(), pictureFileName(chart.name, held.format));
          },
        }));
  const menu = useItemMenu<ShownChart>(actions);
  const { handlers: press } = useItemPress(
    touchFirst,
    (at) => held !== null && actions().length > 0 && menu.open(chart, at),
  );
  const frame = useRef<HTMLDivElement>(null);
  const fingers = useRef(new Map<number, Point>());
  const pinch = useRef<{ view: ZoomView; distance: number; midpoint: Point } | null>(null);

  const inFrame = (event: { clientX: number; clientY: number }): Point => {
    const box = frame.current?.getBoundingClientRect();
    return { x: event.clientX - (box?.left ?? 0), y: event.clientY - (box?.top ?? 0) };
  };
  const startPinch = () => {
    const [a, b] = [...fingers.current.values()];
    pinch.current =
      a === undefined || b === undefined
        ? null
        : { view, distance: distanceOf(a, b), midpoint: midpointOf(a, b) };
  };
  const down = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    fingers.current.set(event.pointerId, inFrame(event));
    startPinch();
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const before = fingers.current.get(event.pointerId);
    if (before === undefined) {
      return;
    }

    const now = inFrame(event);
    fingers.current.set(event.pointerId, now);
    const [a, b] = [...fingers.current.values()];
    const start = pinch.current;
    if (start !== null && a !== undefined && b !== undefined && start.distance > 0) {
      const scale = (start.view.scale * distanceOf(a, b)) / start.distance;
      setView(zoomedView(start.view, scale, start.midpoint, midpointOf(a, b)));
    } else if (fingers.current.size === 1) {
      setView((was) =>
        was.scale === 1
          ? was
          : { ...was, x: was.x + now.x - before.x, y: was.y + now.y - before.y },
      );
    }
  };
  const up = (event: PointerEvent<HTMLDivElement>) => {
    fingers.current.delete(event.pointerId);
    startPinch();
  };
  const wheel = (event: WheelEvent<HTMLDivElement>) => {
    const point = inFrame(event);
    setView((was) =>
      zoomedView(was, was.scale * Math.exp(-event.deltaY / WHEEL_PER_E), point, point),
    );
  };

  return (
    <>
      <Box
        ref={frame}
        className="chart-viewer-frame"
        data-scale={view.scale}
        sx={FRAME}
        {...press}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onWheel={wheel}
        onDoubleClick={(event) => {
          const point = inFrame(event);
          setView((was) =>
            was.scale === 1 ? zoomedView(was, DOUBLE_CLICK_ZOOM, point, point) : FITTED,
          );
        }}
      >
        <Box
          sx={STAGE}
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
        >
          <img
            src={chart.picture.src}
            width={chart.picture.width}
            height={chart.picture.height}
            alt={chart.label}
            draggable={false}
            style={{ maxWidth: "100%", maxHeight: "100%", width: "auto", height: "auto" }}
          />
        </Box>
      </Box>
      <ItemMenu
        id="chart-viewer-menu"
        dialogId="chart-viewer-actions"
        opened={menu.opened}
        nameOf={(item) => item.label}
        actionsOf={actions}
        cancel={i18n.t("favorites.delete.cancel")}
        onClose={menu.close}
      />
      {note}
    </>
  );
}
