export const en = {
  "app.title": "A Better Taiko Hiroba",
  /** Param: {name}, the system's language in its own words (LOCALE_NAMES). */
  "language.system": "System default ({name})",
  "nav.overview": "Overview",
  "nav.scores": "Scores",
  "nav.rating": "Rating",
  "nav.knowYourself": "Know yourself",
  "nav.costume": "Costume",
  "nav.nameTitle": "Nickname & title",
  "nav.favorites": "Favourites",
  "nav.gameSettings": "Game settings",
  "nav.settings": "Settings",
  "nav.menu": "Menu",
  "nav.back": "Back",
  "nav.pipelines": "Pipelines",
  "pipelines.io": "Hiroba pages and syncs",
  "pipelines.external": "External sources",
  "pipelines.now": "Running and waiting",
  "pipelines.ended": "Recently ended",
  "pipelines.waiting": "{count} waiting",
  "pipelines.more": "More",
  "pipelines.less": "Less",
  "pipelines.pictures": "Hiroba pictures",
  "pipelines.history": "Recent plays",
  "pipelines.scores": "Scores",
  "pipelines.read": "Load",
  "pipelines.exclusive": "Load that runs alone",
  "pipelines.write": "Sync",
  "pipelines.succeeded": "Succeeded",
  "pipelines.failed": "Failed",
  "pipelines.stopped": "Stopped when signed out",
  "pipelines.running": "Running for {seconds} s",
  "pipelines.queued": "Waiting for {seconds} s",
  "pipelines.requests": "requests: {count}",
  "pipelines.took": "took {seconds} s",
  "pipelines.startedAt": "started {time}",
  "pipelines.onRequest": "Request {index}: {request}",
  "pipelines.onRequestOf": "Request {index} of {total}: {request}",
  "pipelines.failedAt": "Request {index} failed: {request}",
  "pipelines.stoppedAfter": "Stopped after request {index}: {request}",
  "pipelines.noRequest": "No request was sent",
  "pipelines.code": "Error code: {code}",
  "pipelines.op.readProfile": "Profile",
  "pipelines.op.refreshHiroba": "Play data update",
  /** Param: {page}. A page of the recent plays walk, in the play history pipeline. */
  "pipelines.op.recentPlaysPage": "Recent plays, page {page}",
  /** Param: {genre}, its name. A genre's score list, in Hiroba's IO pipeline. */
  "pipelines.op.scoreList": "Score list: {genre}",
  /** Params: {song}, its number, and {difficulty}. A chart's details, in the scores pipeline. */
  "pipelines.op.scoreDetail": "Score details: song {song}, {difficulty}",
  "pipelines.op.openCostumeEditor": "Costume editor",
  "pipelines.op.openTitleEditor": "Title editor",
  "pipelines.op.previewCostume": "Costume preview",
  "pipelines.op.changeCostume": "Costume sync",
  "pipelines.op.changeTitle": "Title sync",
  "pipelines.op.changeName": "Nickname sync",
  "pipelines.op.openFavorites": "Favourites",
  "pipelines.op.changeFolder": "Folder sync",
  "pipelines.op.changeFavoriteSong": "Favourite song sync",
  "pipelines.op.readSongPicker": "Song picker list",
  "pipelines.op.openGameSettings": "Game settings",
  "pipelines.op.changeGameSettings": "Game settings sync",
  "pipelines.op.readUpdateFeed": "Update check",
  "pipelines.op.readSongCatalogue": "taiko.wiki song list",
  "pipelines.op.readChineseNames": "Chinese song names",
  "pipelines.op.readRatingData": "Rating data",
  "pipelines.op.picture": "Picture",
  "pipelines.op.chartPicture": "Chart picture",
  "pipelines.op.chartDensity": "Chart file for note counts",
  "pipelines.op.chartTja": "Chart file for drawing",
  "pipelines.picture.myDon": "My Don",
  "pipelines.picture.titlePlate": "Name plate",
  "pipelines.picture.medalPlate": "Don Medal plate",
  "pipelines.picture.scorePanel": "Score panel",
  "pipelines.picture.rankIcon": "Score rank icon",
  "pipelines.picture.crownIcon": "Crown icon",
  "pipelines.picture.courseIcon": "Difficulty icon",
  "pipelines.picture.optionIcon": "Play option icon",
  "pipelines.picture.costumeItem": "Costume thumbnail",
  /** Param: {page}. Under a walk's failure: the page whose request failed. */
  "history.failedPage": "Stopped on page {page} of recent plays. Refresh to start that part again.",
  /** 良, 可, 不可, 連打 and the longest combo: a row's hit counts, in taiko.wiki's words. */
  "history.good": "Good",
  "history.ok": "OK",
  "history.bad": "Bad",
  "history.roll": "Drumroll",
  "history.combo": "Max combo",
  /** Param: {speed}, the speed option's multiplier: its icon's name, shown when it is not 1. */
  "history.speed": "Speed ×{speed}",
  /** The play options ドロン, あべこべ, きまぐれ, でたらめ and サポート譜面: their icons' names. */
  "history.doron": "Vanish",
  "history.abekobe": "Inverse",
  "history.kimagure": "Whimsical",
  "history.detarame": "Chaotic",
  "history.support": "Support chart",
  "history.addToSet": "Add to a set",
  "history.setHolds": "Already has this song",
  "history.setFull": "Full ({count} songs)",
  /** Param: {page}. While a read of scores walks recent plays. */
  "scores.readingPlays": "Checking recent plays, page {page}…",
  /** Params: {done} and {total}, the lists or the charts read so far, and how many in all. */
  "scores.readingLists": "Loading score lists ({done} of {total})…",
  "scores.readingCharts": "Loading scores ({done} of {total} charts)…",
  /** Param: {song}, Hiroba's title. While one song's scores are read again. */
  "scores.readingSong": "Loading scores for {song}…",
  /** Param: {genre}. Under a read's failure: the list whose request failed. */
  "scores.failedList": "Stopped at the {genre} list. Refresh to load the rest.",
  /** Params: {song} and {difficulty}. Under a read's failure: the chart whose request failed. */
  "scores.failedChart": "Stopped at {song} ({difficulty}). Refresh to carry on from there.",
  /** On the row of a song Hiroba took off its lists: its scores stay, and the row opens nothing. */
  "scores.removed": "Removed",
  /** Said at the window's foot as such a row is pressed. */
  "scores.removedNote":
    "This song is no longer in the game. Its scores are the last ones loaded, and it has no details to open.",
  /** On the scores page with nothing kept yet: how to read them, on a touch screen or not. */
  "scores.emptyPull":
    "No scores on this device yet. Pull down to load them all. The first time takes a few minutes.",
  "scores.emptyReadAgain":
    "No scores on this device yet. Press Refresh in the menu, or F5, to load them all. The first time takes a few minutes.",
  /** After a read of all scores that found no chart played since the last: why nothing changed. */
  "scores.nothingNew": "Nothing new since the last refresh. Scores only change after you play.",
  /** Param: {count}, charts played or stopped at but not read yet. */
  "scores.unread": "Charts still to load: {count}. Refresh to load them.",
  "rating.figure.power": "Power",
  "rating.figure.stamina": "Stamina",
  "rating.figure.speed": "Speed",
  "rating.figure.burst": "Burst",
  "rating.figure.accuracy": "Accuracy",
  "rating.figure.rhythm": "Rhythm",
  "rating.figure.complex": "Complexity",
  "rating.best": "The 20 that count",
  "rating.overTime": "Rating over time",
  "rating.next": "The next 20",
  /** Param: {value}, the chart's constant in its system. */
  "rating.constant": "Const. {value}",
  /** Param: {value}, the chart's accuracy as a percentage. */
  "rating.accuracy": "{value}%",
  "rating.readingData": "Loading the rating data…",
  "rating.dataFailed": "Couldn't load the rating data. Refresh to try again.",
  "rating.noneRated":
    "No rated charts yet. OurTaiko V1 rates Extreme and Extreme (Ura) charts you've played at 75% accuracy or better.",
  "rating.noneRatedV2":
    "No rated charts yet. OurTaiko V2 rates Hard, Extreme and Extreme (Ura) charts you've played at 75% accuracy or better.",
  /** Rating's switch between the two versions, as screen readers name it. */
  "rating.switch": "Rating version",
  "rating.system.ourtaikoV1": "OurTaiko V1",
  "rating.system.ourtaikoV2": "OurTaiko V2",
  "rating.systemShort.ourtaikoV1": "V1",
  "rating.systemShort.ourtaikoV2": "V2",
  /** Rating's slider along the ratings kept, as screen readers name it. */
  "rating.record": "Rating record",
  /** Params: {change}, the rating's change, signed; {time}, when the record compared with stood. */
  "rating.since": "{change} since {time}",
  /** Params: {time}, when the record compared with stood; the rating itself did not move. */
  "rating.unchanged": "Unchanged since {time}",
  /** A chart's chip on Rating: new to its list since the record before. */
  "rating.cameIn": "New",
  /** A chart's chip on Rating: no longer among the charts that count since the record before. */
  "rating.wentOut": "Out",
  /** The Overview's and Rating's button that makes the page a picture to share. */
  "snapshot.button": "Share as a picture",
  /** The picture's ways out, as its menu lists them: the system's share sheet, a copy, a file. */
  "snapshot.share": "Share picture",
  "snapshot.copy": "Copy picture",
  "snapshot.save": "Save picture",
  /** The button's name while the picture is made. */
  "snapshot.making": "Making the picture…",
  "snapshot.copied": "Picture copied.",
  "snapshot.saved": "Picture saved.",
  "snapshot.failed": "Couldn't make the picture. Try again.",
  /** A song's action: read its charts again. */
  "scores.readSong": "Refresh this song's scores",
  /** Asks before a read of every score, after a long hold on the page's read again. */
  "scores.readEvery.title": "Load every score again?",
  /** Param: {count}, the played charts, as the locale writes a count. */
  "scores.readEvery.body":
    "This loads the scores of all {count} charts you've played from Hiroba again. It takes a few minutes.",
  "scores.readEvery.cancel": "Cancel",
  "scores.readEvery.confirm": "Load all again",
  /** The sort chip's name, and its menu's. */
  "scores.sort": "Sort",
  /** The sorts: by name, the order with none chosen, then the others. */
  "scores.sort.name": "Name",
  "scores.sort.score": "Score",
  "scores.sort.rank": "Score rank",
  "scores.sort.crown": "Crown",
  "scores.sort.recent": "Recently played",
  /** With charts kept, but none the search and the filters leave. */
  "scores.noMatch": "No chart matches the search and the filters.",
  /** A chart's details: Hiroba's Japan ranking, and its place there. */
  "scores.ranking": "Japan ranking",
  /** Param: {place}, the place, as the locale writes a count. */
  "scores.place": "No. {place}",
  "scores.noPlace": "Not ranked",
  /** The four play counts: also the sorts by plays, full combos and clears. */
  "scores.plays": "Plays",
  "scores.clears": "Clears",
  "scores.fullCombos": "Full Combos",
  "scores.donderfuls": "Donderful Combos",
  /** 区間毎詳細成績, and one section of it. Param: {number}, from 1. */
  "scores.sections": "By section",
  "scores.overTime": "High score over time",
  "chart.oneRead":
    "There's only one day to show so far. Refresh your scores on another day, after playing, to see the change.",
  "scores.section": "Section {number}",
  /** Param: {time}, when the chart's details were read. */
  "scores.readAt": "Last refreshed {time}",
  "settings.language": "Language",
  "settings.account": "Account",
  /** Param: {name}, the nickname, as Hiroba writes it. */
  "settings.signedInAs": "Signed in as {name}",
  "settings.signedIn": "Signed in",
  "settings.signedOut": "Not signed in",
  "settings.updates": "Updates",
  /** Param: {version}, this build's version, such as 0.1.0. */
  "settings.version": "Version {version}",
  "settings.songData": "Song data",
  "settings.chartSource": "Chart pictures",
  "settings.chartSourceHint":
    "Chart pictures can come ready-made (the quickest), be drawn on this device, or be the ones taiko.wiki links to.",
  "settings.chartSource.cdn": "ABTH CDN",
  "settings.chartSource.tja": "TJA Renderer",
  "settings.chartSource.wiki": "taiko.wiki",
  "settings.taikoWiki": "taiko.wiki",
  "settings.taikoWikiGives":
    "Artists, genres, star levels, BPM, song names in other languages, and the chart pictures it links",
  "settings.chineseWiki": "Chinese Taiko no Tatsujin Wiki (taiko.fandom.com/zh)",
  "settings.chineseWikiGives": "Official Chinese song names, used under CC BY-SA",
  "settings.chartWiki": "Taiko no Tatsujin Fumen Wiki (wikiwiki.jp/taiko-fumen)",
  "settings.chartWikiGives": "Chart pictures",
  "settings.ourTaiko": "OurTaiko (ourtaiko.org)",
  "settings.ourTaikoGives":
    "The formulas for both ratings (MIT License), chart constants, and the list matching songs to ESE's charts",
  "settings.fumenDb": "Taiko no Tatsujin Fumen Database (fumen-database.com)",
  "settings.fumenDbGives":
    "The chart constants and measurements behind the V1 rating, supplied through OurTaiko. For charts OurTaiko lacks, ABTH CDN supplies them with permission",
  "settings.abthCdn": "ABTH CDN (hicirtech.github.io/abth-cdn)",
  "settings.abthCdnGives":
    "Chart pictures drawn in advance from ESE's chart files, their note counts, and Fumen Database constants for charts OurTaiko lacks",
  "settings.ese": "ESE by TJADB (ese.tjadataba.se)",
  "settings.eseGives":
    "Each song's chart file, used for note density and drawn pictures but never kept",
  "settings.tjaRenderer": "TJA Renderer (github.com/jack9966qk/TJARenderer)",
  "settings.tjaRendererGives": "Chart pictures drawn from TJA files, used under the MIT License",
  "settings.github": "GitHub",
  "settings.githubGives": "The app's source code, its issues and its releases",
  "settings.songLevels": "Song levels",
  "settings.shownDifficulty": "Difficulty shown first",
  "settings.shownDifficultyHint":
    "Each song shows one star level up front, this difficulty's. Press it to see the others. Scores, Know yourself and song details also open on this difficulty.",
  "settings.scores": "Scores",
  "settings.startingSort": "Default sort",
  "settings.rating": "Rating",
  "settings.startingRating": "Default rating",
  "settings.startingRatingHint":
    "Rating opens on this one, and Know yourself uses it for its suggestions.",
  "settings.overview": "Overview",
  "settings.todaysChange": "Today's change",
  "settings.todaysChangeHint":
    "Small numbers on the score panel for what each crown and score rank gained or lost today. They're on the shared picture too.",
  "settings.dayStart": "A day starts at",
  "settings.dayStartHint": "Today's change counts from this hour, in this device's time zone.",
  "settings.appearance": "Appearance",
  "settings.theme": "Theme",
  "settings.theme.default": "Default",
  "settings.theme.hiroba": "Hiroba's colours",
  "settings.mode": "Light or dark",
  "settings.mode.system": "System default",
  "settings.mode.light": "Light",
  "settings.mode.dark": "Dark",
  "signIn.intro":
    "Sign in with your Bandai Namco ID to see your Donder Hiroba profile here. You sign in on Bandai Namco's own page, so this app never sees your password.",
  "signIn.action": "Sign in to Hiroba",
  "signIn.inProgress": "Finish signing in on the page that opened, and choose your card there.",
  "signIn.cancel": "Cancel sign-in",
  /** The in-app browser's own close button (Android). */
  "signIn.closeBrowser": "Close",
  "signIn.cancelled": "Sign-in was cancelled.",
  "signIn.noSession": "Sign-in finished, but Hiroba didn't sign you in. Try again.",
  "signIn.unavailable": "Couldn't open the sign-in page. Try again.",
  /** Param: {host}, where the sign-in was sent, on a page that is not https. */
  "signIn.refused":
    "Sign-in stopped because it led to {host}, an address the app won't open. Try again, and report it if it keeps happening.",
  /** Param: {host}, a service that refuses to sign in inside an app; the system's browser opens. */
  "signIn.refuser":
    "{host} doesn't allow signing in inside an app. In the browser page that just opened, add an email address and password to your Bandai Namco ID, then sign in here with those.",
  "signOut.action": "Sign out",
  "signOut.title": "Sign out?",
  "signOut.body":
    "Your scores, recent plays, histories, sets, settings and Hiroba's pictures stay on this device. Your profile shows again once you sign in.",
  "signOut.cancel": "Cancel",
  "update.check": "Check for updates",
  "update.checking": "Checking for updates…",
  "update.upToDate": "You're up to date.",
  "update.failed": "Couldn't check for updates.",
  "update.openReleases": "Open the releases page",
  "update.download": "Download",
  "update.later": "Later",
  "profile.reading": "Loading your profile from Hiroba…",
  "profile.readAgain": "Refresh",
  /** Param: {title}. */
  "profile.title": "Title: {title}",
  /** Param: {time}, already formatted. */
  "profile.fetchedAt": "Last refreshed {time}",
  /** The grey line over my page kept from an earlier read. Param: {time}, already formatted. */
  "profile.lastRead": "This is your saved profile from {time}.",
  /** Said at the window's foot while a page drawn from what the device kept is read again. */
  "read.inTheBackground": "Showing your saved data while the latest loads…",
  "profile.noTitle": "No title",
  /** Param: {dan}, a `dan.N` text, N being the board number read off my page's label. */
  "profile.dan": "Dan-i: {dan}",
  "profile.danUnreadable":
    "This version can't recognise the dan-i on your name plate. Everything else is right. Update the app, or report the error code below.",
  /** Board numbers as core numbers them: 1 (五級) to 15 (十段); 16 to 19 are 玄人, 名人, 超人, 達人. */
  // 日本語 is core's DAN_NAMES, which a test holds it to; the others are taiko.wiki's.
  "dan.1": "5th Kyu",
  "dan.2": "4th Kyu",
  "dan.3": "3rd Kyu",
  "dan.4": "2nd Kyu",
  "dan.5": "1st Kyu",
  "dan.6": "Shodan",
  "dan.7": "2nd Dan",
  "dan.8": "3rd Dan",
  "dan.9": "4th Dan",
  "dan.10": "5th Dan",
  "dan.11": "6th Dan",
  "dan.12": "7th Dan",
  "dan.13": "8th Dan",
  "dan.14": "9th Dan",
  "dan.15": "10th Dan",
  "dan.16": "Kuroto",
  "dan.17": "Meijin",
  "dan.18": "Chojin",
  "dan.19": "Tatsujin",
  "profile.myDonAlt": "Your My Don",
  "pictures.loading": "Loading Hiroba's picture…",
  "pictures.readAgain.title": "Download this page's pictures again?",
  "pictures.readAgain.body":
    "This replaces the Hiroba pictures on this page with fresh ones, for when one looks wrong or out of date. Any that fail to download stay as they are.",
  "pictures.readAgain.cancel": "Cancel",
  "pictures.readAgain.confirm": "Download again",
  "pictures.readAgain.done": "Pictures downloaded again.",
  "pictures.readAgain.failed":
    "Some pictures didn't download and still show their old copy. Try the hold again later.",
  "tips.label": "Tip",
  "tips.step": "{step} of {count}",
  "tips.next": "Next",
  "tips.done": "Got it",
  "tips.skip": "Skip this page",
  "tips.skipAll": "Skip all",
  "tips.app.menuSwipe": "Swipe right from the left edge of the screen to open the menu.",
  "tips.app.readAgainKeys": "F5 or Ctrl+R (⌘R on a Mac) refreshes the page.",
  "tips.app.scan": "The button to the right of the app's name scans a gift's QR code.",
  "tips.overview.portrait.touch":
    "Long-press My Don to open Costume, or your name plate to open Nickname & title.",
  "tips.overview.portrait.mouse":
    "Click My Don to open Costume, or your name plate to open Nickname & title.",
  "tips.overview.readAgain.touch":
    "Pull down to refresh. Keep it pulled down for six seconds to download this page's Hiroba pictures again.",
  "tips.overview.readAgain.mouse":
    "Click this arrow to refresh. Hold it down for six seconds to download this page's Hiroba pictures again.",
  "tips.overview.songSearch":
    "Can't find a newly added song? With the song search open, the same six-second hold refreshes the song list.",
  "tips.overview.share": "Makes a picture of your profile to share or save.",
  "tips.overview.todaysChange":
    "The small number at the top right of each count is what you gained or lost today. Settings can hide it, or change when a day starts.",
  "tips.overview.shareOverTime":
    "Once you've refreshed your scores on two different days, the shared picture also charts your crowns and score ranks over time.",
  "tips.scores.readEvery.touch":
    "Pull down and hold for six seconds to load every score again from scratch. You'll be asked to confirm.",
  "tips.scores.readEvery.mouse":
    "Hold this arrow down for six seconds to load every score again from scratch. You'll be asked to confirm.",
  "tips.scores.row.touch": "Long-press a row to add its song to a set.",
  "tips.scores.row.mouse": "Right-click a row to add its song to a set.",
  "tips.scores.filters": "There are more filters to the side. Slide the row to reach them.",
  /** On a touch screen, at Scores' first row: a chart's details have a page of its song too. */
  "tips.scores.details":
    "A song opens with two tabs, its details and your scores. Swipe sideways to switch.",
  /** At Scores' first row: the chart picture opened full screen can be saved. */
  "tips.scores.chartSave.touch":
    "In a chart's details, open the chart picture and long-press it to save or share it.",
  "tips.scores.chartSave.mouse":
    "In a chart's details, open the chart picture and right-click it to save or copy it.",
  "tips.rating.system": "OurTaiko has two ratings, V1 and V2. Switch between them here.",
  "tips.rating.share": "Makes a picture of your rating to share or save.",
  "tips.rating.records":
    "Slide back to an earlier record to see your rating then, and how it had changed from the record before.",
  "tips.knowYourself.cards":
    "Open a card to see the charts you haven't cleared yet. You can add their songs to a set.",
  /** Points at "A little harder", first of Know yourself's three cards of charts to play next. */
  "tips.knowYourself.suggestions":
    "Three cards suggest what to play next: a bit above your level, close to your top 20, or at your usual BPM and density.",
  "tips.costume.readAgain.touch":
    "Item pictures missing? Pull down and hold for six seconds to download them again.",
  "tips.costume.readAgain.mouse":
    "Item pictures missing? Hold this arrow down for six seconds to download them again.",
  "tips.costume.history": "Costumes you've synced from this device are kept here.",
  "tips.nameTitle.readAgain.touch":
    "Pull down and hold for six seconds to download your name plate's picture again.",
  "tips.nameTitle.readAgain.mouse":
    "Hold this arrow down for six seconds to download your name plate's picture again.",
  "tips.favorites.setsDrawer": "Swipe left from the right edge of the screen to open your sets.",
  "tips.favorites.setMenu.touch": "Long-press a set to rename or delete it.",
  "tips.favorites.setMenu.mouse": "Right-click a set to rename or delete it.",
  "tips.favorites.reorder.touch": "Long-press a song, then drag it to change the order.",
  "tips.favorites.reorder.mouse": "Drag a song by its handle to change the order.",
  "tips.favorites.history": "Folders you've synced from this device before are kept here.",
  "tips.favorites.gift": "Makes a gift of songs for another player.",
  "tips.gameSettings.page": "The same settings as on Hiroba's settings page.",
  "tips.gameSettings.sync":
    "Changes stay on this page until you press Sync to Hiroba. One sync sends them all.",
  /** Score ranks by Hiroba's rank image number (best_score_rank_N, 2 to 8); no page names them. */
  // 日本語 is core's SCORE_RANK_NAMES, held by a test; English romanises colour and tier; pink is 粉.
  "scoreRank.2": "White Iki",
  "scoreRank.3": "Bronze Iki",
  "scoreRank.4": "Silver Iki",
  "scoreRank.5": "Gold Miyabi",
  "scoreRank.6": "Pink Miyabi",
  "scoreRank.7": "Purple Miyabi",
  "scoreRank.8": "Rainbow Kiwami",
  "crowns.heading": "Crowns",
  /** Crowns by what they record (clear, full combo, Donderful Combo), as taiko.wiki words it. */
  "crowns.silver": "Clear",
  "crowns.gold": "Full Combo",
  "crowns.donderful": "Donderful Combo",
  /** The score-rank block heading. Not 评级/評級: taiko.wiki uses those for the skill Rating. */
  "panel.ranks": "Score ranks",
  /** Params: {count} and {total} (the sum of its block), both already formatted. */
  "panel.countOf": "{count} of {total}",
  /** The same count, named. Adds {name}. */
  "panel.countTitle": "{name}: {count} of {total}",
  /** Beside a block's heading: when its changes count from. Param: {time}, already formatted. */
  "panel.since": "Changes counted since {time}",
  /** A count's change, for screen readers. Param: {change}, already formatted: "+3", "−1". */
  "panel.changeToday": "{change} today",
  /** The same, counted from an earlier read. Adds {time}, already formatted. */
  "panel.changeSince": "{change} since {time}",
  "know.ladder": "Clear ladder",
  "know.never": "Never played",
  "know.tried": "Not cleared",
  "know.plays": "Plays over time",
  "know.playsSoFar": "{count} plays so far.",
  "know.playsSince": "{count} plays so far, {more} more since {date}.",
  "know.crownsOverTime": "Crowns over time",
  "know.crownsNoChange": "Nothing to compare yet. Refresh on another day.",
  "know.crownsSince":
    "Since {date}, {clears} more cleared and {combos} more with a Full Combo crown.",
  "know.showNever": "Show charts never played",
  "know.ranksOverTime": "Score ranks over time",
  "know.ranksNoChange": "Nothing to compare yet. Refresh on another day.",
  "know.ranksSince":
    "Since {date}, your share of charts at {rank} or better has gone from {from} to {to}.",
  "know.noRank": "No rank yet",
  "know.unknown": "No data yet",
  /** Param: {stars}, a star level. */
  "know.wall":
    "Your wall is ★{stars}. You've cleared fewer than half the charts you've tried there.",
  "know.noWall": "No wall yet.",
  "know.addTicked": "Add ticked songs to a set",
  /** Param: {count}, the songs it adds. */
  "know.addNearest": "Add the first {count} to a set",
  /** Params: {count}, the songs a set has room for, and {total}, the songs to add. */
  "know.setTakes": "Room for {count} of {total}",
  "know.setHoldsAll": "Already has these songs",
  "know.perSecond": "Hits/s",
  "know.bpm": "BPM",
  "know.reach.help":
    "The trophy marks the range where your high scores are strongest at this difficulty.",
  /** Param: {count}, the charts. */
  "know.almost.fullCombo.count": "{count} within reach right now.",
  "know.almost.fullCombo.none": "None within reach right now.",
  /** Param: {count}, the charts. */
  "know.almost.donderful.count": "{count} within reach right now.",
  "know.almost.donderful.none": "None within reach right now.",
  /** Param: {rank}, a score rank's name. */
  "know.ranks.middle": "Half of the charts you've played rank {rank} or better.",
  "know.ranks.middleNone": "Half of the charts you've played have no rank yet.",
  "know.ranks.none": "You haven't played a chart at this difficulty yet.",
  /** Param: {range}, one or more bands such as 5.5–6.0. */
  "know.best.perSecond": "Your best range is {range} hits/s.",
  /** Param: {range}, one or more bands such as 160–179. */
  "know.best.bpm": "Your best BPM range is {range}.",
  "know.best.changing": "You do best on songs whose tempo changes.",
  "know.best.none": "Not enough plays yet to name your best range.",
  "know.changing": "Tempo changes",
  "know.almost.fullCombo": "Near a Full Combo",
  "know.almost.donderful": "Near a Donderful Combo",
  /** Know yourself's three cards of charts to play next. */
  "know.suggest.harder": "A little harder",
  "know.suggest.comfort": "Close to your top 20",
  "know.suggest.joy": "For the joy of it",
  /** Params: {level}, a constant as its rating writes it, and {rating}, the rating's full name. */
  "know.suggest.harder.summary":
    "Charts you haven't cleared, just above your level (Const. {level} in {rating}).",
  /** Param: {accuracy}, a percentage such as 95.24%. */
  "know.suggest.comfort.summary":
    "Cleared charts at your level or below that would make your top 20 at your usual {accuracy}.",
  /** Params: {bpm}, a tempo, and {hits}, hits per second. */
  "know.suggest.joy.summary":
    "Charts near {bpm} BPM and {hits} hits/s, close to what you usually play.",
  "know.suggest.harder.none": "You've cleared every chart above your level.",
  "know.suggest.comfort.none":
    "None of your cleared charts at your level or below would make your top 20 at your usual accuracy.",
  "know.suggest.comfort.fewRated":
    "Once 20 of your charts have a rating, the cleared ones closest to your top 20 show here.",
  "know.suggest.joy.none": "No chart is near your usual BPM and density.",
  "know.suggest.joy.noPlays":
    "Nothing you've played at this difficulty keeps a steady BPM, so there's no usual BPM and density to go by.",
  /** On a difficulty the rating does not rate. */
  "know.suggest.unrated":
    "OurTaiko V1 only rates Extreme and Extreme (Ura), so there's nothing here at this difficulty.",
  "know.suggest.unratedV2":
    "OurTaiko V2 only rates Hard, Extreme and Extreme (Ura), so there's nothing here at this difficulty.",
  /** A chart's step to count: params {now} and {needed}, both percentages such as 95.24%. */
  "know.suggest.toCount": "{now} → {needed}",
  /** Param: {value}, hits per second. */
  "know.suggest.hitsPerSecond": "{value} hits/s",
  "panel.art": "Score panel",
  /** The plate's own name is Hiroba's data, shown as written. */
  "medal.heading": "Don Medals",
  /** Param: {count}, the medals collected this season. */
  "medal.count": "Collected: {count}",
  "medal.complete": "COMPLETE",
  "medal.none": "Hiroba isn't showing any Don Medals for you right now.",
  "medal.unrecognised":
    "This version can't read your Don Medals. Update the app, or report the error code below.",
  "failure.notSignedIn": "You're not signed in.",
  "failure.loggedOut":
    "Hiroba signed you out. Everything on this device is still here, so sign in again to carry on.",
  "failure.cardSelectUnfinished":
    "Your last sign-in stopped before you chose a card, so you're not signed in. Sign in again and choose your card.",
  "failure.unreachable": "Couldn't reach Hiroba. Check your connection, then refresh.",
  "failure.timedOut": "Hiroba took too long to answer. Refresh in a moment.",
  "failure.cancelled": "The request was stopped before it finished. Refresh to try again.",
  "failure.siteError":
    "Hiroba answered with an error. The trouble is on its side, so refresh later.",
  "failure.siteErrorInMaintenance":
    "Hiroba is down for its daily maintenance, 05:00 to 07:00 Japan time. Refresh after 07:00.",
  "failure.unexpectedPage":
    "Hiroba's page isn't what this version expects. Update the app, or report the error code below if you're up to date.",
  "failure.maintenance":
    "Hiroba is down for its daily maintenance, 05:00 to 07:00 Japan time. Refresh after 07:00.",
  "failure.notRefreshed":
    "Hiroba couldn't update your play data, so there's nothing newer to show. Refresh later, and report the error code below if it keeps happening.",
  "failure.callFailed":
    "Something went wrong in the app. Refresh, and restart the app if it happens again.",
  /** Param: {code}, codes for a report (path, status, parser verdict); never page text. */
  "failure.code": "Error code: {code}",
  "crash.page":
    "Something went wrong on this page. Opening another page or restarting the app may fix this.",
  "crash.window": "Something went wrong in the app. Reloading it may fix this.",
  "crash.reload": "Reload",
  "crash.start": "The app couldn't start. Installing it again may fix this.",
  "platform.unsupported":
    "This page only works inside the app, on Windows, macOS, Android, iPhone or iPad.",
  /** The name plate on the Overview: its accessible name, and what a long-press on it opens. */
  "plate.open": "Open the Nickname & title page",
  "plate.openByLongPress": "Long-press your name plate to open the Nickname & title page.",
  "costume.open": "Open the Costume page",
  "costume.openByLongPress": "Long-press your My Don to open the Costume page.",
  "costume.reading": "Loading your costume from Hiroba…",
  "costume.preview.alt": "My Don wearing what you've picked",
  "costume.preview.loading": "Updating the preview…",
  "costume.preview.unavailable":
    "Couldn't update the preview, so it shows an earlier pick. You can still sync what you've picked.",
  "costume.tab.colours": "Colours",
  "costume.tab.items": "Costume",
  /** By the tab's name in Hiroba's guide: かお, どう, てあし, then the five slots from きぐるみ (mascot). */
  "costume.part.colorFace": "Face",
  "costume.part.colorBody": "Torso",
  "costume.part.colorLimb": "Limbs",
  "costume.part.costume1": "Mascot",
  "costume.part.costume2": "Head",
  "costume.part.costume3": "Body",
  "costume.part.costume4": "Makeup",
  "costume.part.costume5": "Mini Character",
  /** Param: {id}. An item or a colour by its number: the page gives no names. */
  "costume.id": "#{id}",
  "costume.remove": "Remove",
  /** Params: {part} (a costume.part text) and {id}. */
  "costume.item.label": "{part} #{id}",
  /** Param: {count}, how many did not come. */
  "costume.thumbnails.unavailable":
    "{count} of the item pictures didn't load. Pick those by number, or hold Refresh for six seconds to download them again.",
  "costume.kigurumiWarning": "A Mascot takes off Head, Body, Makeup and Mini Character.",
  "edit.reset": "Reset",
  "write.sync": "Sync to Hiroba",
  "write.saving": "Syncing…",
  "costume.history": "History",
  "costume.history.title": "Costume history",
  /** Marks the entry that is the set Hiroba shows now. */
  "costume.history.wornNow": "Worn now",
  /** Param: {position}, 1 for the newest. An entry's name as a button. */
  "costume.history.entry": "Costume {position}",
  /** Param: {position}. As costume.history.entry, for the entry worn now. */
  "costume.history.entryWorn": "Costume {position}, worn now",
  /** Also the title row's label in a write's comparison. */
  "title.heading": "Title",
  "title.reading": "Loading your titles from Hiroba…",
  "title.open": "Show the titles",
  "title.close": "Hide the titles",
  "title.clear": "Clear your choice",
  "title.noMatch": "No title matches.",
  "title.none": "You don't have any titles on Hiroba to choose from.",
  "title.current": "Current",
  /** Param: {count}, how many titles of the list have the worn title's name. */
  "title.shared":
    "{count} of your titles share this name, so each is marked Current. Picking one of those changes nothing.",
  "title.notListed":
    "The title you're wearing isn't in this list. It may be one built from parts on Hiroba. Once you change it here, you can only get it back on Hiroba's site.",
  "name.heading": "Nickname",
  /** Params: {count}, how many characters it holds, and {max}. */
  "name.counter": "{count} / {max}",
  /** Hiroba's own warning above the field, as the site writes it, in every language. */
  "name.siteWarning": "Hiroba asks you not to enter your real name or other personal information.",
  "name.same": "That's your nickname already.",
  "name.control": "This has a character that can't be sent. Remove it.",
  "name.closed":
    "Hiroba isn't accepting nickname changes right now. You can still change your title.",
  "write.end.notSaved": "Hiroba didn't save the change. Try again.",
  "write.end.refused": "Hiroba refused this change. It says: {words}",
  "write.end.maintenance":
    "Hiroba is down for maintenance (daily, 05:00 to 07:00 Japan time), so nothing was saved. Try again after 07:00.",
  "write.end.notSent": "Nothing was saved on Hiroba. Try again.",
  "write.end.changedElsewhere":
    "This changed on Hiroba in the meantime, so nothing was sent. The page now shows Hiroba's version. Make your change again if you still want it.",
  "write.end.notInGame":
    "Saved on Hiroba, but Hiroba couldn't pass it to the game yet. If it doesn't show in the game, set it again.",
  "write.end.different":
    "Hiroba saved something other than what you picked. The page now shows what it saved.",
  "write.end.unknown":
    "The change was sent, but it's not clear whether Hiroba saved it. Refresh and check before you sync again.",
  "write.sessionGone":
    "Hiroba signed you out before anything was saved. Sign in and make the change again.",
  "write.sessionGoneAfterSave":
    "Hiroba signed you out mid-sync, so the change may or may not have been saved. Sign in and check the page before you sync again.",
  /** The genres as taiko.wiki's own locale files name them. */
  "genre.pops": "Pop",
  "genre.anime": "Anime",
  "genre.kids": "Kids",
  "genre.vocaloid": "Vocaloid",
  "genre.game": "Game Music",
  "genre.namco": "Namco Original",
  "genre.variety": "Variety",
  "genre.classic": "Classical",
  /** The charts as the game's terms name them. */
  "difficulty.easy": "Easy",
  "difficulty.normal": "Normal",
  "difficulty.hard": "Hard",
  "difficulty.oni": "Extreme",
  "difficulty.ura": "Extreme (Ura)",
  /** Params: {difficulty} (a difficulty.* text) and {level}, its stars. A level badge's name. */
  "song.level": "{difficulty} ★{level}",
  /** Param: {bpm}, the tempo as taiko.wiki gives it, such as 154 or 120–240. */
  "song.bpm": "BPM {bpm}",
  "favorites.reading": "Loading your favourites from Hiroba…",
  /** The お気に入り folder on Hiroba, as the Favourites page names it. */
  "favorites.folder.heading": "Favourites folder",
  /** The same folder in the sets drawer, among the sets kept on the device. */
  "favorites.folderEmpty": "The favourites folder is empty.",
  "favorites.sets": "Sets",
  "favorites.newSet": "New set",
  /** Param: {number}, from 1. A new set's name until the player renames it. */
  "favorites.setName": "Set {number}",
  "favorites.set.nameLabel": "Set name",
  /** Marks a set whose songs are the folder's, in the order of its slots. */
  "favorites.set.sameAsFolder": "Same songs as the favourites folder",
  "favorites.setEmpty": "No songs in this set yet. Press Edit to add some.",
  "favorites.saveToSet": "Save to a set",
  "favorites.saveSet": "Save",
  "favorites.current": "On Hiroba",
  "favorites.edit": "Edit",
  "favorites.rename": "Rename",
  "favorites.rename.title": "Rename the set",
  "favorites.inUse": "In use: {name}",
  "favorites.history": "History",
  "favorites.history.title": "Favourites history",
  "favorites.history.songs": "Songs: {count}",
  "favorites.history.current": "Current",
  "favorites.history.putBack": "Open on the page",
  "favorites.history.saveAsSet": "Save as a set",
  "favorites.replace.title": "Replace the songs in {name}?",
  "favorites.replace.body":
    "{name} gets the folder's songs in the folder's order, and loses the songs it has now. The folder itself doesn't change.",
  "favorites.replace.confirm": "Replace",
  /** A gift's picture: what it is, in its bar's middle. */
  "gift.picture": "Gift",
  /** Param: {time}, when the gift was made; at the picture's bar's right. */
  "gift.givenAt": "Given {time}",
  /** The gift's QR code, for screen readers. */
  "gift.code": "QR code of the gift",
  /** Under the code: what reads it. */
  "gift.scanHint": "Scan it in A Better Taiko Hiroba to accept the gift",
  /** A gift whose songs stay hidden until it is accepted. */
  "gift.mystery": "A mystery gift",
  /** Param: {count}, the songs a mystery gift holds. */
  "gift.mysterySongs": "Songs inside: {count}. You'll see them once you accept.",
  /** A received gift's title where its giver gave none. */
  "gift.untitled": "A gift",
  /** Params: {giver}, the giver's nickname; {time}, when the gift was made. */
  "gift.offer":
    "{giver} made you this gift on {time}. Accepting replaces your whole favourites folder on Hiroba with these songs. Your current folder is kept in History.",
  /** Params: {giver}; {time}. The same for a mystery gift, whose songs show once it is accepted. */
  "gift.offerMystery":
    "{giver} made you this mystery gift on {time}. Accepting replaces your whole favourites folder on Hiroba with songs you can't see until then. Your current folder is kept in History.",
  "gift.accept": "Accept",
  /** The gift's songs are in the folder on Hiroba now. */
  "gift.accepted":
    "Gift accepted. Your favourites folder on Hiroba now has its songs and nothing else.",
  /** Param: {giver}. The folder history's name for a gift that has no title. */
  "gift.from": "A gift from {giver}",
  /** Param: {songs}, the gift's songs the player's own picker on Hiroba does not offer yet. */
  "gift.notOffered":
    "Couldn't accept the gift. Hiroba won't let you add {songs} to your favourites. Your folder hasn't changed.",
  /** The same for a mystery gift, whose songs stay unnamed. */
  "gift.notOfferedMystery":
    "Couldn't accept the gift. Hiroba won't let you add some of its songs to your favourites. Your folder hasn't changed.",
  /** The Favourites page's button that starts a gift, and the page's name while one is made. */
  "gift.make": "Make a gift",
  "gift.new": "New gift",
  /** Param: {count}, the most songs a gift holds. */
  "gift.empty": "No songs yet. A gift has room for {count}.",
  "gift.titleLabel": "Title",
  "gift.limit": "A gift has room for {max} songs. Untick one to pick another.",
  "gift.titleHint":
    "Optional, 20 characters at most. Shown on the picture and to whoever scans it.",
  /** The choice between showing the songs and a mystery gift, and its name. */
  "gift.shown": "Show the songs",
  "gift.shownLabel": "Songs on the picture",
  /** Over the gift's picture as it will be shared. */
  "gift.preview": "Preview",
  /** The navigation's button that reads a QR code, and the window it opens on a phone. */
  "scan.button": "Scan a QR code",
  "scan.hint": "Point the camera at a QR code, or choose a picture of one.",
  "scan.pick": "Choose a picture",
  "scan.noCamera": "The camera can't be used. Choose a picture instead.",
  "scan.noCode": "No QR code found in that picture.",
  "scan.unknown":
    "That QR code isn't a gift this version understands. Scan a gift's picture, or update the app.",
  "sort.handle": "Move {name}",
  "sort.instructions":
    "To move an item, press Space or Enter to pick it up, the up and down arrow keys to move it, and Space or Enter again to put it down. Escape puts it back.",
  "sort.picked": "Picked up {name}.",
  "sort.over": "{name} is now number {position} of {total}.",
  "sort.dropped": "Put {name} down at number {position} of {total}.",
  "sort.cancelled": "{name} went back to where it was.",
  "favorites.addSongs": "Add songs",
  /** Param: {name}, the song as the page shows it. */
  "favorites.removeSong": "Remove {name}",
  "favorites.delete": "Delete",
  "favorites.delete.title": "Delete this set?",
  /** Param: {name}, the set's name. */
  "favorites.delete.body":
    "{name} is deleted from this device for good. Your favourites folder on Hiroba doesn't change.",
  "favorites.delete.cancel": "Cancel",
  "favorites.song.heading": "Favourite song",
  "favorites.song.none": "Not set",
  "favorites.song.change": "Change",
  "favorites.ura": "Extreme (Ura)",
  "picker.title.single": "Choose your favourite song",
  "picker.title.multi": "Add songs",
  "picker.search": "Search songs",
  /** The search field's helper: what it looks in. */
  "picker.searchHint": "Japanese, English, Chinese or romaji",
  "picker.genre": "Genre",
  "picker.difficulty": "Difficulty",
  "picker.stars": "Stars",
  /** A filter menu's first choice, which takes every song. */
  "picker.all": "All",
  "picker.level": "★{level}",
  "picker.none": "No songs found.",
  "picker.loading": "Loading the song list…",
  "picker.failed": "Couldn't load the song list. Check your connection and try again.",
  "picker.offeredReading": "Checking which songs Hiroba offers you…",
  "picker.offeredFailed":
    "Couldn't check which songs Hiroba offers you as favourites, so none can be picked for now.",
  /** Param: {max}, how many songs a set holds. */
  "picker.limit": "A set has room for {max} songs. Untick one to pick another.",
  "picker.close": "Close",
  /** The song search's way back out to the page under it. */
  "search.leave": "Close the search",
  "search.clear": "Clear",
  /** Param: {query}, a search kept on the device. */
  "search.forget": "Remove “{query}”",
  /** While the song search reads taiko.wiki's whole song list again. */
  "search.readingList": "Refreshing the song list…",
  "search.listRead": "Song list refreshed.",
  /** Under "nothing found" on a touch screen. Param: {seconds}, the long hold's. */
  "search.newSongPull":
    "A new song? Pull down and hold for {seconds} seconds to refresh the song list.",
  /** Under "nothing found" on a computer. Params: {button}, Read again's name; {seconds}. */
  "search.newSongHold":
    "A new song? Hold “{button}” for {seconds} seconds to refresh the song list.",
  "details.charts": "Charts",
  /** The tab of a song's details that shows the song; its other tab says nav.scores. */
  "details.song": "Song details",
  /** A song's details on their scores page, for a chart the player has not played. */
  "details.notPlayed": "You haven't played this chart yet.",
  /** A song's details on their song page, for a song taiko.wiki's song list lacks. */
  "details.notListed":
    "The song list doesn't have this song yet, so there are no details or pictures. It'll appear once the song list is refreshed.",
  /** Param: {count}, the chart's most notes in a row. */
  "details.maxCombo": "Max combo: {count}",
  "details.branched": "Branched chart",
  "details.noPicture": "No picture of this chart yet.",
  /** Notes hit in each second over a song: 烈度 in Chinese, 密度 in Japanese. */
  "details.density": "Note density",
  /** Param: {value}, the most notes in one second. */
  "details.densityPeak": "Peak {value} hits/s",
  /** Params: {peak}, the most notes in one second, and {at}, when it comes, as m:ss. */
  "details.densityLine": "Notes in each second over the song, peaking at {peak} hits/s at {at}",
  "details.densityReading": "Loading the chart…",
  "details.noDensity": "No density graph for this chart.",
  "details.densityFailed": "Couldn't load this song's chart.",
  "details.readDensity": "Refresh the note density",
  /** Param: {value}, the chart's notes over its length, two decimals. */
  "details.averageDensity": "Average {value} hits/s",
  "details.branch": "Branch",
  "details.branch.normal": "Normal",
  "details.branch.advanced": "Professional",
  "details.branch.master": "Master",
  "details.pictureFailed": "Couldn't load the chart picture.",
  /** Params: {difficulty} (a difficulty.* text), {n} and {count}. A chart picture's name. */
  "details.picture": "{difficulty} chart, picture {n} of {count}",
  "details.drawnPicture": "{difficulty} chart",
  "details.noTja": "This chart can't be drawn here, so these are taiko.wiki's pictures.",
  "details.noCdn": "ABTH CDN doesn't have this chart, so these are taiko.wiki's pictures.",
  "details.chartDiffers": "This picture may not match the chart in the game.",
  "gameSettings.reading": "Loading your game settings from Hiroba…",
  "gameSettings.profile": "Profile",
  "gameSettings.display": "Score panel and Dan-i",
  "gameSettings.playOptions": "Default play options",
  "gameSettings.songSelect": "Song select",
  /** The game's むずかしさからえらぶ folder, which these settings fill. */
  "gameSettings.byDifficulty": "Choose by difficulty",
  "gameSettings.region": "Region",
  "gameSettings.region.JPN": "Japan",
  "gameSettings.region.TWN": "Taiwan",
  "gameSettings.region.KOR": "South Korea",
  "gameSettings.region.MYS": "Malaysia",
  "gameSettings.region.HKG": "Hong Kong",
  "gameSettings.region.MAC": "Macau",
  "gameSettings.region.SGP": "Singapore",
  "gameSettings.region.AUS": "Australia",
  "gameSettings.region.NZL": "New Zealand",
  "gameSettings.region.VNM": "Vietnam",
  "gameSettings.region.IND": "India",
  "gameSettings.region.IDN": "Indonesia",
  "gameSettings.region.THA": "Thailand",
  "gameSettings.region.PHL": "Philippines",
  "gameSettings.region.KHM": "Cambodia",
  "gameSettings.region.BRN": "Brunei",
  "gameSettings.region.LKA": "Sri Lanka",
  "gameSettings.region.MMR": "Myanmar",
  "gameSettings.region.USA": "North America",
  "gameSettings.visibility": "Profile shown to",
  "gameSettings.everyone": "Everyone",
  "gameSettings.friendsOnly": "Friends only",
  "gameSettings.scoresDifficulty": "Score panel difficulty",
  "gameSettings.oniAndUra": "Extreme + Extreme (Ura)",
  "gameSettings.danShown": "Dan-i",
  "gameSettings.shown": "Shown",
  "gameSettings.hidden": "Hidden",
  "gameSettings.speed": "Speed",
  /** Param: {speed}, the speed option's multiplier, one decimal. */
  "gameSettings.speedValue": "×{speed}",
  "gameSettings.off": "Off",
  "gameSettings.on": "On",
  "gameSettings.random": "Random",
  "gameSettings.skip": "Song skip",
  "gameSettings.notePosition": "Note position",
  /** Param: {n}, how many steps the notes stand left of where they would. */
  "gameSettings.left": "Left {n}",
  /** Param: {n}, how many steps the notes stand right of where they would. */
  "gameSettings.right": "Right {n}",
  "gameSettings.voice": "Voice",
  "gameSettings.voiceOn": "On",
  "gameSettings.voiceOff": "Off",
  "gameSettings.tone": "Drum sound",
  "gameSettings.doubleCharts": "Double Play charts",
  "gameSettings.doubleChartsLocked":
    "Hiroba locks this while you're entered in a competition or challenge that has Double Play charts.",
  "gameSettings.folderDifficulty": "Difficulty",
  "gameSettings.folderStars": "Star level",
  "gameSettings.folderOrder": "Order",
  "gameSettings.notSet": "Not set",
  "gameSettings.eachTime": "Ask every time",
  "gameSettings.usualOrder": "Usual order",
  "gameSettings.notClearedFirst": "Not cleared first",
  "gameSettings.noFullComboFirst": "No Full Combo first",
  "gameSettings.noDonderfulFirst": "No Donderful Combo first",
} as const satisfies Readonly<Record<string, string>>;
