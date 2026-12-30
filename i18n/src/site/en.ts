import { en as app } from "../messages/en";
import type { GuidePageWords } from "./types";

const guideNames = {
  start: "Getting started",
  sync: "Syncing to Hiroba",
  songSearch: "Song search",
  songDetails: app["details.song"],
  gifts: "Gifts and QR codes",
  pipelines: app["nav.pipelines"],
  help: "Help",
};

/** Sections that other guides send the reader to, by their titles. */
const sectionNames = {
  firstLoad: "What loads when",
  offline: "With no connection",
  unsure: "When you can't tell if it saved",
  hold: "The six-second hold",
  chartSource: "Where chart pictures come from",
  sources: "Where song data comes from",
  share: "Sharing, saving and copying pictures",
};

/** A label of the app that would otherwise read as ordinary words of the sentence. */
const q = (label: string): string => `“${label}”`;

export const en = {
  title: "A Better Taiko Hiroba: a better way to use Donder Hiroba",
  about:
    "An unofficial, free and open-source app for Donder Hiroba. See your scores and rating, change your costume and manage favourites on Windows, macOS, Android and iPhone.",
  menu: "Main menu",
  language: "Language",
  guides: "Guides",
  search: "Search songs or guides",
  results: "Search results",
  songs: "Songs",
  readingSongs: app["picker.loading"],
  songsFailed: app["picker.failed"],
  nothingFound: "Nothing found. Try spelling it another way.",
  left: app["scores.removed"],
  headline: "A better way to use Donder Hiroba",
  lead: "Check your scores, change your costume and look up songs on your phone while you're at the arcade. What you loaded last time opens straight away, even with a poor signal.",
  download: "Download",
  downloadFor: {
    windows: "Download for Windows",
    mac: "Download for macOS",
    android: "Download for Android",
    ios: "Use it on iPhone",
  },
  latest: (version: string, date: string) =>
    `Free and open source. Latest version: ${version}, released on ${date}.`,
  overviewOnPc: `The ${app["nav.overview"]} page on a computer, with My Don, the name plate, the score panel and the counts`,
  overviewOnPhone: `The ${app["nav.overview"]} page on a phone`,
  features: {
    offline: {
      title: "Works with no signal",
      words:
        "Your profile, scores and rating stay on your device, so they open at once in an arcade with poor reception or none at all. Loading new scores and syncing changes need a connection, so do those when you're back online.",
      alt: `The ${app["nav.scores"]} page: the charts kept on the device, each with its crown, score rank and stars`,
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
      alt: `The ${app["nav.favorites"]} page with the sets kept on the device`,
    },
    suggest: {
      title: "Charts picked for your level",
      words:
        "Worked out from your own scores: charts a little above your level, cleared charts close to counting for your rating, and charts near your usual BPM and note density.",
      alt: `${app["nav.knowYourself"]}, with suggested charts a little above the player's level`,
    },
  },
  downloadVersion: (version: string) => `Download ${version}`,
  needs: {
    windows: "64-bit",
    mac: "Pick the one for your Mac's processor",
    android: "Android 8 or later",
    ios: "iOS 17.5 or later. It isn't on the App Store, so you install it from a computer with your own Apple account",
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
    title: "Installing on an iPhone or iPad",
    now: "You sign the IPA with your own Apple account, from a computer. A free account will do, but its signature lasts 7 days, and then you go through the same steps again. Install over the old app with the same Apple account and your data stays.",
    steps: [
      "Download the IPA above.",
      "Install Sideloadly on your computer. On Windows you also need iTunes and iCloud, both downloaded from Apple's website.",
      "Connect your iPhone with a cable, unlock it and tap Trust.",
      "Drag the IPA into Sideloadly, enter your Apple ID and press Start.",
      "On the iPhone, turn on Developer Mode under Settings > Privacy & Security.",
      "Trust your Apple ID under Settings > General > VPN & Device Management.",
    ],
    sideloadly: "Get Sideloadly",
    soon: "A version that runs in the browser, inside the Donder Hiroba page you're signed in to, is being made. It isn't available yet.",
  },
  notes: "What's new",
  olderNotes: "Earlier versions",
  songTitle: app["details.song"],
  songAbout: "Stars, BPM, max combo, chart pictures and note density for a Taiko no Tatsujin song.",
  readingSong: "Loading the song…",
  songFailed: "The song didn't load. Check your connection and reload the page.",
  noSong: "Type a song's name in the search bar above to find it.",
  gone: app["scores.removed"],
  difficulty: app["picker.difficulty"],
  maxCombo: "Max combo",
  length: "Length",
  branches: app["details.branched"],
  yes: "Yes",
  no: "No",
  retry: "Retry",
  pictureFrom: (site: string) => `Chart picture from ${site}`,
  chartPicture: (name: string, difficulty: string) => `The ${difficulty} chart of ${name}`,
  unofficial:
    "This is an unofficial project and has no connection with Bandai Namco Entertainment. Taiko no Tatsujin and Donder Hiroba (ドンだーひろば) belong to Bandai Namco Entertainment.",
  sources: "Song and chart data come from:",
  licence: "The source code is available under the MIT License.",
  privacy: "Your Hiroba data travels only between your device and Donder Hiroba.",
  analytics: "This site counts visits anonymously with Cloudflare Web Analytics, without cookies.",
  onPhone: "On a phone",
  onComputer: "On a computer",
  guideGroups: { first: "First steps", pages: "The pages", features: "Features" },
  guideNames,
  guide: {
    start: {
      lead: "Sign in, load your scores, and find your way around.",
      sections: {
        signIn: {
          title: "Signing in",
          steps: [
            `Press ${q(app["signIn.action"])}.`,
            "Sign in with your Bandai Namco ID and choose your card.",
            "The sign-in page closes and your profile loads.",
          ],
          words: [
            `You stay signed in until you sign out in ${app["nav.settings"]}, or until Hiroba signs you out. Next time, the app opens on the page you left and refreshes your profile while you look.`,
            `If you normally sign in with Google, there's an extra step the first time. ${guideNames.help} explains it.`,
          ],
          phone: `The sign-in page opens over the app. ${q(app["signIn.closeBrowser"])} backs out.`,
          computer: `The sign-in page opens in its own window. Close it, or press ${q(app["signIn.cancel"])}, to back out.`,
          alt: `The sign-in screen with the ${app["signIn.action"]} button`,
        },
        firstRead: {
          title: sectionNames.firstLoad,
          words: [
            "Signing in loads your profile: My Don, your name plate, the score panel and your Don Medals.",
            `It doesn't load your scores. Open ${app["nav.scores"]} and refresh once. The first time loads every score, which takes a few minutes. ${app["nav.rating"]} and ${app["nav.knowYourself"]} use the same scores.`,
            `${app["nav.costume"]}, ${app["nav.favorites"]} and ${app["nav.gameSettings"]} load when you first open them.`,
          ],
        },
        menu: {
          title: "The menu",
          words: [
            `Next to the app's name at the top is the button for scanning a gift's QR code (see ${guideNames.gifts}). At the bottom are the ${q(app["profile.readAgain"])} arrow and the time of your last refresh.`,
          ],
          phone: `Swipe right from the left edge of the screen to open the menu, and left to close it. On Android, Back closes whatever is open, then goes to ${app["nav.overview"]}, then leaves the app. On an iPhone or iPad there's a Back arrow at the top left.`,
          computer: `The menu stays open beside the page. In a narrow window, press the ${q(app["nav.menu"])} button at the top left.`,
          alt: "The menu open on a phone, with the scan button next to the app's name",
        },
        readAgain: {
          title: "Refreshing",
          words: [
            "A refresh first asks Hiroba to bring your latest plays over from the game, as the update button on Hiroba's pages does. Then it loads what the page you're on shows.",
            "If a refresh fails, refresh again when you're ready.",
          ],
          phone: "Pull the page down and let go.",
          computer: `Press the ${q(app["profile.readAgain"])} arrow at the bottom of the menu, or F5, or Ctrl+R (⌘R on a Mac).`,
        },
        offline: {
          title: sectionNames.offline,
          words: [
            "Arcades often have poor reception, so the app keeps what it has loaded. With no connection it opens on your saved profile and tells you its date.",
            `${app["nav.scores"]}, ${app["nav.rating"]} and ${app["nav.knowYourself"]} all work from your saved scores. The song search, your sets and any chart picture you've opened before work too.`,
            `${app["nav.costume"]}, ${app["nav.favorites"]} and ${app["nav.gameSettings"]} show what they last loaded, but you can't change them until you're back online and have refreshed. Syncing and the costume preview need a connection as well.`,
          ],
          alt: `${app["nav.overview"]} with no connection, showing the saved profile and its date`,
        },
        tips: {
          title: "The tips",
          words: [
            `The first time you open a page, a few bubbles point out gestures that have no button, such as a swipe or a long press. ${q(app["tips.skip"])} skips the rest for that page, and ${q(app["tips.skipAll"])} the tips of every page. Each tip shows only once, and a new version may bring tips for what it adds.`,
          ],
          alt: `A tip bubble on ${app["nav.overview"]}, with ${app["tips.skipAll"]}, ${app["tips.skip"]} and ${app["tips.next"]}`,
        },
      },
    },
    sync: {
      lead: "What the app changes on your real Hiroba profile, and what to do when a sync doesn't go through.",
      sections: {
        what: {
          title: "What goes to Hiroba",
          words: [
            `Six things change your real profile on Hiroba: your costume, your title, your nickname, your favourite song, your favourites folder and your game settings. Nothing reaches Hiroba until you press ${q(app["write.sync"])}, with one exception: accepting a gift replaces your favourites folder straight away (see ${guideNames.gifts}).`,
            "Everything else stays on your device: the app's settings, your sets, your recent searches, the histories, and the pictures the app makes.",
            "The app signs in as you and changes your real profile, so look at the page before you sync.",
          ],
        },
        bar: {
          title: "Syncing",
          words: [
            `${app["nav.costume"]}, ${app["nav.nameTitle"]}, ${app["nav.favorites"]} and ${app["nav.gameSettings"]} have two buttons at the bottom, ${q(app["edit.reset"])} and ${q(app["write.sync"])}. They're greyed out until you change something, and your changes wait on the page until you sync.`,
            "The app sends each change once and never retries on its own. After a sync, the page shows what Hiroba actually saved. No message means it went through.",
          ],
        },
        reset: {
          title: "Reset and leaving the page",
          words: [
            `${q(app["edit.reset"])} throws away your changes and shows what's on Hiroba again. Be careful: opening another page throws them away too, and so does signing out. You won't be asked first.`,
          ],
        },
        fails: {
          title: "When a sync fails",
          words: [
            `If Hiroba can't be reached, nothing is saved and your changes stay on the page. Sync again once you're online. Hiroba's daily maintenance does the same (${guideNames.help} gives the hours).`,
            "Hiroba can refuse a change. It gives its reason in Japanese, and it will refuse the same change again, so pick something else.",
            "Sometimes Hiroba ends up with something other than what you picked. The page shows what Hiroba saved, and you can change it again.",
            "Hiroba can also save a change but fail to pass it to the game. If it doesn't show in the game, set it again.",
          ],
        },
        unknown: {
          title: sectionNames.unsure,
          words: [
            "Occasionally the app can't tell whether a change was saved. That happens when Hiroba can't be reached right after the change was sent, or when Hiroba signs you out in the middle of a sync.",
            "Sign in again if you need to, refresh the page, and look at what's there before you sync a second time.",
          ],
        },
      },
    },
    overview: {
      lead: `Your profile on one page. The search bar at the top has its own guide, ${guideNames.songSearch}.`,
      alt: `${app["nav.overview"]} with My Don, the name plate, the score panel and the counts`,
      sections: {
        myDon: {
          title: `Shortcuts to ${app["nav.costume"]} and ${app["nav.nameTitle"]}`,
          words: [
            `My Don opens ${app["nav.costume"]}, and your name plate opens ${app["nav.nameTitle"]}.`,
          ],
          phone: "Long-press either one.",
          computer: "Click either one.",
        },
        scorePanel: {
          title: "The score panel",
          words: [
            `The score panel counts your charts by score rank and by crown, at one difficulty only. To change the difficulty, go to ${app["nav.gameSettings"]} and change ${q(app["gameSettings.scoresDifficulty"])}, then sync.`,
          ],
        },
        todaysChange: {
          title: app["settings.todaysChange"],
          words: [
            "The small numbers at the top right of each count show what you've gained or lost today. They appear once a refresh today has found a difference.",
            `A day starts at 08:00, so a night at the arcade that runs past midnight counts as one day. You can change the hour in ${app["nav.settings"]} under ${q(app["settings.dayStart"])}, or hide the numbers under ${q(app["settings.todaysChange"])}.`,
          ],
        },
        shares: {
          title: "Score ranks and crowns as percentages",
          words: [
            "The two bars show your score ranks and crowns as percentages of the charts the panel counts.",
          ],
          phone: "Long-press an icon to see its name.",
          computer:
            "Hover over an icon to see its name, or over part of a bar to see its count too.",
          alt: "The two bars, with an icon and a percentage for each score rank and crown",
        },
        medals: {
          title: app["medal.heading"],
          words: [
            "Your Don Medals appear as Hiroba shows them, with the name in Japanese. They only show right after a refresh, so you won't see them on your saved profile.",
          ],
        },
        share: {
          title: sectionNames.share,
          words: [
            "The share button to the right of the search bar makes one picture of your profile: My Don, your name plate, the score panel and your counts. Once you've refreshed your scores on two different days, it also charts your crowns and score ranks over the last 30 days.",
            "The pictures of your rating and of a gift are shared the same way. For a chart picture, open it full screen, then long-press or right-click it. You can zoom a chart picture with two fingers, the mouse wheel or a double click.",
          ],
          phone: `The share sheet opens. On newer Android versions you first choose ${q(app["snapshot.share"])} or ${q(app["snapshot.save"])}. Saved pictures go to the ${app["app.title"]} folder in Documents.`,
          computer: `Choose ${q(app["snapshot.copy"])} or ${q(app["snapshot.save"])}.`,
        },
      },
    },
    scores: {
      lead: "Every chart you've played, with your best result on it.",
      alt: `The ${app["nav.scores"]} page, with one chart to a row`,
      sections: {
        read: {
          title: "Loading your scores",
          words: [
            `Signing in doesn't load your scores. They're saved on your device and only change when you refresh on ${app["nav.scores"]}, ${app["nav.rating"]} or ${app["nav.knowYourself"]}.`,
            "The first refresh loads everything and takes a few minutes. After that, a refresh only loads the charts you've played since the last one, so it's quick.",
            `If a refresh stops partway, what it loaded is kept. Refresh again to carry on. If your scores ever look wrong, you can load them all again from scratch: see ${q(sectionNames.hold)} in ${guideNames.help}.`,
          ],
        },
        filters: {
          title: "Searching and filtering",
          words: [
            "Type part of a song's name in Japanese, English, Chinese or romaji.",
            `There are three filters: ${app["picker.difficulty"]}, ${app["picker.stars"]} and ${app["picker.genre"]}. You can choose several options in each, and a filter with nothing chosen shows everything. The page opens on the difficulty you chose in ${app["nav.settings"]} under ${q(app["settings.shownDifficulty"])}.`,
            "Leaving the page resets the search, the filters and the sort.",
          ],
          phone: `Slide the row of filters sideways to reach the rest. ${q(app["scores.sort"])} is in the same row.`,
          alt: `The ${app["picker.difficulty"]} filter open on a phone`,
        },
        sort: {
          title: "Sorting",
          words: [
            `${q(app["scores.sort"])} offers nine orders, from ${q(app["scores.sort.name"])} to ${q(app["scores.sort.recent"])}. The page opens on ${q(app["scores.sort.recent"])}. To open on another, change ${q(app["settings.startingSort"])} in ${app["nav.settings"]}.`,
          ],
          alt: `The ${app["scores.sort"]} menu open, with its nine orders`,
        },
        details: {
          title: "A chart's details",
          words: [
            `Press a row to open that chart. On top of what the row shows, you get your place in the ${app["scores.ranking"]}, how many times you've played and cleared the chart, and for some charts your result section by section.`,
            `The buttons at the top switch difficulty. The tabs at the bottom switch between your scores and ${q(app["details.song"])}. The date on the last line is when the scores were loaded, not when you played.`,
          ],
          phone: "Swipe sideways to switch tabs. Pull down to refresh just this song.",
          computer: "The arrow at the top refreshes just this song.",
          alt: `A chart's details on a phone, on the ${app["nav.scores"]} tab`,
        },
        overTime: {
          title: app["scores.overTime"],
          words: [
            `Each time a refresh finds a new result on a chart, the app keeps the old one too. Once there are two, the chart's details draw ${q(app["scores.overTime"])}. Choose a point to see the score and the Good, OK and Bad counts from then.`,
            "The dates are when you refreshed, not when you played.",
          ],
        },
        removed: {
          title: "Removed songs",
          words: [
            `When a song is taken out of the game, Hiroba stops listing it. The app keeps its rows, marked ${q(app["scores.removed"])}, with the last scores it loaded. They can't be opened or refreshed.`,
          ],
        },
        addToSet: {
          title: "Adding a song to a set",
          steps: [
            `Open the row's menu and choose ${q(app["history.addToSet"])}.`,
            `Choose a set, or ${q(app["favorites.newSet"])}.`,
          ],
          words: [`${app["nav.favorites"]} explains what sets are for.`],
          phone: "Long-press the row to open its menu.",
          computer: "Right-click the row to open its menu.",
        },
      },
    },
    rating: {
      lead: "One rating and six skills, worked out from your scores with OurTaiko's formulas.",
      alt: `The ${app["nav.rating"]} page with the rating, the six skills and the charts that count`,
      sections: {
        needs: {
          title: "What it needs",
          words: [
            `${app["nav.rating"]} works from your saved scores, so load those first (see ${app["nav.scores"]}). It also needs OurTaiko's table of chart constants, which the app loads for you. Once the table is saved, the page works with no connection.`,
          ],
        },
        versions: {
          title: `${app["rating.systemShort.ourtaikoV1"]} and ${app["rating.systemShort.ourtaikoV2"]}`,
          words: [
            `OurTaiko has two ratings. V1 rates ${app["difficulty.oni"]} and ${app["difficulty.ura"]} charts. V2 rates ${app["difficulty.hard"]} as well. Each has six skills, and one of them differs: V1 has ${app["rating.figure.power"]} where V2 has ${app["rating.figure.burst"]}.`,
            `Use the switch at the top to see the other one. To choose which one the page opens on, change ${q(app["settings.startingRating"])} in ${app["nav.settings"]}. ${app["nav.knowYourself"]} uses that choice too.`,
          ],
          alt: `The ${app["nav.rating"]} page switched to V2`,
        },
        formula: {
          title: "How a chart is rated",
          words: [
            "A chart's rating comes from two things: its constant, which is how hard OurTaiko judges the chart to be, and your accuracy on it. For accuracy, a Good counts as one, an OK as half and a Bad as nothing. Drumrolls are left out, so a Donderful Combo is 100%.",
            "Below 75% accuracy a chart has no rating. A chart OurTaiko hasn't given a constant has none either.",
            `Don't confuse this accuracy, your percentage on one chart, with ${q(app["rating.figure.accuracy"])}, which is one of the six skills.`,
          ],
        },
        counted: {
          title: "Which charts count",
          words: [
            `Your rating and skills come from your 20 best-rated charts, listed under ${q(app["rating.best"])}. ${q(app["rating.next"])} lists the charts just behind them.`,
            "Each row starts with three numbers: the chart's rating, its constant (Const.) and your accuracy. Press a row to open the chart.",
          ],
          alt: `${app["rating.best"]}, each row starting with its rating, constant and accuracy`,
        },
        records: {
          title: "Earlier records",
          words: [
            `Whenever a refresh changes your rating, the app keeps a record. Once there are two, ${q(app["rating.overTime"])} draws them as a line, with a slider underneath. A dashed stretch of the line is an estimate.`,
            `Slide back to see the page as it was at an earlier record. Charts that had just entered a list are marked ${q(app["rating.cameIn"])}, and charts that had dropped out of the top 20 are marked ${q(app["rating.wentOut"])}.`,
          ],
        },
        share: {
          title: "Sharing your rating",
          words: [
            `The share button at the top right makes a picture of your rating, your skills and both lists. It always shows your latest rating, wherever the slider is. Sharing works as described under ${q(sectionNames.share)} in ${app["nav.overview"]}.`,
          ],
        },
      },
    },
    knowYourself: {
      lead: "What your scores say about how you play, and what to play next.",
      alt: `${app["nav.knowYourself"]}, with a summary on each card`,
      sections: {
        how: {
          title: "How it works",
          words: [
            `The page works from your saved scores, so load those first (see ${app["nav.scores"]}). It looks at one difficulty at a time. Choose it at the top.`,
            "Each card sums up one thing about your play. Press a card to see more.",
          ],
        },
        ladder: {
          title: app["know.ladder"],
          words: [
            "For each star level, the ladder shows how many charts you've cleared, how many you've played without clearing, and how many you've never played.",
            "Your wall is the lowest star level where you've cleared fewer than half of the charts you've tried. A level only counts once you've tried five charts there.",
            `Press a star level to list the charts you haven't cleared there. ${q(app["know.never"])} and ${q(app["know.tried"])} narrow the list.`,
          ],
          alt: `The ${app["know.ladder"]} card open, with a bar for each star level`,
        },
        ranks: {
          title: app["panel.ranks"],
          words: [
            "This card shows which score ranks you get at each star level. Its summary is your median score rank: half of the charts you've played reach it or beat it.",
          ],
        },
        bands: {
          title: `${app["know.perSecond"]} and ${app["know.bpm"]}`,
          words: [
            `Two cards group your charts by hits per second and by BPM. Songs whose BPM changes get their own group, ${q(app["know.changing"])}.`,
            "The trophy marks the group where your high scores are strongest. Press a group to list the charts you haven't cleared in it.",
          ],
          alt: `The ${app["know.perSecond"]} card open, with a trophy on the best range`,
        },
        near: {
          title: `${app["know.almost.fullCombo"]} and ${app["know.almost.donderful"]}`,
          words: [
            "These two cards list the charts where you're only a few hits away: cleared charts with only a few Bad, and Full Combos with only a few OK. The closest come first.",
          ],
        },
        suggest: {
          title: "What to play next",
          words: [
            `Three cards suggest charts. Two of them use “your level”, which is the median constant of the 20 charts that count for your rating.`,
            `${q(app["know.suggest.harder"])} lists charts you haven't cleared that are just above your level.`,
            `${q(app["know.suggest.comfort"])} lists charts you've cleared that aren't in your top 20 yet, but would be if you played them at your usual accuracy. Each row shows your accuracy now and the accuracy you need. This card appears once 20 of your charts have a rating.`,
            `${q(app["know.suggest.joy"])} lists charts near the BPM and density you usually play, starting with the ones you've played least. Untick ${q(app["know.showNever"])} to keep to charts you know.`,
            `The first two cards follow the rating you chose in ${app["nav.settings"]} under ${q(app["settings.startingRating"])}, so they only appear at difficulties that rating covers.`,
          ],
          alt: "Suggested charts on a phone, with a box to tick on each row",
        },
        addToSet: {
          title: "Adding songs to a set",
          words: [
            `Any list of charts on this page can become a set for your next trip to the arcade. ${app["nav.favorites"]} explains sets.`,
          ],
          steps: [
            "Open a card. If it has rows, open a row.",
            `Tick the charts you want and press ${q(app["know.addTicked"])}. Or press the button beside it to add the first songs in the list, up to 30.`,
            `Choose a set, or ${q(app["favorites.newSet"])}.`,
          ],
        },
        overTime: {
          title: "Plays, crowns and score ranks over time",
          words: [
            "The last three cards draw charts over time. They need your scores refreshed on two different days, with something changed in between. The dates are when you refreshed, not when you played.",
          ],
        },
      },
    },
    costume: {
      lead: "Dress My Don and choose its colours.",
      alt: `The ${app["nav.costume"]} page with My Don's preview, the colours and the items`,
      sections: {
        items: {
          title: "Changing a part",
          words: [
            `My Don has eight parts: three colours and five items. Press a part, then press a colour or an item. Only items you own are listed, and ${q(app["costume.remove"])} at the start of the list takes an item off.`,
            `A ${app["costume.part.costume1"]} covers everything, so wearing one takes off ${app["costume.part.costume2"]}, ${app["costume.part.costume3"]}, ${app["costume.part.costume4"]} and ${app["costume.part.costume5"]}. Picking any of those four takes off the ${app["costume.part.costume1"]}.`,
            `The preview updates with each pick and needs a connection. When you're happy, press ${q(app["write.sync"])} (see ${guideNames.sync}).`,
          ],
          alt: `The Head items on a phone, with ${app["costume.remove"]} at the start`,
        },
        history: {
          title: "Wearing an earlier costume",
          words: [
            `${q(app["costume.history"])} keeps the last 30 costumes you've synced from this device. Pick one to put it back on the page, then press ${q(app["write.sync"])} to wear it.`,
          ],
        },
        missing: {
          title: "Item pictures that don't show",
          words: [
            `An item whose picture didn't load shows its number, and you can still pick it. To download the pictures again, see ${q(sectionNames.hold)} in ${guideNames.help}.`,
          ],
        },
      },
    },
    nameTitle: {
      lead: "Change the title on your name plate, and your nickname.",
      alt: `${app["nav.nameTitle"]} with the name plate, the title list and the nickname`,
      sections: {
        title: {
          title: "Changing your title",
          steps: [
            `Press the ${q(app["title.heading"])} field. The list of your titles loads from Hiroba, so this needs a connection.`,
            "Type to narrow the list, then choose a title.",
            `Press ${q(app["write.sync"])}.`,
          ],
          words: [
            "The list only has titles you own, and you can't take your title off here.",
            "Be careful if the title you're wearing isn't in the list. That can happen with a title you built from parts on Hiroba. Once you change it, you can only get it back on Hiroba's site.",
            `If several of your titles have the same name, they're all marked ${q(app["title.current"])}.`,
          ],
          alt: "The list of titles open under the name plate",
        },
        nickname: {
          title: "Changing your nickname",
          words: [
            `A nickname can be up to 10 characters. Hiroba asks you not to use your real name or other personal information. Type the new one and press ${q(app["write.sync"])}, or Enter.`,
            "Hiroba sometimes closes nickname changes. The field is locked while it does, but you can still change your title.",
          ],
        },
        both: {
          title: "Changing both at once",
          words: [
            `One sync sends both. If the title fails, the nickname isn't sent, so press ${q(app["write.sync"])} again.`,
          ],
        },
      },
    },
    favorites: {
      lead: "One favourite song and one favourites folder on Hiroba, and as many sets as you like on your device.",
      alt: `The ${app["nav.favorites"]} page with the favourite song and the favourites folder`,
      sections: {
        song: {
          title: "Your favourite song",
          words: [
            `Press ${q(app["favorites.song.change"])}, choose a song, then press ${q(app["write.sync"])}. A song with an Ura chart is listed twice, so you can choose that chart.`,
          ],
        },
        folder: {
          title: "The favourites folder",
          words: [
            `The favourites folder is on Hiroba. It has room for 30 songs, and it's the folder you see in the game. You can't change it one song at a time here. You replace the whole folder: with a set, with an earlier folder from ${q(app["favorites.history"])}, or with a gift.`,
            `${q(app["favorites.saveToSet"])} copies the folder's songs into a set, so you can keep them or edit them.`,
          ],
          alt: `The ${app["favorites.folder.heading"]} card, with ${app["favorites.saveToSet"]}`,
        },
        sets: {
          title: app["favorites.sets"],
          words: [
            "A set is a list of up to 30 songs with a name, saved on this device only. Keep as many as you like: one for practice, one for a friend's visit.",
            `In the list of sets, ${q(app["favorites.current"])} takes you back to the folder, and a tick marks a set that matches the folder.`,
          ],
          phone:
            "Swipe left from the right edge of the screen to open your sets. Long-press a set to rename or delete it. Long-press and drag to move it.",
          computer: `Press the ${q(app["favorites.sets"])} icon at the top right. Right-click a set to rename or delete it. Drag it by its handle to move it.`,
          alt: "The sets on a phone",
        },
        edit: {
          title: "Filling and ordering a set",
          steps: [
            `Open the set and press ${q(app["favorites.edit"])}.`,
            `Press ${q(app["favorites.addSongs"])} and tick songs in the picker. The button on a row removes that song.`,
            "Drag the songs into the order you want.",
            `Press ${q(app["favorites.saveSet"])}.`,
          ],
          phone: "Long-press a song, then drag it.",
          computer: "Drag a song by its handle.",
        },
        picker: {
          title: "Finding songs in the picker",
          words: [
            `The picker lists the newest songs first. Search by name, or narrow the list with ${app["picker.genre"]}, ${app["picker.difficulty"]} and ${app["picker.stars"]}.`,
            "For your favourite song and for sets, the picker only lists songs Hiroba lets you add to favourites. For a gift, it lists every song.",
          ],
        },
        swap: {
          title: "Putting a set into the folder",
          steps: [
            "Open the set.",
            `Press ${q(app["write.sync"])}. The set's songs replace the whole folder, in the set's order.`,
          ],
          words: [`The folder you replaced is kept in ${q(app["favorites.history"])}.`],
        },
        history: {
          title: "Going back to an earlier folder",
          words: [
            `${q(app["favorites.history"])} keeps the last 30 folders you've replaced from this device. You'll find it on the ${q(app["favorites.current"])} view.`,
          ],
          steps: [
            `Press ${q(app["favorites.history"])} and open an entry.`,
            `Press ${q(app["favorites.history.putBack"])} to see its songs on the page.`,
            `Press ${q(app["write.sync"])} to make it your folder again.`,
          ],
        },
        gifts: {
          title: "Giving songs to another player",
          words: [
            `The gift icon on the ${q(app["favorites.current"])} view makes a gift of songs for another player. See ${guideNames.gifts}.`,
          ],
        },
      },
    },
    gameSettings: {
      lead: `The same settings as on Hiroba's game settings page. Change what you like, then press ${q(app["write.sync"])} (see ${guideNames.sync}).`,
      alt: `${app["nav.gameSettings"]}, with the profile, the score panel and the default play options`,
      sections: {
        how: {
          title: "Two things to know",
          words: [
            `${q(app["gameSettings.scoresDifficulty"])} chooses which difficulty the score panel on ${app["nav.overview"]} counts.`,
            "Drum sound names are shown in Japanese, as Hiroba gives them.",
          ],
        },
        byDifficulty: {
          title: app["gameSettings.byDifficulty"],
          words: [
            `These three settings decide what the game's ${q(app["gameSettings.byDifficulty"])} folder opens on. Choose ${q(app["gameSettings.eachTime"])} if you'd rather the game asked you at each play.`,
          ],
        },
        songSelect: {
          title: app["gameSettings.doubleCharts"],
          words: [
            "This shows or hides Double Play charts in the game. Hiroba locks it while you're entered in a competition or challenge that has Double Play charts.",
          ],
        },
      },
    },
    settings: {
      lead: "Settings for the app itself. They stay on this device and are never sent to Hiroba.",
      alt: `${app["nav.settings"]}, with the language, the appearance and the account`,
      sections: {
        language: {
          title: app["settings.language"],
          words: [
            "The app is in English, Japanese, Simplified Chinese and Traditional Chinese. By default it follows your device.",
            "What comes from Hiroba is never translated: your nickname, your title, the names of Don Medals, and Hiroba's reason when it refuses a change.",
          ],
        },
        defaults: {
          title: "Default choices",
          words: [
            `${q(app["settings.shownDifficulty"])}: each song shows one star level up front, and this chooses which difficulty's. ${app["nav.scores"]}, ${app["nav.knowYourself"]} and song details open on this difficulty too. If you choose ${app["difficulty.oni"]}, you get ${app["difficulty.ura"]} with it.`,
            `${q(app["settings.todaysChange"])} shows or hides the small numbers on the score panel, and ${q(app["settings.dayStart"])} sets the hour they count from.`,
            `${q(app["settings.startingSort"])} is the order ${app["nav.scores"]} opens in. ${q(app["settings.startingRating"])} is the rating that ${app["nav.rating"]} opens on, V1 or V2.`,
          ],
          alt: `${app["settings.songLevels"]}, ${app["nav.overview"]}, ${app["nav.scores"]} and ${app["nav.rating"]} in ${app["nav.settings"]}`,
        },
        chartSource: {
          title: sectionNames.chartSource,
          words: [
            `${q(app["settings.chartSource"])} has three choices:`,
            `${app["settings.chartSource.cdn"]}: ready-made pictures. The quickest, and the default.`,
            `${app["settings.chartSource.tja"]}: draws each chart on your device. Slower.`,
            `${app["settings.chartSource.wiki"]}: the pictures taiko.wiki links to.`,
            "If your choice doesn't have a chart, you get taiko.wiki's pictures instead.",
          ],
          alt: `${app["settings.songData"]} in ${app["nav.settings"]}, with the ${app["settings.chartSource"]} choice and the list of sources`,
        },
        account: {
          title: "Signing out",
          words: [
            `${q(app["signOut.action"])} signs you out straight away, without asking, and takes you back to the sign-in screen.`,
            "Your scores, histories, sets, settings and pictures stay on the device. Only your saved profile is forgotten.",
          ],
        },
        updates: {
          title: app["settings.updates"],
          words: [
            `The app looks for a newer version when it starts and tells you what's new. ${q(app["update.download"])} opens that version's page in your browser. The app never installs anything itself. You can also check at any time with ${q(app["update.check"])}.`,
          ],
        },
        sources: {
          title: sectionNames.sources,
          words: [
            `${q(app["settings.songData"])} lists the sites the app gets song data from:`,
            "taiko.wiki for the song list.",
            "The Chinese Taiko no Tatsujin Wiki for the official Chinese song names.",
            "OurTaiko and the Taiko no Tatsujin Fumen Database for the rating formulas and constants.",
            "ESE for the chart files, which TJA Renderer and ABTH CDN turn into pictures. The app doesn't keep chart files, only note counts and pictures.",
          ],
        },
      },
    },
    songSearch: {
      lead: "Look up any song in the game by part of its name.",
      sections: {
        open: {
          title: "Searching",
          words: [
            `The search bar is at the top of ${app["nav.overview"]}. Press it, or just start typing. You can type part of a name in Japanese, English, Chinese or romaji.`,
            "Each result shows the song's name, artists, star levels and BPM. Press one to open the song.",
            "To close the search, press the arrow in the bar, Escape, or Back.",
          ],
          alt: "The song search on a phone",
        },
        recent: {
          title: "Recent searches",
          words: [
            "Before you type, the search shows your last ten searches. Press one to search again, or its cross to remove it.",
          ],
        },
        newSong: {
          title: "A new song that's missing",
          words: [
            "If a new song isn't found, your saved song list is probably older than the song. Refresh the list with the search open, then search again.",
          ],
          phone: "Pull down and hold for six seconds.",
          computer: `Hold the ${q(app["profile.readAgain"])} arrow for six seconds.`,
          alt: "A search that found nothing, on a phone",
        },
      },
    },
    songDetails: {
      lead: "One song: its charts, BPM, note density and chart pictures, and your scores on it.",
      sections: {
        open: {
          title: "Opening a song",
          words: [
            `You can open a song from the song search, or from any row on ${app["nav.scores"]}, ${app["nav.rating"]}, ${app["nav.knowYourself"]} or ${app["nav.favorites"]}. It has two tabs: ${q(app["details.song"])} and your scores.`,
          ],
          phone: "Swipe sideways to switch tabs.",
          computer: "The tabs are at the bottom of the window.",
        },
        difficulties: {
          title: "Choosing a chart",
          words: [
            "There's a button for each of the song's charts. Both tabs follow the one you choose.",
          ],
          alt: "A song's details on a phone, with the difficulty buttons, the BPM and the max combo",
        },
        facts: {
          title: `The ${q(app["details.song"])} tab`,
          words: [
            "This tab shows the song's BPM and genres. For the chart you chose, it shows the max combo, the average hits per second, and whether the chart is branched.",
            `${q(app["details.density"])} is a graph of the hits in each second of the song. A branched chart has one line for each branch. Some charts have no graph.`,
          ],
        },
        pictures: {
          title: app["settings.chartSource"],
          words: [
            `Below the graph is the chart as a picture. You choose where chart pictures come from in ${app["nav.settings"]} (see ${q(sectionNames.chartSource)} there).`,
            `Press the picture to open it full screen. To zoom, save or share it, see ${q(sectionNames.share)} in ${app["nav.overview"]}.`,
            "A few pictures are marked because they may not match the chart in the game.",
          ],
          alt: "A chart picture open full screen on a phone",
        },
        scores: {
          title: "The scores tab",
          words: [
            `This tab shows your scores on the chart you chose. It's the same as opening the chart from ${app["nav.scores"]} (see ${q("A chart's details")} there).`,
          ],
        },
        readAgain: {
          title: "Refreshing a song",
          words: [
            `On the scores tab, a refresh loads this song's scores from Hiroba. On the ${q(app["details.song"])} tab, it loads the note density again. A six-second hold there loads the chart pictures again too.`,
          ],
          phone: "Pull down on either tab.",
          computer: "Press the arrow at the top of the window.",
        },
      },
    },
    gifts: {
      lead: "Give another player up to four songs as a picture with a QR code, or accept a gift yourself.",
      sections: {
        what: {
          title: "What a gift does",
          words: [
            "A gift is a picture with a QR code. It carries up to four songs, your nickname and, if you like, a title. The other player scans it in this app.",
            "Accepting a gift replaces their whole favourites folder with your songs. Tell them so when you send it.",
          ],
        },
        make: {
          title: "Making a gift",
          steps: [
            `On ${app["nav.favorites"]}, in the ${q(app["favorites.current"])} view, press the gift icon.`,
            "Add a title if you like.",
            `Press ${q(app["favorites.addSongs"])} and tick up to four. You can give any song.`,
            `Choose ${q(app["gift.shown"])} or ${q(app["gift.mystery"])}. A mystery gift hides the songs until it's accepted.`,
            `Press the share button at the top. Sharing works as described under ${q(sectionNames.share)} in ${app["nav.overview"]}.`,
          ],
          words: ["A gift you leave without sharing isn't saved."],
          alt: "A new gift on a phone, with its title, its songs and the preview",
        },
        share: {
          title: "Sending it",
          words: [
            "Send the picture any way you like: a chat app, email, or straight from your screen. The other player only needs to scan the QR code.",
          ],
        },
        scan: {
          title: "Scanning a gift",
          words: [`Press ${q(app["scan.button"])}, next to the app's name in the menu.`],
          phone: `The camera opens. Point it at the QR code. If you have the gift as a saved picture, press ${q(app["scan.pick"])} instead.`,
          computer: "A file chooser opens. Choose the gift's picture.",
          alt: "The camera over a gift's QR code, with the button for choosing a picture instead",
        },
        accept: {
          title: "Accepting a gift",
          words: [
            "After the scan, you see who made the gift and when, and its songs unless it's a mystery gift.",
            `${q(app["gift.accept"])} replaces your whole favourites folder on Hiroba with the gift's songs, straight away. Your old folder is kept in ${q(app["favorites.history"])} on ${app["nav.favorites"]}, and you can put it back from there.`,
            "If Hiroba won't let you add one of the gift's songs to your favourites, you can't accept the gift.",
          ],
          alt: `A scanned gift with who made it, its songs, and ${app["favorites.delete.cancel"]} and ${app["gift.accept"]}`,
        },
      },
    },
    pipelines: {
      lead: "What the app is loading or sending right now. Most players never need this page.",
      alt: `The ${app["nav.pipelines"]} page, with a card for each kind of request`,
      sections: {
        what: {
          title: "When it helps",
          words: [
            "Open it when a refresh seems stuck, to see whether it's running or waiting. Or open it when something has failed and you want the error code for a report. Press an entry to see it.",
          ],
        },
        open: {
          title: "Opening it",
          phone: "With the menu open, swipe right once more. Swipe left to go back.",
          computer:
            "Press the small arrow at the bottom left of the menu. Press it again to go back.",
        },
      },
    },
    help: {
      lead: "What to do when something goes wrong, where your data goes, and how to report a problem.",
      sections: {
        cantSignIn: {
          title: "Can't sign in",
          words: [
            "Google doesn't allow signing in inside an app, so the app opens Hiroba's sign-in page in your browser instead. Signing in there doesn't sign the app in. In the browser, add an email address and password to your Bandai Namco ID. You only need to do this once. Then sign in to the app with those.",
            "If you closed the sign-in before choosing your card, sign in again and choose it.",
          ],
        },
        signedOut: {
          title: "Signed out unexpectedly",
          words: [
            `Hiroba signs you out from time to time. Nothing on your device is lost, so just sign in again. If it happened in the middle of a sync, see ${q(sectionNames.unsure)} in ${guideNames.sync}.`,
          ],
        },
        noNewScores: {
          title: "New scores aren't showing",
          words: [
            `Refresh on ${app["nav.scores"]}. Hiroba only brings your plays over from the game when it's asked, and a refresh asks it.`,
            "If scores are still missing, load every score again with the six-second hold below.",
          ],
        },
        hold: {
          title: sectionNames.hold,
          words: [
            "Hold a refresh for six seconds and it loads more than usual. A ring fills while you hold. What it loads depends on the page:",
            `${app["nav.overview"]}, ${app["nav.costume"]}, ${app["nav.nameTitle"]}: downloads the page's Hiroba pictures again. Use it when a picture is wrong, out of date or missing.`,
            `${app["nav.overview"]} with the song search open: refreshes the song list. Use it when a new song can't be found.`,
            `${app["nav.scores"]}: loads every score again from scratch, which takes a few minutes. Use it when your scores look wrong or incomplete.`,
            "For pictures and scores, you'll be asked to confirm first.",
          ],
          phone: "Pull the page down and keep it down for six seconds.",
          computer: `Keep the ${q(app["profile.readAgain"])} arrow pressed for six seconds.`,
        },
        readFailed: {
          title: "A refresh failed or stopped",
          words: [
            "The message tells you what went wrong. Most of the time the fix is to check your connection, or wait a little, and refresh again.",
            "If the message asks you to update the app, Hiroba has probably changed its pages. Update, or report the error code if you're already up to date.",
            `A refresh of scores that stops partway keeps what it loaded. With no connection at all, the app still works: see ${q(sectionNames.offline)} in ${guideNames.start}.`,
          ],
          alt: `A failed refresh on ${app["nav.overview"]}, with the reason above the saved profile`,
        },
        maintenance: {
          title: "Hiroba's maintenance hours",
          words: [
            "Hiroba closes every day from 05:00 to 07:00 Japan time. You can't refresh or sync during those hours, but you can still look at everything saved on your device.",
          ],
        },
        crash: {
          title: "Something went wrong in the app",
          words: [
            `If one page fails, open another page or restart the app. If the whole window fails, press ${q(app["crash.reload"])}. If the app won't start at all, install it again. In each case you get an error code you can report.`,
          ],
        },
        data: {
          title: "Where your data goes",
          words: [
            `Your Hiroba data travels between your device and Donder Hiroba, and nowhere else. The app also gets public song data from other sites (${app["nav.settings"]} lists them) and sends them nothing about you.`,
            "Everything the app loads is saved on your device: your sign-in, profile, scores, histories, sets, settings and pictures. On Android this is left out of the system's backup, so it doesn't move to a new phone.",
          ],
        },
        kept: {
          title: "Updating and deleting the app",
          words: [
            "Installing a newer version over the old one keeps everything. On an iPhone, sign the new IPA with the same Apple account and install it over the old app. Don't delete the old app first.",
            "Deleting the app deletes everything it saved on that device. Your Hiroba profile isn't affected.",
          ],
        },
        report: {
          title: "Reporting a problem",
          words: [
            `Report problems on the project's GitHub page, under Issues. The ${q(app["settings.github"])} row in ${app["nav.settings"]} opens it.`,
            "Say what you did, what you expected and what happened. Add the error code if there was one, and your version number. Never post your password.",
          ],
        },
      },
    },
  } satisfies Readonly<Record<string, GuidePageWords>>,
};
