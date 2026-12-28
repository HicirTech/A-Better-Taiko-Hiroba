import type { SiteWords } from "@abth/i18n/site";

const RELEASES = "https://github.com/HicirTech/A-Better-Taiko-Hiroba/releases";

export type System = keyof SiteWords["systems"];

export interface Download {
  readonly system: System;
  readonly files: readonly {
    readonly label: keyof SiteWords["files"];
    readonly file: string;
  }[];
}

/** A version's notes, in the page's language. */
export interface ReleaseNotes {
  readonly version: string;
  readonly date: string;
  readonly notes: readonly string[];
}

export const downloadsOf = (version: string): readonly Download[] => [
  {
    system: "windows",
    files: [
      { label: "setup", file: `ABTH-${version}-setup.exe` },
      { label: "portable", file: `ABTH-${version}-portable.zip` },
    ],
  },
  {
    system: "mac",
    files: [
      { label: "arm", file: `ABTH-${version}-mac-arm64.dmg` },
      { label: "intel", file: `ABTH-${version}-mac-x64.dmg` },
    ],
  },
  { system: "android", files: [{ label: "apk", file: `ABTH-${version}.apk` }] },
  { system: "ios", files: [{ label: "ipa", file: `ABTH-${version}.ipa` }] },
];

export const addressOf = (version: string, file: string): string =>
  `${RELEASES}/download/v${version}/${file}`;
