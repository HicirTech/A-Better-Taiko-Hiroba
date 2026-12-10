import { useEffect, useState } from "react";

import type { HirobaSessionPort, MyPageCounts, ProfileView } from "../shared/session-port";

const NONE: readonly MyPageCounts[] = [];

/** My page's counts as the device keeps them, asked again as each read of my page is shown. */
export function useMyPageCounts(
  port: Pick<HirobaSessionPort, "myPageCounts">,
  profile: ProfileView | null,
): readonly MyPageCounts[] {
  const [kept, setKept] = useState(NONE);
  const readAt = profile?.fetchedAt ?? null;
  // A session's counts go with it.
  if (readAt === null && kept !== NONE) {
    setKept(NONE);
  }
  useEffect(() => {
    if (readAt === null) {
      return;
    }
    let current = true;
    void port.myPageCounts().then((counts) => {
      if (current) {
        setKept(counts);
      }
    });
    return () => {
      current = false;
    };
  }, [port, readAt]);
  return kept;
}
