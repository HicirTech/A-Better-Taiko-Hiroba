import type { MessageKey, PlainMessageKey } from "@abth/i18n";
import { useCallback, useEffect, useRef, useState } from "react";

import { useFrameNavigation } from "../navigation/frame-navigation";
import type { Page } from "../navigation/pages";
import type { SessionView } from "../pages/page";
import type { Screen } from "../pages/page-model";
import type { PictureLane } from "../pictures/picture-lane";
import { hirobaSession } from "../shared/read-failure-message";
import { afterRefresh } from "../shared/reads/after-refresh";
import { useReadRun } from "../shared/reads/use-read-run";
import type {
  HirobaSessionPort,
  ProfileView,
  ReadFailure,
  SignInOutcome,
} from "../shared/session-port";

const FIXED_ART = ["scorePanel", "rankIcon", "crownIcon"] as const;

const SIGN_IN_NOTICE = {
  cancelled: "signIn.cancelled",
  noSession: "signIn.noSession",
  unavailable: "signIn.unavailable",
  refused: "signIn.refused",
  refuser: "signIn.refuser",
} as const satisfies Record<Exclude<SignInOutcome["kind"], "signedIn">, MessageKey>;

/** A read of my page: the page's own, behind the page after a write, or behind what was kept. */
type MyPageRead = "inView" | "behindThePage" | "inTheBackground";

/** The session as the window holds it: what the pages see, and what the window does with it. */
export interface Session extends SessionView {
  readonly signIn: () => Promise<void>;
  /** A read found the session gone: back to the sign-in, saying why. */
  readonly sessionGone: (notice: PlainMessageKey) => void;
  /** Signed out or signing in: nothing of the last session is kept. */
  readonly noSession: boolean;
  readonly readBehindThePage: () => void;
  readonly nameRead: (nickname: string) => void;
  readonly titleRead: (title: string) => void;
  /** Forgets a failed read of my page, said on its page until another opens. */
  readonly settle: () => void;
}

/** The player's session: the sign-in, the read of my page, and what a write puts into it. */
export function useSession({
  port,
  lane,
  page,
  onNavigate,
}: {
  readonly port: HirobaSessionPort;
  readonly lane: PictureLane;
  readonly page: Page;
  readonly onNavigate: (page: Page) => void;
}): Session {
  const [screen, setScreen] = useState<Screen>({ name: "checking" });
  const [readHow, setReadHow] = useState<MyPageRead>("inView");
  const sessionGone = useCallback(
    (notice: PlainMessageKey) => setScreen({ name: "signedOut", notice: { key: notice } }),
    [],
  );
  const [myPage, myPageStatus] = useReadRun<ReadFailure>(hirobaSession(sessionGone));
  // Behind the page, the page stays mounted, with its outcome notice and focus, and the portrait
  // is left alone: a title write does not change the costume.
  const readAs = useCallback(
    async (how: MyPageRead, refreshFirst = false): Promise<boolean> => {
      if (myPage.status().phase === "reading") {
        return false;
      }
      setReadHow(how);
      if (how === "inView") {
        setScreen((now) => (now.name === "profile" ? now : { name: "reading" }));
      }
      const behindThePage = how === "behindThePage";
      const readProfile = () =>
        behindThePage ? port.readProfile({ renewsPortrait: false }) : port.readProfile();
      const result = await myPage.run(
        () => (refreshFirst ? afterRefresh(port, readProfile) : readProfile()),
        {
          keep: async (answer) => {
            if (!answer.ok) {
              // My page shown stays, the failure over it; with none, the one kept from an earlier
              // read takes its place, or else the failure.
              const kept = await port.keptProfile();
              setScreen((now) =>
                now.name === "profile"
                  ? now
                  : kept === null
                    ? { name: "readFailed", ...answer.error }
                    : { name: "profile", profile: kept, kept: true },
              );
              return;
            }
            // Plates change with the title or season, the portrait with any costume change.
            // Fixed art is kept for good once it came, so only its failures are forgotten.
            lane.renew("titlePlate");
            lane.renew("medalPlate");
            if (!behindThePage) {
              lane.renew("myDon");
            }
            for (const kind of FIXED_ART) {
              lane.forgetFailures(kind);
            }
            setScreen({ name: "profile", profile: answer.value, kept: false });
          },
        },
      );
      return result?.ok === true;
    },
    [myPage, port, lane],
  );
  const read = useCallback(
    (behindThePage = false, refreshFirst = false) =>
      readAs(behindThePage ? "behindThePage" : "inView", refreshFirst),
    [readAs],
  );
  // A title write that may have moved the title leaves the plate stale: read my page again.
  const readBehindThePage = useCallback(() => void read(true), [read]);
  // What a write read back goes into the window's copy of the profile, ahead of the next read.
  const putInProfile = useCallback(
    (worn: Partial<Pick<ProfileView, "nickname" | "title">>) =>
      setScreen((now) =>
        now.name === "profile" ? { ...now, profile: { ...now.profile, ...worn } } : now,
      ),
    [],
  );
  const nameRead = useCallback((nickname: string) => putInProfile({ nickname }), [putInProfile]);
  const titleRead = useCallback((title: string) => putInProfile({ title }), [putInProfile]);

  const signIn = async () => {
    // Hiroba may have ended the last session itself, so no sign-out forgot its pictures.
    lane.forget();
    setScreen({ name: "signingIn" });
    const outcome = await port.signIn();
    if (outcome.kind === "signedIn") {
      await read();
    } else {
      setScreen({
        name: "signedOut",
        notice:
          outcome.kind === "refused" || outcome.kind === "refuser"
            ? { key: SIGN_IN_NOTICE[outcome.kind], params: { host: outcome.host } }
            : { key: SIGN_IN_NOTICE[outcome.kind] },
      });
    }
  };

  const signOut = async () => {
    lane.forget();
    myPage.forget();
    await port.signOut();
    setScreen({ name: "signedOut", notice: null });
    onNavigate("overview");
  };

  const noSession = screen.name === "signedOut" || screen.name === "signingIn";
  // Before a sign-in there is only the sign-in card, on the Overview, and no navigation.
  useFrameNavigation(!noSession);
  useEffect(() => {
    if (noSession && page !== "overview") {
      onNavigate("overview");
    }
  }, [noSession, page, onNavigate]);
  // Another player may sign in next: keep nothing of the last session.
  useEffect(() => {
    if (noSession) {
      myPage.forget();
    }
  }, [noSession, myPage]);

  // Once only: StrictMode runs effects twice in development, and a second run asks Hiroba again.
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) {
      return;
    }
    opened.current = true;
    void port.isSignedIn().then(async (signedIn) => {
      if (!signedIn) {
        setScreen({ name: "signedOut", notice: null });
        return;
      }
      // Opened again, the page draws at once from what was kept; the read checks the session.
      const kept = await port.keptProfile();
      if (kept === null) {
        void readAs("inView");
        return;
      }
      setScreen({ name: "profile", profile: kept, kept: true });
      void readAs("inTheBackground");
    });
  }, [port, readAs]);

  const reading = myPageStatus.phase === "reading";
  return {
    screen,
    myPage: myPageStatus,
    myPageInView: reading && readHow === "inView",
    myPageInTheBackground: reading && readHow === "inTheBackground",
    read,
    signIn,
    signOut,
    sessionGone,
    noSession,
    readBehindThePage,
    nameRead,
    titleRead,
    settle: myPage.settle,
  };
}
