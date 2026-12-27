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
  retry: "Retry",
  pictureFrom: (site: string) => `Chart picture from ${site}`,
  chartPicture: (name: string, difficulty: string) => `The ${difficulty} chart of ${name}`,
  unofficial:
    "This is an unofficial project and has no connection with Bandai Namco Entertainment. Taiko no Tatsujin and Donder Hiroba (ドンだーひろば) belong to Bandai Namco Entertainment.",
  sources: "Song and chart data come from:",
  licence: "The source code is available under the MIT License.",
  privacy: "Your data only ever travels between your device and Donder Hiroba.",
  analytics: "This site counts visits anonymously with Cloudflare Web Analytics, without cookies.",
  onPhone: "On a phone",
  onComputer: "On a computer",
  guideGroups: { first: "First steps", pages: "The pages", features: "Features" },
  guideNames: {
    start: "Getting started",
    sync: "Syncing to Hiroba",
    songSearch: "Song search",
    songDetails: "Song details",
    gifts: "Gifts and QR codes",
    pipelines: "Pipelines",
    help: "Questions and troubles",
  },
  guide: {
    start: {
      lead: "Sign in with your Bandai Namco ID, find your way around the app, and learn how it reads Donder Hiroba.",
      sections: {
        signIn: {
          title: "Signing in",
          words: [
            "Before you sign in, the app shows one card and no menu. The sign-in page is Hiroba's own: the app never sees your password.",
            "Some services, such as Google, do not allow signing in inside an app. The app then stops the sign-in and opens Hiroba's sign-in page in your browser. Signing in there does not sign the app in: add a mail address and password to your Bandai Namco ID there once, then sign in to the app with them.",
          ],
          steps: [
            "Press Sign in to Hiroba. A sign-in window opens on Hiroba's sign-in page.",
            "Sign in with your Bandai Namco ID and choose your card.",
            "The window closes and the app reads your profile. Cancel sign-in stops a sign-in that is still under way.",
          ],
          alt: "The sign-in card with the Sign in to Hiroba button",
        },
        staySignedIn: {
          title: "Staying signed in",
          words: [
            "You stay signed in on the device until you sign out in Settings, or until Hiroba ends the session. When Hiroba ends it, the app goes back to the sign-in card and says why.",
            "The next time you open the app, it opens at once on the page you were on, with your profile as last read, and reads Hiroba again in the background. A song's details left open are open again too.",
          ],
        },
        firstRead: {
          title: "The first read",
          words: [
            "Right after you sign in, the app reads your profile: My Don, your name plate, the score panel, your crowns and score ranks, and your Don Medals. Hiroba's pictures are fetched once and then kept on the device.",
            "Your scores are not read until you ask. Open Scores and read the page again, as described below. The first read fetches every score, so it takes a few minutes. Rating and Know yourself work from the same scores.",
            "Costume, Favourites and Game settings are each read from Hiroba when you first open them.",
          ],
        },
        menu: {
          title: "The menu",
          words: [
            "The menu lists the nine pages: Overview, Scores, Rating, Know yourself, Costume, Nickname & title, Favourites, Game settings and Settings. Beside the app's name at its top is the Scan a QR code button. At its foot are the time the page was last updated and the Read again arrow.",
          ],
          phone:
            "Swipe right from the screen's left side to open the menu, and swipe left to close it. With the menu open, swipe right again for the Pipelines page.",
          computer:
            "The menu is a side panel that stays open beside the page. In a narrow window it folds away: press the Menu button at the top left to open it.",
          alt: "The menu open on a phone: the nine pages, with the scan button beside the app's name",
        },
        back: {
          title: "Going back",
          words: [
            "A window over the page, such as a song's details or a picker, closes with Back or with its own close button.",
          ],
          phone:
            "On Android, the system's Back closes what is open, one thing at a time, then goes to the Overview, and from there leaves the app. On an iPhone or iPad, the app draws its own Back arrow at the top left.",
          computer: "Each window has a close button at its top.",
        },
        readAgain: {
          title: "Reading a page again",
          words: [
            "Read again first asks Hiroba to refresh your play data from the game, as the refresh button on Hiroba's own pages does, and then reads the page you are on. The foot of the menu says when the page was last updated.",
            "The app never repeats a request by itself. If a read fails, the page says why, and you read again when you are ready.",
          ],
          phone: "Pull the page down and let go. Settings is the one page that takes no pull.",
          computer:
            "Press the Read again arrow at the foot of the menu, or press F5 or Ctrl+R (⌘R on a Mac).",
        },
        hold: {
          title: "The six-second hold",
          words: [
            "Keep the pull held past its point, or keep the Read again arrow pressed, for six seconds, and the page reads more than usual. What it reads depends on the page.",
            "Overview: this page's pictures from Hiroba. With the song search open, it reads taiko.wiki's song list instead.",
            "Scores: every score, all over again. This takes several minutes.",
            "Costume: the items' pictures. Nickname & title: your name plate.",
            "Before pictures or every score are read again, the app asks you to confirm. Pictures that cannot be read stay as they were. On Rating, Know yourself, Favourites, Game settings and Settings the hold does nothing more.",
          ],
        },
        offline: {
          title: "With no signal",
          words: [
            "Arcades often have poor networks, so the app keeps what it has read on the device. With no signal it still opens on your profile as last read, under a line that says Hiroba could not be read and when the profile was read.",
            "Scores, Rating and Know yourself work from the scores kept on the device. The song list, your sets, Hiroba's pictures and the chart pictures you have opened before are kept too.",
            "Costume, Favourites and Game settings show what was last read, but cannot be changed until they have been read again. Syncing to Hiroba, the costume preview and anything not read before need a connection.",
          ],
          alt: "The Overview with no signal: the profile as last read, under a line saying when",
        },
        tips: {
          title: "The tips",
          words: [
            "The first time a page opens, bubbles point at what nothing on the screen shows, such as a swipe or a long press. Press Next to go on and Got it at the last one, or Skip the tips to pass them all.",
            "Each tip is shown once on a device. After an update, only the tips for what the update brought are shown. Signing out does not bring them back.",
          ],
          alt: "A tip bubble over the Overview, with Next and Skip the tips",
        },
      },
    },
    sync: {
      lead: "What the app changes on Donder Hiroba, what stays on your device, and what happens when you press Sync to Hiroba.",
      sections: {
        what: {
          title: "What goes to Hiroba",
          words: [
            "Six things change your real profile on Hiroba: your costume, your title, your nickname, your favourite song, your favourites folder and your game settings. Each is sent only when you press Sync to Hiroba, or Accept on a gift.",
            "Everything else stays on the device: the app's own settings, your sets, your recent searches, the histories of costumes, folders and ratings, and every picture the app makes. Reading never changes anything on Hiroba.",
            "The app signs in as you and changes your real profile, so look at the page before you sync.",
          ],
        },
        bar: {
          title: "The sync bar",
          words: [
            "Costume, Nickname & title, Favourites and Game settings have a bar at the foot of the page with Reset and Sync to Hiroba. Both stay grey until you change something. Your changes wait on the page until you press Sync to Hiroba.",
          ],
        },
        happens: {
          title: "What a sync does",
          words: [
            "While a sync runs, the bar says Syncing… then reading it back, and nothing on the page can be pressed. Only one sync runs at a time.",
          ],
          steps: [
            "The app reads the page from Hiroba again, to see what Hiroba holds now.",
            "It sends your change exactly once. It never sends it a second time by itself.",
            "It reads the result back from Hiroba. What Hiroba holds then decides how the sync ended.",
            "The page shows what Hiroba now holds. A sync that went through says nothing more.",
          ],
        },
        reset: {
          title: "Reset and leaving the page",
          words: [
            "Reset drops the changes you made on the page and shows what Hiroba holds again. It sends nothing.",
            "Opening another page drops unsynced changes too, without asking. What was read from Hiroba is kept.",
          ],
        },
        fails: {
          title: "When a sync fails",
          words: [
            "When a sync does not simply go through, a note at the foot of the window says how it ended.",
            "Sync to Hiroba failed: Hiroba did not take the change. Where Hiroba gave its own reason, the note quotes it in Japanese. Look at the page, then try again.",
            "Hiroba's result differs from what was expected: the change was sent, but Hiroba holds something else than you asked for. The page now shows what Hiroba holds.",
            "This app refused the change before sending it: the change could not be sent as it was, such as a nickname that starts with a space. Nothing went to Hiroba.",
          ],
        },
        unknown: {
          title: "When the result is unknown",
          words: [
            "If Hiroba ends your session during a sync, the app goes back to the sign-in card. It says either that the session ended before anything was saved, or that it cannot tell whether the change was saved.",
            "In the second case, sign in again and look at the page before you sync a second time.",
          ],
        },
        maintenance: {
          title: "During Hiroba's maintenance",
          words: [
            "Hiroba is closed for maintenance every day from 05:00 to 07:00 Japan time. The app sends no change in those hours.",
          ],
        },
      },
    },
    overview: {
      lead: "Your profile at a glance: My Don, your name plate, the score panel, your score ranks and crowns, and your Don Medals.",
      alt: "The Overview: My Don, the name plate, the score panel and the totals",
      sections: {
        myDon: {
          title: "My Don and the name plate",
          words: [
            "My Don stands at the top as Hiroba draws it, with your name plate: your title, your nickname and your dan-i. Both are Hiroba's own pictures, fetched once and kept on the device.",
            "They are also the way to the two pages that change them.",
          ],
          phone: "Long-press My Don to open Costume, and your name plate to open Nickname & title.",
          computer: "Click My Don to open Costume, and your name plate to open Nickname & title.",
        },
        scorePanel: {
          title: "The score panel",
          words: [
            "Under the name plate is Hiroba's score panel: how many charts you hold at each score rank and each crown.",
            "Which difficulty the panel counts is one of Hiroba's settings. Change it on Game settings, under Score panel difficulty.",
          ],
        },
        todaysChange: {
          title: "Today's change",
          words: [
            "The small numbers at the top right of each count on the score panel are today's change: what each score rank and crown gained or lost since the day began. They appear once a read today finds a change.",
            "A day starts at 8 in the morning unless you choose another hour, so a night at the arcade that runs past midnight counts as one day. Settings sets the hour under A day starts at, or hides the numbers under Today's change.",
            "When the read it counts from is older than the day before, the panel says since when.",
          ],
        },
        shares: {
          title: "Score ranks and crowns as shares",
          words: [
            "Below the panel, two bars show your score ranks and your crowns as shares of the whole. Under each bar, every score rank and crown is listed with its count and its percentage.",
          ],
          phone: "Long-press an item of the list to see its name.",
          computer: "Hover over a part of a bar to see its name and count.",
          alt: "The bars of score ranks and crowns, each item with its count and percentage",
        },
        medals: {
          title: "Don Medals",
          words: [
            "Last comes your Don Medal plate, with the number of medals collected, or COMPLETE. Its name is shown as Hiroba writes it. When Hiroba is showing no plate, the page says so.",
            "Don Medals are not kept on the device: while the page shows your profile as last read, the plate is left out.",
          ],
        },
        share: {
          title: "Sharing your profile as a picture",
          words: [
            "The share button at the right of the search bar makes a picture of your profile: My Don, your name plate, the score panel with today's change, and your score ranks and crowns with their counts.",
            "Once your scores have been read on two different days, the picture also charts your crowns and score ranks over time, for the last 30 days.",
          ],
          phone:
            "The button opens the system's share sheet. On Android 11 or later it offers Share picture and Save picture; a saved picture goes to the A Better Taiko Hiroba folder in Documents.",
          computer: "The button offers Copy picture and Save picture.",
        },
        search: {
          title: "Looking a song up",
          words: [
            "The search bar at the top of the Overview looks up any song in the game. The Song search guide says how.",
          ],
        },
      },
    },
    scores: {
      lead: "Every chart you have played, with its crown, score rank, score and hits.",
      alt: "The Scores page: one chart per row, with its crown, score rank and stars on the right",
      sections: {
        read: {
          title: "Reading your scores",
          words: [
            "Scores are kept on the device and read from Hiroba only when you ask. With none kept, the page says how to read them.",
            "The first read fetches every score, so it takes a few minutes, and the app shows how far it has come. If it stops partway, the page says where, and the next read carries on from there.",
            "After that, a read looks at your recent plays and reads only the charts played since. If none was played, the page says that no score changed.",
            "To read everything again, hold for six seconds. The app asks you to confirm first.",
          ],
          phone: "Pull the page down.",
          computer: "Press F5, or the Read again arrow at the foot of the menu.",
        },
        rows: {
          title: "What a row shows",
          words: [
            "Each row is one chart. It shows the song's name, your high score and max combo, and your Good, OK, Bad and Drumroll counts. On the right are the difficulty with its stars, your crown, your score rank and the play options you used.",
            "Songs are named in the app's language where taiko.wiki has that name.",
          ],
        },
        search: {
          title: "Searching",
          words: [
            "Type part of a song's name in the search bar at the top. It takes Japanese, English, Chinese or romaji.",
          ],
        },
        filters: {
          title: "Filtering",
          words: [
            "Three chips narrow the list: Difficulty, Stars and Genre. Each takes several choices at once, and with none chosen it leaves the list open.",
            "The page opens on the difficulty chosen in Settings under Difficulty shown first; Extreme comes with Extreme (Ura). Leaving the page puts the search, the filters and the sort back to how it opens.",
          ],
          phone: "The row of chips slides sideways for the rest.",
          alt: "The Difficulty filter open on a phone",
        },
        sort: {
          title: "Sorting",
          words: [
            "The Sort chip orders the list by Name, Score, Score rank, Genre, Crown, Plays, Full Combos, Clears or Recently played.",
            "The page opens on Recently played unless you choose another order in Settings, under Default sort.",
          ],
          alt: "The Sort chip open, with the nine orders",
        },
        details: {
          title: "A chart's details",
          words: [
            "Press a row to open the chart's details. They start with the Japan ranking, with your place or Not ranked, and your crown, score rank and play options.",
            "Then come Score and Max combo; Good, OK, Bad and Drumroll; and Plays, Clears, Full Combos and Donderful Combos. Where Hiroba lists sections for the chart, By section gives each section's crown, hits and score. The last line says when the details were read.",
            "The buttons at the top switch to another difficulty of the same song. The other tab, Song details, shows the song itself.",
          ],
          phone:
            "Swipe sideways to turn between Scores and Song details. Pull down to read this song's scores again.",
          computer:
            "Use the tabs at the foot of the window. The arrow at its top reads this song's scores again.",
          alt: "A chart's details on a phone, with the scores showing",
        },
        overTime: {
          title: "High score over time",
          words: [
            "Whenever a read finds that a chart's score has changed, the app keeps the change. Once it has readings from two different days, the chart's details draw High score over time as a line. Choose a point to see that reading's score and hits.",
            "Until then, the details ask you to read your scores again on another day. The dates are the days the app read your scores, not the days you played.",
          ],
        },
        removed: {
          title: "Removed songs",
          words: [
            "When a song is removed from the game, Hiroba no longer lists it. Its row stays, marked Removed, with the scores read before. Pressing it opens no details; a note at the foot of the window says why.",
          ],
        },
        addToSet: {
          title: "Adding a song to a set",
          words: ["A set that already has the song, or already holds 30 songs, cannot be chosen."],
          steps: [
            "Open the row's menu and choose Add to a set.",
            "Choose one of your sets, or New set and give it a name.",
          ],
          phone: "Long-press a row to open its menu.",
          computer: "Right-click a row to open its menu.",
        },
      },
    },
    rating: {
      lead: "Your rating and six skills, worked out on your device from your scores with OurTaiko's formulas.",
      alt: "The Rating page: the total, a radar chart of six skills and the charts that count",
      sections: {
        needs: {
          title: "What it needs",
          words: [
            "Rating works from the scores kept on the device, so read your scores first. It also reads OurTaiko's rating data when it opens. Reading the page again reads both.",
          ],
        },
        versions: {
          title: "V1 and V2",
          words: [
            "Switch between V1 and V2 at the top of the page. OurTaiko V1 rates Extreme and Extreme (Ura) charts; OurTaiko V2 rates Hard charts as well.",
            "Settings chooses the version the page opens on, under Default rating. The switch shows the other one until you leave the page.",
          ],
          alt: "The Rating page switched to V2",
        },
        skills: {
          title: "The total and the skills",
          words: [
            "The large number is your rating. Beside it, a radar chart shows six skills. V1 has Power, Stamina, Speed, Accuracy, Rhythm and Complexity; V2 has Burst in place of Power.",
          ],
        },
        counted: {
          title: "The 20 that count and the next 20",
          words: [
            "A chart is rated once your accuracy on it reaches 75%. Your rating and skills are taken from your 20 best-rated charts, listed under The 20 that count. The next 20 lists the charts that come after them.",
            "Each row starts with the chart's rating, its constant (Const.) and your accuracy. Press a row to open the chart's details. With no chart rated yet, the page says so.",
          ],
          alt: "The 20 that count: each row starts with its rating, constant and accuracy",
        },
        formula: {
          title: "How a chart is rated",
          words: [
            "A chart's rating comes from two things: its constant, which says how hard the chart is, and your accuracy on it. Accuracy counts each Good in full and each OK as half, over the chart's notes.",
            "The constants come from OurTaiko's data. The figures themselves are worked out on your device.",
          ],
        },
        records: {
          title: "Past records",
          words: [
            "Each time a read of your scores moves your rating, a record is kept, up to 100 for each version. From two records on, Rating over time draws them as a line, with a slider under it.",
            "Drag the slider to an earlier record. The page then shows your rating and skills as they stood, how far the total moved since the record before, and a mark on each chart that moved: New for one that came in, Out for one that dropped out, and the difference for one that rose or fell.",
            "Days before your first kept record are worked out from your score changes. Where a chart's earlier hits were not kept, that part of the line is dashed.",
          ],
        },
        share: {
          title: "Sharing your rating",
          words: [
            "The share button at the top right makes a picture of your rating: your name plate and My Don, the total and the radar chart, and the 20 that count and the next 20 with their scores and hits. It also shows what changed since the record before.",
            "The picture is always of your latest rating, wherever the slider stands. The button appears once a chart is rated.",
          ],
          phone:
            "The button opens the system's share sheet. On Android 11 or later it offers Share picture and Save picture.",
          computer: "The button offers Copy picture and Save picture.",
        },
      },
    },
    knowYourself: {
      lead: "What your scores say about you, and what to play next.",
      alt: "Know yourself: the cards, each with its finding",
      sections: {
        how: {
          title: "How the page works",
          words: [
            "Know yourself works from the scores kept on the device and taiko.wiki's song list, so read your scores first. Choose a difficulty with the chip at the top; the page opens on the one chosen in Settings, and Extreme comes with Extreme (Ura).",
            "Each card states its finding in one line. Press a card to open it.",
          ],
        },
        ladder: {
          title: "Clear ladder",
          words: [
            "For each star level, a bar shows how many charts you hold at each crown, how many you played but did not clear, and how many you never played.",
            "The card names your wall: the lowest star level where you have tried five charts or more and cleared fewer than half of them.",
            "Press a star level to list its charts that are not cleared yet, the nearest to your level first. Two chips narrow the list to Never played or Played, not cleared.",
          ],
          alt: "The Clear ladder card open, with a bar for each star level",
        },
        ranks: {
          title: "Score ranks",
          words: [
            "For each star level, a bar shows how the charts you played are spread over the score ranks. The card says which score rank half of the charts you played reach.",
          ],
        },
        bands: {
          title: "Hits/s and BPM",
          words: [
            "Two cards group the charts into ranges, one by hits per second and one by BPM, and show the crowns in each range. Songs whose tempo changes have a range of their own, Tempo changes.",
            "A trophy marks the range where the top 10% of your high scores at this difficulty are most common, and the card names it as your best range. A range needs ten played charts to be marked.",
            "Press a range to list its charts that are not cleared yet.",
          ],
          alt: "The Hits/s card open, with a trophy on the best range",
        },
        near: {
          title: "Near a Full Combo, near a Donderful Combo",
          words: [
            "Near a Full Combo lists the cleared charts whose best play has only a few Bad hits. Near a Donderful Combo lists the Full Combos whose best play has only a few OK hits.",
            "The charts with the fewest hits left come first, each with its number.",
          ],
        },
        suggest: {
          title: "What to play next",
          words: [
            "A little harder: charts you have not cleared yet, just above your level, the nearest first. Each shows its constant and whether you have played it.",
            "Scores in comfort: charts you have cleared, within your level, that would count towards your rating at your usual accuracy. Each shows your accuracy now and the accuracy it needs. This card needs 20 rated charts first.",
            "For the joy of it: charts near the tempo and note density you play most, each with its BPM and hits per second. Untick Show charts never played to keep to the charts you know.",
            "The first two go by your rating, in the version chosen in Settings under Default rating, so they show only at the difficulties that version rates.",
          ],
          alt: "Suggested charts on a phone, with boxes to tick",
        },
        overTime: {
          title: "Plays, crowns and score ranks over time",
          words: [
            "The last three cards follow what your reads of scores found: Plays over time, Crowns over time and Score ranks over time.",
            "Each draws its chart once your scores have been read on two different days. Until then, it asks you to read your scores again on another day.",
          ],
        },
        addToSet: {
          title: "Adding songs to a set",
          words: [
            "Every list of charts on this page can fill a set, ready for your next visit to the arcade. Press a chart in a list to open its details instead.",
            "A set holds 30 songs. One with less room takes only as many as fit, and the list of sets says how many.",
          ],
          steps: [
            "Open a card, and a row of it where it has rows, to see its charts.",
            "Tick the charts you want and press Add ticked songs to a set. Or press Add the nearest, which takes the first charts of the list, up to 30.",
            "Choose one of your sets, or New set and give it a name.",
          ],
        },
      },
    },
    costume: {
      lead: "Dress My Don and choose its colours, and see the result before anything is saved.",
      alt: "The Costume page: My Don's preview, the colours and the items",
      sections: {
        page: {
          title: "The page",
          words: [
            "The page has a preview of My Don, a tile for each of the eight parts, and the choices for the part you picked. Each tile shows what the part holds now.",
          ],
          phone: "The preview and the tiles stand above the choices.",
          computer: "The preview and the tiles are on the left, the choices on the right.",
        },
        colours: {
          title: "Colours",
          words: [
            "Three parts are colours: Face, Torso and Limbs. Press a part's tile, then pick a colour from its palette.",
          ],
        },
        items: {
          title: "Items and their kinds",
          words: [
            "Five parts are items: Head, Body, Makeup, Mini Character and Mascot. Press a part's tile to see the items you own, then pick one. Remove, the first cell, takes the part off.",
            "Putting on a Mascot takes off Head, Body, Makeup and Mini Character. The page warns you when a pick will do that.",
            "The items' pictures are fetched from Hiroba once and kept. Where some did not load, their numbers are shown instead; the six-second hold reads them again.",
          ],
          alt: "The Head items on a phone, with Remove as the first cell",
        },
        preview: {
          title: "The preview",
          words: [
            "Every pick updates the preview, a moment after you make it. Hiroba draws the preview, so it needs a connection. If it cannot be shown, the page says so, and your picks still stand.",
            "Nothing is saved until you press Sync to Hiroba. Reset goes back to what you are wearing.",
          ],
        },
        history: {
          title: "History",
          words: [
            "History, at the left of the bar, keeps the costumes you wore before, the newest first and 30 at most. The one you wear is marked Worn now.",
          ],
          steps: [
            "Press History.",
            "Pick a costume. Its parts become your picks, and the preview shows it.",
            "Press Sync to Hiroba to wear it again.",
          ],
        },
      },
    },
    nameTitle: {
      lead: "Change the title on your name plate, and your nickname.",
      alt: "Nickname & title: the name plate, the title's list and the nickname",
      sections: {
        title: {
          title: "The title",
          words: [
            "Two notes can stand under the field. When several of your titles have the same name, the app cannot tell which one you wear. When your current title is not in the list, it may be built from parts, which the app cannot read or change back to.",
          ],
          steps: [
            "Press the Title field. The list of the titles you own is read from Hiroba and opens.",
            "Type to narrow the list.",
            "Choose a title. The one you wear is marked Current.",
            "Press Sync to Hiroba. Reset, or the clear button in the field, drops your choice.",
          ],
          alt: "The list of titles open under the name plate",
        },
        nickname: {
          title: "The nickname",
          words: [
            "Type a new nickname in the Nickname field, 10 characters at most; a counter shows how many you have used. Then press Sync to Hiroba, or Enter.",
            "Hiroba asks you not to enter your real name or other personal information.",
            "The app does not send a nickname that is empty, that starts or ends with a space, or that is the one you already have. When Hiroba is not taking nickname changes, the page says so and the field cannot be edited.",
          ],
        },
        both: {
          title: "Changing both at once",
          words: [
            "Sync to Hiroba sends the title first, then the nickname. If Hiroba does not take the title, the nickname is held back, for you to send again.",
            "The name plate at the top is Hiroba's picture. The six-second hold reads it from Hiroba again.",
          ],
        },
      },
    },
    favorites: {
      lead: "Your favourite song, your favourites folder on Hiroba, and as many sets as you like on your device.",
      alt: "The Favourites page: the favourite song and the songs in the folder",
      sections: {
        song: {
          title: "The favourite song",
          words: ["The Favourite song card shows the song set on Hiroba, or Not set."],
          steps: [
            "Press Change on the card.",
            "Find the song in the picker and press it. A song with an Extreme (Ura) chart is listed a second time for that chart.",
            "Press Sync to Hiroba. Reset drops the pick.",
          ],
        },
        folder: {
          title: "The favourites folder",
          words: [
            "Songs in the folder lists your favourites folder on Hiroba, in its order. The folder holds 30 songs at most. Press a song to open its details.",
            "The folder is not edited song by song. You change it by swapping the whole folder for a set, for an earlier folder from History, or for a gift.",
            "Save to a set keeps the folder's songs as a new set, or puts them into a set you choose, in place of that set's songs. When one of your sets matches the folder, the card says In use, with its name.",
          ],
          alt: "The Songs in the folder card, with Save to a set",
        },
        picker: {
          title: "Picking songs",
          words: [
            "The picker lists songs with the newest first. Search by part of a name in Japanese, English, Chinese or romaji, and narrow the list with Genre, Difficulty and Stars.",
            "For your favourite song and for your sets, the picker lists only the songs that Hiroba's own picker offers you. For a gift it lists every song.",
            "When you add songs to a set, press songs to tick them. At 30 the picker says a set holds no more: remove one to add another.",
          ],
        },
        sets: {
          title: "Sets",
          words: [
            "A set is a list of up to 30 songs kept on your device, under a name of your own. Keep as many as you like: one for practice, one for a friend's visit.",
            "The list of sets starts with Current favourites, which goes back to the folder. Then come your sets, with a tick on the one that is the same as the folder on Hiroba, and New set.",
          ],
          phone: "Swipe left from the screen's right edge to open your sets.",
          computer: "Press the Sets button at the top right of the page.",
          alt: "The sets on a phone",
        },
        edit: {
          title: "Editing and reordering a set",
          words: [
            "A set's edits stay on the device. Deleting a set removes it from the device only; the folder on Hiroba stays as it is.",
          ],
          steps: [
            "Open the set and press Edit.",
            "Press Add songs to tick songs in the picker, and remove a song with the button on its row.",
            "Move the songs into the order you want.",
            "Press Save. Reset drops the edits made since.",
          ],
          phone:
            "Long-press a song and drag it to move it. In your sets, long-press one to rename or delete it.",
          computer:
            "Drag a song by its handle to move it. In your sets, right-click one to rename or delete it.",
        },
        swap: {
          title: "Swapping the folder for a set",
          words: [
            "Sync to Hiroba stays grey while the set is empty, is being edited, or already matches the folder.",
          ],
          steps: [
            "Open your sets and choose a set.",
            "Press Sync to Hiroba. The set's songs replace the whole folder in one go.",
            "The folder it replaced stays in History.",
          ],
        },
        history: {
          title: "History",
          words: [
            "History, at the left of the bar, keeps the folders of your earlier syncs, 30 at most. Each is named by its date, or by the set or gift it came from, and lists its songs. Current marks the one that matches the folder now.",
          ],
          steps: [
            "Press History and open an entry.",
            "Press Put back to show it on the page, then Sync to Hiroba to make it the folder again.",
            "Or press Save as a set to keep it among your sets.",
          ],
        },
        gifts: {
          title: "Giving songs away",
          words: [
            "The gift button at the top of the page makes a gift of up to four songs for another player. The Gifts and QR codes guide says how.",
          ],
        },
      },
    },
    gameSettings: {
      lead: "The settings the game uses when you play, the same ones as on Hiroba's own settings page.",
      alt: "Game settings: the profile, the score panel and the default play options",
      sections: {
        how: {
          title: "How the page works",
          words: [
            "The page holds every setting of Hiroba's own settings page, in five groups. Your changes wait on the page until you press Sync to Hiroba, which sends them all at once. Reset drops them.",
            "Where the app has no words of its own for a value, such as the name of a drum sound, it shows Hiroba's.",
          ],
        },
        profile: {
          title: "Profile",
          words: [
            "Region is your region, or Not set. Profile shown to chooses who can see your profile: Everyone or Friends only.",
          ],
        },
        display: {
          title: "Score panel and Dan-i",
          words: [
            "Score panel shows or hides the panel. Score panel difficulty chooses the difficulty whose crowns and score ranks it counts, from Easy to Extreme + Extreme (Ura). Dan-i shows or hides your dan-i.",
          ],
        },
        playOptions: {
          title: "Default play options",
          words: [
            "The options a game starts with: Speed, Vanish, Inverse, Random (Off, Whimsical or Chaotic), Song skip, Note position, Voice and Drum sound.",
          ],
        },
        songSelect: {
          title: "Song select",
          words: [
            "Double Play charts shows or hides those charts. Hiroba takes no change to this while you are in a competition or challenge with Double Play charts; the row is then shut and says so.",
          ],
        },
        byDifficulty: {
          title: "Choose by difficulty",
          words: [
            "These three settings fill the game's Choose by difficulty folder: Difficulty, Star level and Order. Each can be Not set, or Each time in the game.",
            "Order can also be Usual order, Not cleared first, No Full Combo first or No Donderful Combo first. A star level that the chosen difficulty cannot take is shut.",
          ],
        },
      },
    },
    settings: {
      lead: "Settings for the app itself. They are kept on this device and never sent to Hiroba.",
      alt: "Settings: the language, the appearance and the account",
      sections: {
        language: {
          title: "Language",
          words: [
            "The app comes in English, 日本語, 简体中文 and 繁體中文. System default follows your system's language.",
            "What Hiroba writes as data, such as a nickname, a title or a Don Medal plate's name, is never translated.",
          ],
        },
        appearance: {
          title: "Appearance",
          words: [
            "Theme is Default or Hiroba's colours. Light or dark is System default, Light or Dark.",
          ],
        },
        account: {
          title: "The account and signing out",
          words: [
            "Account says who is signed in and holds the Sign out button. You stay signed in on this device until you sign out.",
            "Signing out takes you back to the sign-in card. Hiroba's pictures, your recent plays and your scores stay on the device after that.",
          ],
        },
        updates: {
          title: "Updates",
          words: [
            "Updates shows the version you have. The app looks for a newer one as it starts, once a day at most, and tells you in a window with what is new, Download and Later. Download opens that version's page in your browser; the app does not update itself.",
            "Check for updates looks at once. Open the releases page shows every version.",
          ],
        },
        defaults: {
          title: "Default choices",
          words: [
            "Song levels, Difficulty shown first: the difficulty whose star level shows in front on each song, with the Ura chart beside Extreme. The other levels stack behind it and spread out on a click. Scores, Know yourself and a song's details open on this difficulty too.",
            "Overview: Today's change shows or hides the numbers on the score panel, and A day starts at sets the hour they count from, in this device's time zone.",
            "Scores, Default sort: the order Scores opens in.",
            "Rating, Default rating: OurTaiko V1 or OurTaiko V2. Rating opens on it, and Know yourself suggests charts by it.",
          ],
          alt: "Song levels, Overview, Scores and Rating in Settings",
        },
        chartSource: {
          title: "Chart pictures' source",
          words: [
            "Song data starts with Chart pictures: where a song's details take their chart pictures from.",
            "ABTH CDN: charts drawn ahead of time and compressed, so they come even on a slow network. The app starts on this one.",
            "TJA Renderer: each chart is drawn on your device from its chart file.",
            "taiko.wiki: the pictures that taiko.wiki's editors link.",
            "Where ABTH CDN or TJA Renderer has no drawing of a chart, taiko.wiki's pictures are shown, and the details say so.",
          ],
          alt: "Song data in Settings: the Chart pictures choice and the list of sources",
        },
        sources: {
          title: "Where song data comes from",
          words: [
            "Under the choice, Song data lists every source and what it gives. taiko.wiki gives artists, genres, star levels, BPM and song names in other languages. The Chinese Taiko no Tatsujin Wiki gives the official Chinese song names.",
            "OurTaiko and the Taiko no Tatsujin Fumen Database give the ratings' formulas and constants. ESE by TJADB gives each song's chart file, from which TJA Renderer and ABTH CDN draw the charts. Of a chart file, only the note counts and the pictures are kept.",
            "The app reads what these sites publish and sends them nothing of yours. The last section, GitHub, opens the project's page with its source code, issues and releases.",
          ],
        },
      },
    },
    songSearch: {
      lead: "Look up any song in the game by part of its name, from the search bar on the Overview.",
      sections: {
        open: {
          title: "Opening it",
          words: [
            "The search bar stands at the top of the Overview. Press it, or just start typing, and the search takes the page's place.",
            "The song list comes from taiko.wiki. It is read the first time you open the search and then kept on the device.",
            "Close the search with the arrow in the bar, with Escape, or with Back.",
          ],
          alt: "The song search on a phone",
        },
        finds: {
          title: "What it searches",
          words: [
            "The search matches any part of a song's name, in Japanese, English, Chinese or romaji.",
            "Each song found shows its name, with the name that matched where that is another one, its artists, its star levels and its BPM. Press a song to open its details.",
          ],
        },
        recent: {
          title: "Recent searches",
          words: [
            "Before you type, the search lists your last ten searches. Press one to search for it again, or the cross beside it to remove it.",
            "A search is remembered when you open a song from it or press Enter. Searches are kept on this device only.",
          ],
        },
        newSong: {
          title: "A new song that is missing",
          words: [
            "The song list kept on the device is read again when it is a day old and you read a page of songs again. For a song added to the game just now, read the whole list at once. When nothing is found, the search reminds you how.",
            "A note at the foot of the window says when the list has been read again.",
          ],
          phone: "With the search open, pull down and hold for six seconds.",
          computer: "With the search open, hold the Read again arrow for six seconds.",
          alt: "A search that found nothing, saying how to read the song list again",
        },
      },
    },
    songDetails: {
      lead: "Everything about one song: its charts, tempo, note density and chart pictures, and your scores on it.",
      sections: {
        open: {
          title: "Opening a song",
          words: [
            "A song's details open from the song search, from a row on Scores or Rating, from a chart on Know yourself, and from a song on Favourites. They have two tabs: Song details and Scores.",
          ],
          phone: "Swipe sideways to turn between the two tabs.",
          computer: "Use the tabs at the foot of the window.",
        },
        difficulties: {
          title: "Difficulties",
          words: [
            "A row of buttons at the top has one for each chart of the song, with the difficulty's icon and its stars. Press one to choose the chart; both tabs follow it.",
            "The details open on the chart you came from, or else on the difficulty chosen in Settings.",
          ],
          alt: "A song's details on a phone: the difficulty buttons, the BPM and the max combo",
        },
        facts: {
          title: "Genres, BPM and combo",
          words: [
            "Under the song's other names and its artists come its genres and its BPM. For the chosen chart, the page gives Max combo and the average hits per second, and says Branched chart where the chart has branches.",
          ],
        },
        density: {
          title: "Note density",
          words: [
            "Note density draws the notes in each second over the song as a line, and names its peak in hits per second.",
            "The line is read from the song's chart file, and drawn only when its note count is the game's max combo. Otherwise the page says there is no note density for the chart.",
          ],
        },
        branched: {
          title: "Branched charts",
          words: [
            "A branched chart changes its path as you play. Its note density has a line for each branch, with buttons for Normal, Professional and Master.",
            "A picture drawn from the chart file shows every branch at once.",
          ],
        },
        pictures: {
          title: "Chart pictures",
          words: [
            "Under the note density comes the chart itself as a picture, from the source chosen in Settings. Press it to open it full screen.",
            "Zoom with two fingers, the mouse wheel or a double click, up to six times, and drag to move around. A second double click fits the picture to the screen again.",
            "When the chart file's notes differ from the game's count, a line under the picture says: This chart differs from the game's.",
          ],
          phone:
            "Long-press the open picture to share it. On Android 11 or later it can also be saved.",
          computer:
            "Right-click the open picture to save it. A picture in PNG format can be copied too.",
          alt: "A chart picture open full screen on a phone",
        },
        readAgain: {
          title: "Reading a song again",
          words: [
            "On Song details, Read the chart again reads the song's chart again; held for six seconds, it reads the whole song again, its pictures too. On Scores, Read this song's scores again reads only this song's scores from Hiroba.",
          ],
          phone:
            "Pull down on either tab. On Song details, keep the pull held for six seconds for the whole song.",
          computer: "Use the arrow at the top of the window.",
        },
        scores: {
          title: "The Scores tab",
          words: [
            "Scores shows your scores on the chosen chart, as a chart's details on the Scores page do: the Japan ranking, score and hits, play counts, High score over time and sections. For a chart you have not played, it says so.",
            "A song that taiko.wiki's song list does not have yet still shows your scores. Its Song details tab says that the list does not have the song.",
          ],
        },
      },
    },
    gifts: {
      lead: "Give another player up to four songs as a picture with a QR code, and accept the gifts you are given.",
      sections: {
        what: {
          title: "What a gift is",
          words: [
            "A gift is a picture with a QR code that holds up to four songs, a title, your nickname and the time it was made. Whoever scans it in the app can put those songs into their favourites folder on Hiroba.",
          ],
        },
        make: {
          title: "Making a gift",
          steps: [
            "On Favourites, press the gift button at the top of the page. The page becomes New gift.",
            "Give the gift a title if you like, 20 characters at most. It shows on the picture, and to whoever accepts the gift.",
            "Press Add songs and tick up to four. Any song can be given.",
            "Reorder or remove the songs as in a set. Preview, underneath, shows the picture as it will be shared.",
          ],
          phone: "Back leaves the gift without sharing it.",
          computer: "Opening another page leaves the gift without sharing it.",
          alt: "A new gift on a phone: its title, its songs and the preview",
        },
        mystery: {
          title: "A mystery gift",
          words: [
            "Beside Add songs, choose Show the songs or A mystery gift. A mystery gift's picture says only how many songs it holds. They show once the gift is accepted.",
          ],
        },
        share: {
          title: "Sharing it",
          words: [
            "Once the gift has a song, press the share button at the top of the page. The picture shows your name plate and My Don, the title, the songs or the mystery, when it was given, and the QR code.",
          ],
          phone:
            "The button opens the system's share sheet. On Android 11 or later it offers Share picture and Save picture.",
          computer: "The button offers Copy picture and Save picture.",
        },
        scan: {
          title: "Scanning",
          words: [
            "Press Scan a QR code, the button beside the app's name in the menu. It is there once you are signed in.",
            "If the picture holds no QR code, or a code the app does not know, the app says so.",
          ],
          phone:
            "A window shows the camera's view: point it at the code, and tap to focus. Or press Choose a picture. If the camera cannot be used, the window says so.",
          computer: "Your system's file chooser opens: choose the picture of the gift.",
          alt: "The scan window over a gift's QR code, with the button that takes a picture instead",
        },
        accept: {
          title: "Accepting, and what happens to the folder",
          words: [
            "After a scan, a window names the gift, who gave it and when, and lists its songs unless it is a mystery gift. Cancel closes it and changes nothing.",
            "Accept syncs the gift's songs to your favourites folder on Hiroba. They replace the whole folder. The folder you had stays in History on Favourites, where you can put it back.",
            "If Hiroba does not let you pick one of the gift's songs yet, the gift is not accepted, and your folder stays as it was.",
          ],
          steps: [
            "Look at the gift.",
            "Press Accept, and wait while the app syncs and reads the folder back.",
            "A note says: Gift accepted. Its songs are in your favourites folder on Hiroba.",
          ],
          alt: "A gift that arrived: who gave it, its songs, and the Cancel and Accept buttons",
        },
      },
    },
    pipelines: {
      lead: "See what the app is asking each site right now, and how each request went.",
      alt: "The Pipelines page: a section for each pipeline, with what runs, what waits and what ended",
      sections: {
        what: {
          title: "What it is for",
          words: [
            "Every request the app sends goes through a pipeline: a queue that lets only a few go at a time. The app sends Hiroba at most five reads at once and one sync at a time, and never repeats a request by itself.",
            "The Pipelines page shows those queues. Most players never need it. It only shows what happens; nothing on it changes anything.",
          ],
        },
        open: {
          title: "Opening it",
          words: [
            "The Pipelines page lies one step past the menu. The page you were on stays as it was underneath.",
          ],
          phone:
            "Swipe right to open the menu, then swipe right again. Swipe left to go back to the menu.",
          computer:
            "Press the arrow at the foot of the menu, on its left. Press it again, or choose a page, to go back.",
        },
        which: {
          title: "The five pipelines",
          words: [
            "Hiroba interaction: reads and syncs of Hiroba's pages, such as My page, Hiroba refresh, the score lists, and the costume, title, favourites and game settings pages with their syncs.",
            "Hiroba pictures: each picture fetched from Hiroba, such as My Don, the name plate, the score panel, the icons and the costume thumbnails.",
            "Recent plays: the pages of your recent plays, read as a read of your scores begins.",
            "Scores: the details of each chart, one entry a chart.",
            "External sources: everything that is not Hiroba, such as the update check, taiko.wiki's song list, the Chinese song names, the rating data, chart pictures and chart files.",
          ],
        },
        now: {
          title: "Running, waiting and recently ended",
          words: [
            "Each section has two rows. The first has a block for each entry that is running or waiting: solid while it runs, faint while it waits, and coloured by its kind, Read, Read alone or Write. A count beside the row says how many are waiting.",
            "Read alone is a read that runs by itself, as Hiroba refresh does. Write is a sync.",
            "The second row has the twelve entries that ended last, the newest at the left, each marked Succeeded, Failed or Stopped by the sign-out.",
            "More lists the whole kept history under the rows: each entry with its name, how it ended, when it started and how long it took. Less folds the list away.",
          ],
        },
        details: {
          title: "Reading one entry",
          words: [
            "Press a block, a cell or a line of the list, and its details show under the section. Press it again to hide them.",
            "An entry that is running or waiting shows its name, for how long, and the request it is on, such as Request 2 of 3.",
            "An entry that ended shows when it started, how long it took and how many requests it sent. One that failed or was stopped also shows the request it stopped at, or that no request was sent, and a code.",
            "A request is shown as its method and its path. What a page answered is never shown.",
          ],
        },
        helps: {
          title: "When it helps",
          words: [
            "When a read seems stuck, the page shows whether it is running or waiting behind others.",
            "When something failed, it shows which request failed and its code. That is what to quote when you report a problem.",
          ],
        },
      },
    },
    help: {
      lead: "What to do when something goes wrong, where your data is kept, and how to report a problem.",
      sections: {
        signedOut: {
          title: "Signed out unexpectedly",
          words: [
            "You stay signed in until you sign out, or until Hiroba ends the session. When a read or a sync finds the session gone, the app goes back to the sign-in card and says: Your Hiroba session has ended. Please sign in again.",
            "Sign in again. Your scores, recent plays, sets and pictures are still on the device.",
            "If the card says that sign-in stopped before a card was chosen, sign in again and choose your card. If it says that sign-in finished but Hiroba did not start a session, try again.",
          ],
        },
        readFailed: {
          title: "A read that failed or stopped",
          words: [
            "The app never repeats a request by itself, so a failed read waits for you to read again. The message says why it failed.",
            "Hiroba could not be reached: check your connection. Hiroba took too long to answer, or answered with an error: it may be having trouble, so try again later.",
            "Hiroba answered with a page this app did not expect: Hiroba's page may have changed. Report it, with the code shown.",
            "A long read of scores that stops keeps what it has read. The page says where it stopped, and reading again goes on from there.",
            "When your profile cannot be read as the app opens, the app shows it as last read.",
          ],
          alt: "A read that failed on the Overview: the reason, with the profile as last read under it",
        },
        crash: {
          title: "Something went wrong in the app",
          words: [
            "If a page says that something went wrong on it, open another page or restart the app. If the whole window says so, press Reload. Both show a code for a report.",
          ],
        },
        maintenance: {
          title: "Hiroba under maintenance",
          words: [
            "Hiroba is closed for maintenance every day from 05:00 to 07:00 Japan time. In those hours the app does not ask Hiroba to refresh and sends no sync, and a read that fails says that Hiroba is down for its daily maintenance.",
            "What the device keeps still shows meanwhile.",
          ],
        },
        data: {
          title: "Where your data is kept",
          words: [
            "Everything the app reads stays on your device. Your data only ever travels between your device and Donder Hiroba.",
            "The device keeps your sign-in, your profile as last read, your scores and recent plays, the histories of scores, ratings, costumes and folders, your sets, your recent searches, the app's settings, and the pictures from Hiroba and of the charts.",
            "On Android, the app's data is left out of the system's backup and device transfer, so it does not move to a new phone.",
          ],
        },
        kept: {
          title: "Updating, signing out and deleting the app",
          words: [
            "Updating: a newer version installed over the old one keeps what the device holds. On iOS, sign the new IPA with the same Apple ID and install it over the old app; deleting the app first deletes everything it keeps.",
            "Signing out: the session ends and your profile as last read is forgotten. Hiroba's pictures, your recent plays and your scores stay on the device, and so do your sets, the app's settings and the tips you have seen.",
            "Deleting the app from a phone deletes everything it keeps there. Nothing on Hiroba changes.",
          ],
        },
        report: {
          title: "Reporting a problem",
          words: [
            "Problems are reported on the project's GitHub page, under Issues. The GitHub section of Settings opens the page.",
            "A message about a failure often ends with Code for a report and a short code. Copy it into your report: it names the page and the kind of failure, never what the page said. The Pipelines page shows the same kind of code for a request that failed.",
            "Say what you did, what you expected and what happened, and which version you use: Settings shows it under Updates. Never post your password.",
          ],
        },
      },
    },
  } satisfies GuideWords,
};
