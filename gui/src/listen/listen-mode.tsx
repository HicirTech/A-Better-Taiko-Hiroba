import { Box, Button, Chip, Dialog, IconButton, LinearProgress, Typography } from "@mui/material";
import { type ReactNode, useEffect, useMemo, useState } from "react";

import { useBackCloses } from "../ui/back-closers";
import { CloseIcon } from "../ui/icons";
import { type FastRun, fastRuns } from "./fast-notes";
import type { Course, CourseLevel, LibrarySong } from "./library";
import type { Playing } from "./listener";
import { type Listening, useListening } from "./use-listening";

// A trial of the feature: its words are not in the catalogues yet.
const COURSE: Record<CourseLevel, string> = {
  easy: "简单",
  normal: "普通",
  hard: "困难",
  oni: "鬼",
  ura: "里",
};
const SETTLED = {
  chosen: "刚选的歌（正在核对音乐）",
  possible: "可能是这首（正在核对音乐）",
  music: "已确认（音乐对上了）",
  preview: "已确认（选歌时听到过）",
} as const;
const WARN_SECONDS = 5;

const minutes = (seconds: number) => {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
};

function useFrames(): void {
  const [, draw] = useState(0);
  useEffect(() => {
    let next = 0;
    const frame = () => {
      draw((count) => count + 1);
      next = requestAnimationFrame(frame);
    };
    frame();
    return () => cancelAnimationFrame(next);
  }, []);
}

// A half-folded screen bends in the middle, so the window parts in two equal halves there. A big
// fold is near a square: wider than tall it bends across, taller than wide it bends down.
const HALVES = {
  display: "grid",
  height: "100%",
  gridTemplateColumns: "minmax(0, 1fr)",
  gridTemplateRows: "minmax(0, 3fr) minmax(0, 2fr)",
  "@media (min-aspect-ratio: 5/4)": {
    gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
    gridTemplateRows: "minmax(0, 1fr)",
  },
  "@media (min-width: 600px) and (min-aspect-ratio: 1/1) and (max-aspect-ratio: 5/4)": {
    gridTemplateColumns: "minmax(0, 1fr)",
    gridTemplateRows: "minmax(0, 1fr) minmax(0, 1fr)",
  },
  "@media (min-width: 600px) and (min-aspect-ratio: 4/5) and (max-aspect-ratio: 999/1000)": {
    gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
    gridTemplateRows: "minmax(0, 1fr)",
  },
  "@media (device-posture: folded) and (max-aspect-ratio: 3/5), (vertical-viewport-segments: 2)": {
    gridTemplateColumns: "minmax(0, 1fr)",
    gridTemplateRows: "minmax(0, 1fr) minmax(0, 1fr)",
  },
} as const;
const HALF = {
  containerType: "size",
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
  minHeight: 0,
  overflow: "hidden",
} as const;
const FIGURES = { lineHeight: 1, fontVariantNumeric: "tabular-nums", fontWeight: 700 } as const;

function Halves({
  top,
  main,
  side,
  warning,
}: {
  readonly top: ReactNode;
  readonly main: ReactNode;
  readonly side: ReactNode;
  readonly warning: "none" | "soon" | "now";
}) {
  return (
    <Box
      sx={{
        ...HALVES,
        ...(warning !== "none" && {
          bgcolor: warning === "now" ? "#d50000" : "#e65100",
          color: "white",
        }),
      }}
    >
      <Box sx={{ ...HALF, pt: "env(safe-area-inset-top, 0px)" }}>
        {top}
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "2cqh",
            p: 2,
            textAlign: "center",
          }}
        >
          {main}
        </Box>
      </Box>
      <Box sx={{ ...HALF, p: 2, pb: "calc(16px + env(safe-area-inset-bottom, 0px))" }}>
        <Box
          sx={{
            m: "auto",
            width: 1,
            maxHeight: 1,
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            textAlign: "center",
          }}
        >
          {side}
        </Box>
      </Box>
    </Box>
  );
}

const ROOMY = 12;

function Rhythm({ run }: { readonly run: FastRun }) {
  const shown = run.notes.slice(0, ROOMY);
  const small = shown.length > 6 ? 0.6 : 1;
  return (
    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", maxWidth: 1 }}>
      {shown.map((note, i) => {
        const gap = i === 0 ? 0 : note.at - (shown[i - 1]?.at ?? 0);
        const size = `${(note.kind > 2 ? 14 : 9) * small}cqmin`;
        return (
          <Box
            key={note.at}
            sx={{
              width: size,
              height: size,
              flexShrink: 0,
              ml: `${Math.min(18, gap * 36) * small}cqmin`,
              borderRadius: "50%",
              border: "0.8cqmin solid white",
              bgcolor: note.kind % 2 === 1 ? "#f84828" : "#68c0c0",
            }}
          />
        );
      })}
    </Box>
  );
}

function PlayingNow({
  playing,
  song,
  listening,
  top,
}: {
  readonly playing: Playing;
  readonly song: LibrarySong;
  readonly listening: Listening;
  readonly top: ReactNode;
}) {
  useFrames();
  const [picked, setPicked] = useState<CourseLevel | null>(null);
  const level = picked ?? playing.course;
  const sure = picked !== null || playing.courseSure;
  const course = song.courses.find((one) => one.level === level) as Course;
  const runs = useMemo(() => fastRuns(course), [course]);
  const at = listening.clock() - playing.start;
  const hit = course.times.filter((time) => time <= at).length;
  const next = runs.find((run) => (run.notes.at(-1)?.at ?? 0) > at);
  const until = next === undefined ? Number.POSITIVE_INFINITY : (next.notes[0]?.at ?? 0) - at;
  const warned = next !== undefined && until < WARN_SECONDS;
  return (
    <Halves
      top={top}
      warning={!warned ? "none" : until <= 1 ? "now" : "soon"}
      main={
        warned ? (
          <>
            <Box sx={{ ...FIGURES, fontSize: "min(46cqh, 60cqw)" }}>
              {until > 0 ? Math.ceil(until) : "！"}
            </Box>
            <Rhythm run={next} />
            <Box sx={{ fontSize: "min(9cqh, 9cqw)", fontWeight: 700 }}>
              飞饼 {next.notes.length} 个，{next.speed.toFixed(1)} 倍速
            </Box>
          </>
        ) : (
          <>
            <Box sx={{ fontSize: "min(9cqh, 8cqw)", lineHeight: 1.2 }} lang="ja">
              {song.title}
            </Box>
            <Box sx={{ ...FIGURES, fontSize: "min(34cqh, 34cqw)" }}>{minutes(at)}</Box>
            <Box sx={{ ...FIGURES, fontSize: "min(15cqh, 13cqw)" }}>
              {hit} / {course.times.length}
            </Box>
          </>
        )
      }
      side={
        <>
          <Typography>
            {next === undefined
              ? runs.length === 0
                ? "这个谱面没有飞饼"
                : "后面没有飞饼了"
              : `共 ${runs.length} 处飞饼，下一处在 ${minutes(next.notes[0]?.at ?? 0)}，还有 ${Math.max(0, Math.ceil(until))} 秒`}
          </Typography>
          <Box sx={{ display: "flex", gap: 1, justifyContent: "center", flexWrap: "wrap" }}>
            {song.courses.map((one) => (
              <Chip
                key={one.level}
                label={`${COURSE[one.level]} ★${one.stars}${one.level === level && !sure ? " ？" : ""}`}
                color={one.level === level ? "primary" : "default"}
                sx={{
                  height: 44,
                  borderRadius: 22,
                  fontSize: 16,
                  px: 0.5,
                  color: warned ? "white" : undefined,
                }}
                onClick={() => {
                  const chosen = picked === one.level ? null : one.level;
                  listening.note(`the player picks: ${chosen ?? "by itself"}`);
                  setPicked(chosen);
                }}
              />
            ))}
          </Box>
          <Typography variant="body2">
            {song.titleZh !== null && `${song.titleZh} · `}
            {SETTLED[playing.settled]}
          </Typography>
          <Button variant="outlined" color="inherit" size="large" onClick={listening.again}>
            不是这首，重新听
          </Button>
        </>
      }
    />
  );
}

function Recognising({
  listening,
  top,
}: {
  readonly listening: Listening;
  readonly top: ReactNode;
}) {
  useFrames();
  const { heard, names } = listening.last ?? { heard: null, names: [] };
  return (
    <Halves
      top={top}
      warning="none"
      main={
        <>
          {heard?.due != null && heard.due > listening.clock() ? (
            <Box sx={{ fontSize: "min(16cqh, 11cqw)", fontWeight: 700 }}>
              {names[3] !== "" && <Box lang="ja">{names[3]}</Box>}
              {Math.ceil(heard.due - listening.clock())} 秒后开始
            </Box>
          ) : (
            <Box sx={{ fontSize: "min(12cqh, 9cqw)" }}>正在听……</Box>
          )}
          <LinearProgress
            variant="determinate"
            value={Math.min(100, listening.level() * 100)}
            sx={{ width: "70%", height: 8, borderRadius: 4 }}
          />
          {heard?.preview != null && (
            <Box sx={{ fontSize: "min(9cqh, 7cqw)", fontWeight: 700 }}>
              选歌时听到：<span lang="ja">{names[2]}</span>
            </Box>
          )}
          {heard?.left != null && (
            <Typography>
              {heard.left === "ended" ? "上一首结束了" : "上一首跟丢了，或者提前停了"}
            </Typography>
          )}
        </>
      }
      side={
        <Box sx={{ color: "text.secondary", maxWidth: 1 }}>
          <Typography variant="body2">已听 {minutes(heard?.seconds ?? 0)}</Typography>
          <Typography variant="body2" noWrap>
            鼓点最像：{names[0]} {heard?.drums?.score.toFixed(1)}（第二{" "}
            {heard?.drums?.next.toFixed(1)}）
          </Typography>
          <Typography variant="body2" noWrap>
            音乐最像：{names[1]} {heard?.music?.score}（第二 {heard?.music?.next}）
          </Typography>
        </Box>
      }
    />
  );
}

function ListenWindow({ onClose }: { readonly onClose: () => void }) {
  const listening = useListening();
  const [said, setSaid] = useState("");
  const { state, last, fault } = listening;
  const playing = last?.heard?.playing ?? null;
  const song = last?.song ?? null;
  const top = (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1, px: 1 }}>
      <IconButton aria-label="关闭" color="inherit" onClick={onClose}>
        <CloseIcon />
      </IconButton>
      <Typography sx={{ flex: 1 }} noWrap>
        {said !== "" ? (
          said
        ) : listening.recording === "on" ? (
          <>
            <Box component="span" sx={{ color: "#ff1744" }}>
              ●
            </Box>{" "}
            录音中（测试版）
          </>
        ) : listening.recording === "off" ? (
          "听歌识曲（测试）"
        ) : (
          `录音没存上：${listening.recording}`
        )}
      </Typography>
      <Button
        color="inherit"
        onClick={() => {
          setSaid("");
          listening.send().catch((error: unknown) => setSaid(String(error)));
        }}
      >
        发送记录
      </Button>
    </Box>
  );
  if (state !== "listening") {
    return (
      <Halves
        top={top}
        warning="none"
        main={
          <Typography>{state === "refused" ? `用不了麦克风：${fault}` : "正在准备……"}</Typography>
        }
        side={null}
      />
    );
  }
  return playing !== null && song !== null ? (
    <PlayingNow
      key={`${song.songNo} ${playing.foundAt}`}
      playing={playing}
      song={song}
      listening={listening}
      top={top}
    />
  ) : (
    <Recognising listening={listening} top={top} />
  );
}

/** Follows the song an arcade cabinet plays, by the phone's microphone. */
export function ListenMode({
  open,
  onClose,
}: {
  readonly open: boolean;
  readonly onClose: () => void;
}) {
  useBackCloses(open, onClose);
  return (
    <Dialog id="listen-mode" open={open} fullScreen onClose={onClose}>
      {open && <ListenWindow onClose={onClose} />}
    </Dialog>
  );
}
