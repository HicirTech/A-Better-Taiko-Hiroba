import type { GuideWords } from "../guides";

export const en = {
  title: "A Better Taiko Hiroba: a better way to use Donder Hiroba",
  about:
    "A free, open-source app for Donder Hiroba. See your scores and rating, change costumes and manage favourites on Windows, macOS, Android and iPhone.",
  menu: "Main menu",
  language: "Language",
  guides: "Guides",
  search: "Search songs or guides",
  results: "Search results",
  songs: "Songs",
  readingSongs: "Loading the song list…",
  songsFailed: "The song list didn't load. Check your connection and search again.",
  nothingFound: "Nothing found. Try spelling it another way.",
  left: "Removed",
  headline: "A better way to use Donder Hiroba",
  lead: "Check your scores, change your costume and look up songs on your phone while you're at the arcade. Whatever it loaded last time shows straight away, even when the signal is poor.",
  download: "Download",
  downloadFor: {
    windows: "Download for Windows",
    mac: "Download for macOS",
    android: "Download for Android",
    ios: "Use it on iPhone",
  },
  latest: (version: string, date: string) =>
    `Free and open source. Latest version: ${version}, released on ${date}.`,
  overviewOnPc:
    "The Overview page on a computer, with My Don, the name plate, the score panel and the totals",
  overviewOnPhone: "The Overview page on a phone",
  features: {
    scores: {
      title: "Every chart's score, easy to find",
      words:
        "Your latest plays come first. Filter by difficulty, stars or genre, then open a chart to see your Good, OK and Bad counts, your high score over time and where you stand in the Japan ranking.",
      alt: "The Scores page: recently played charts, each with its crown, score rank and stars",
    },
    rating: {
      title: "Your rating, and where you're strong or weak",
      words:
        "Calculated with OurTaiko's V1 or V2. See which charts count towards it and how it has changed over time.",
      alt: "The Rating page: the total, a radar chart of six skills and the charts that count",
    },
    costume: {
      title: "Try a costume on before you sync it",
      words:
        "Dress up My Don and pick its colours, then save only when you're happy with it. Every costume you've worn stays in the history, so you can always go back.",
      alt: "The Costume page: a preview of My Don and the colours to pick from",
    },
  },
  downloadVersion: (version: string) => `Download ${version}`,
  needs: {
    windows: "64-bit",
    mac: "Pick the one for your Mac's processor",
    android: "Android 8 or later",
    ios: "iOS 17.5 or later; you sign it yourself",
  },
  systems: { windows: "Windows", mac: "macOS", android: "Android", ios: "iPhone and iPad" },
  files: {
    setup: "Installer",
    portable: "Portable zip",
    arm: "Apple silicon",
    intel: "Intel",
    apk: "Download APK",
    ipa: "Download IPA",
  },
  web: {
    title: "On iPhone, or in the browser",
    soon: "A web version is on its way, but it isn't open yet.",
    how: "It will run inside the Donder Hiroba page you're signed in to, so there's no app to install and nothing to sign again every 7 days.",
    now: "To use the app on an iPhone today, you sign the IPA with your own Apple account. A free account will do, and you'll need a computer.",
    steps: [
      "Download the IPA above.",
      "Install Sideloadly on your computer. On Windows you also need iTunes and iCloud, both downloaded from Apple's website.",
      "Connect your iPhone with a cable, unlock it and tap Trust.",
      "Drag the IPA into Sideloadly, enter your Apple ID and press Start.",
      "On the iPhone, turn on Developer Mode under Settings > Privacy & Security.",
      "Trust your Apple ID under Settings > General > VPN & Device Management.",
    ],
    sideloadly: "Get Sideloadly",
  },
  notes: "What's new",
  olderNotes: "Earlier versions",
  songTitle: "Song details",
  songAbout: "Stars, BPM, max combo, chart pictures and note density for a Taiko no Tatsujin song.",
  readingSong: "Loading the song…",
  songFailed: "The song didn't load. Check your connection and reload the page.",
  noSong: "Type a song's name in the search bar above to find it.",
  gone: "Removed from the game",
  difficulty: "Difficulty",
  maxCombo: "Max combo",
  length: "Length",
  branches: "Branches",
  yes: "Yes",
  no: "No",
  chartPicture: (name: string, difficulty: string) => `The ${difficulty} chart of ${name}`,
  unofficial:
    "This is an unofficial project and has no connection with Bandai Namco Entertainment. Taiko no Tatsujin and Donder Hiroba (ドンだーひろば) belong to Bandai Namco Entertainment.",
  sources: "Song and chart data come from:",
  licence: "The source code is available under the MIT License.",
  privacy: "Your data only ever travels between your device and Donder Hiroba.",
  guide: {
    scores: {
      lead: "Every chart you've played is here, most recent first.",
      alt: "The Scores page: one chart per row, with its crown, score rank and stars on the right",
      sections: {
        read: {
          title: "Reading your scores",
          words: [
            "On a phone, pull the page down. On a computer, press F5 or the arrow at the bottom left. The first read fetches every score, so it takes a few minutes. If it stops partway, the next read carries on from where it stopped.",
            "After that, only new scores are read. To read everything again, keep the pull or the arrow held for six seconds.",
          ],
        },
        find: {
          title: "Searching, filtering and sorting",
          words: [
            "Search with any part of a song's name, in Japanese, English or Chinese.",
            "Filter by difficulty, stars, recent plays and genre. On a phone, the row of filters scrolls sideways.",
            "Sort by name, score, score rank, crown or most recent play.",
          ],
        },
        details: {
          title: "A chart's details",
          words: [
            "Tap a row to open its details. Swipe sideways or use the tabs to switch between your scores and the song details.",
            "The song details show the BPM, max combo, note density and chart picture. Open the picture to zoom in, save it or share it.",
            "Long-press a row, or right-click it on a computer, to add the song to a set.",
          ],
          alt: "A chart's details on a phone, with the scores showing",
        },
      },
    },
  } satisfies GuideWords,
};
