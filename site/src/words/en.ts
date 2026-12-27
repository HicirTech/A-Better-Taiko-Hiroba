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
    offline: {
      title: "Works with no signal",
      words:
        "Your profile, scores and rating are kept on your device as last read, so they open at once in an arcade with poor reception or none at all. Reading new scores and syncing changes wait until you're back online.",
      alt: "The Scores page: the charts kept on the device, each with its crown, score rank and stars",
    },
    search: {
      title: "Search songs in your language",
      words:
        "Type part of a name in Japanese, English, Chinese or romaji. Each song found shows its BPM and star levels, and opens on its details: chart pictures, note density and your scores.",
      alt: "The song search, with the songs found for a few letters",
    },
    sets: {
      title: "More than one set of favourites",
      words:
        "Hiroba has a single favourites folder of 30 songs. Here you keep as many sets as you like on your device, and one sync swaps the whole folder for a set before you play.",
      alt: "The Favourites page with the sets kept on the device",
    },
    suggest: {
      title: "Charts picked for your level",
      words:
        "Worked out from your own scores: charts just above your level, cleared charts that could raise your rating, and charts near the tempo and note density you play most.",
      alt: "Know yourself, with suggested charts a little above the player's level",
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
    overview: {
      lead: "Your profile at a glance, and the place to look up any song.",
      alt: "The Overview: My Don, the name plate, the score panel and the totals",
      sections: {
        page: {
          title: "What it shows",
          words: [
            "My Don, your name plate and the score panel come first. Below them, bars show how many of each score rank and crown you have, and then come your Don Medals.",
            "The small numbers on the score panel are today's change: what each score rank and crown gained or lost today. In Settings you can choose the hour a day starts, or hide them.",
            "Long-press My Don to open Costume, or your name plate to open Nickname & title. On a computer, click them.",
          ],
        },
        search: {
          title: "Looking a song up",
          words: [
            "Tap the search bar at the top and type part of a name, in Japanese, English, Chinese or romaji.",
            "Tap a song for its details: BPM, each chart's stars and max combo, note density and chart pictures. Your scores on it are a tab or a swipe away.",
            "Can't find a new song? With the search open, pull down and hold for six seconds to read the song list again. On a computer, hold the Read again arrow at the bottom left for six seconds.",
          ],
          alt: "The song search on a phone",
        },
        share: {
          title: "Sharing your profile",
          words: [
            "The share button beside the search bar makes a picture of your profile. Once your scores have been read on two different days, the picture also charts your crowns and score ranks over time.",
          ],
        },
      },
    },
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
            "Filter by difficulty, stars and genre. On a phone, the row of filters scrolls sideways.",
            "Sort by name, score, score rank, crown, genre, plays, clears, Full Combos or most recent play.",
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
    rating: {
      lead: "Your rating and six skills, worked out from your scores with OurTaiko's formulas.",
      alt: "The Rating page: the total, a radar chart of six skills and the charts that count",
      sections: {
        versions: {
          title: "V1 and V2",
          words: [
            "Switch between V1 and V2 at the top. V1 rates Extreme and Extreme (Ura) charts; V2 rates Hard as well.",
            "A chart is rated once your accuracy on it reaches 75%. Your 20 best-rated charts count, and the page lists the next 20 too.",
            "Settings chooses the version the page opens on. Know yourself picks its suggestions by that version too.",
          ],
        },
        time: {
          title: "Your rating over time",
          words: [
            "Each time a read of your scores moves your rating, a record is kept. Drag the slider to see your rating at an earlier record and what changed since the one before: the charts that came in, dropped out, rose or fell.",
            "The share button always makes a picture of your latest rating, wherever the slider stands.",
          ],
        },
      },
    },
    knowYourself: {
      lead: "What your scores say about you, and what to play next.",
      alt: "Know yourself: the cards, each with its finding",
      sections: {
        cards: {
          title: "The cards",
          words: [
            "Choose a difficulty at the top. The cards show how many charts you've cleared at each star level, how your score ranks are spread, and the hits per second and BPM at which you score best.",
            "Two more list the charts a few Bad hits away from a Full Combo, and those a few OK hits away from a Donderful Combo.",
            "The last three follow your plays, crowns and score ranks over time.",
          ],
        },
        suggest: {
          title: "What to play next",
          words: [
            "A little harder: charts you haven't cleared yet, just above your level.",
            "Scores in comfort: charts you've cleared, within your level, that would count towards your rating at your usual accuracy.",
            "For the joy of it: charts near the tempo and note density you play most.",
            "The first two go by your rating, so they show only at the difficulties it rates. Tick the charts you like and add them to a set, ready for your next visit to the arcade.",
          ],
          alt: "Suggested charts on a phone, with boxes to tick",
        },
      },
    },
    costume: {
      lead: "Dress My Don and choose its colours, and see the result before anything is saved.",
      alt: "The Costume page: My Don's preview, the colours and the items",
      sections: {
        change: {
          title: "Changing costume",
          words: [
            "Pick colours and items, and the preview follows. Hiroba draws the preview, so it needs a connection. Nothing is saved until you press Sync to Hiroba; Reset goes back to what you're wearing.",
            "Putting on a Mascot takes off Head, Body, Makeup and Mini Character.",
          ],
        },
        history: {
          title: "Costumes worn before",
          words: [
            "History keeps the costumes you wore before. Pick one to see it in the preview, then sync to wear it again.",
          ],
        },
      },
    },
    nameTitle: {
      lead: "Change your nickname and the title on your name plate.",
      alt: "Nickname & title: the name plate, a list of titles and the nickname",
      sections: {
        change: {
          title: "Changing them",
          words: [
            "Open the list of titles and choose one of those you own; type to narrow the list. Enter a new nickname underneath. Hiroba asks you not to enter your real name or other personal information.",
            "Sync to Hiroba saves the title first, then the nickname. When Hiroba isn't taking nickname changes, the page says so and the nickname can't be edited.",
          ],
        },
      },
    },
    favorites: {
      lead: "Your favourite song, your favourites folder on Hiroba, and as many sets as you like.",
      alt: "The Favourites page: the favourite song and the songs in the folder",
      sections: {
        sets: {
          title: "Sets",
          words: [
            "A set is a list of up to 30 songs kept on your device. To open your sets, swipe left from the right edge of the screen; on a computer, click the Sets button.",
            "Open a set and press Sync to Hiroba, and it replaces the whole folder in one go. The folder it replaced stays in History, where you can put it back or save it as a set.",
            "Press Edit to add, remove or reorder songs, then Save. To move a song, long-press it and drag; on a computer, drag it by its handle.",
            "Long-press a set in the list, or right-click it on a computer, to rename or delete it.",
          ],
          alt: "The sets on a phone",
        },
        gifts: {
          title: "Giving songs away",
          words: [
            "The gift button puts up to four songs into a picture with a QR code. Show the songs on it, or make it a mystery gift whose songs appear once it is accepted.",
            "To accept a gift, press the scan button beside the app's name. On a phone, point the camera at the code or choose the picture; on a computer, choose the picture. The gift's songs replace your favourites folder on Hiroba, and the old folder stays in History.",
          ],
        },
      },
    },
    gameSettings: {
      lead: "The settings the game uses when you play, the same ones as on Hiroba's own settings page.",
      alt: "Game settings: the profile, the score panel and the default play options",
      sections: {
        change: {
          title: "Changing them",
          words: [
            "Your region and who can see your profile; the score panel's difficulty and whether your Dan-i shows; the play options a game starts with, such as Speed; and how Choose by difficulty lists its songs.",
            "Your changes wait on the page until you press Sync to Hiroba, which sends them all at once.",
          ],
        },
      },
    },
    settings: {
      lead: "Settings for the app itself: its language, its appearance and how its pages open.",
      alt: "Settings: the language, the theme and the account",
      sections: {
        look: {
          title: "Language and appearance",
          words: [
            "The app comes in English, Japanese, Simplified Chinese and Traditional Chinese, or follows your system's language.",
            "Choose the default theme or Hiroba's colours, in light, in dark or following your system.",
          ],
        },
        start: {
          title: "How pages open",
          words: [
            "Choose the difficulty whose stars show first on each song, the order Scores opens in, the version Rating opens on, and the hour at which a day starts for today's change.",
          ],
        },
        account: {
          title: "Your account",
          words: [
            "You stay signed in until you sign out here. Hiroba's pictures, your recent plays and your scores stay on the device after that.",
          ],
        },
      },
    },
  } satisfies GuideWords,
};
