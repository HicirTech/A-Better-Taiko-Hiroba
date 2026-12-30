import { zhHant as app } from "../messages/zh-Hant";
import type { PlainMessageKey } from "../types";
import type { SiteWords } from "./types";

/** A button, page or setting of the app, as the app itself names it. */
const named = (key: PlainMessageKey): string => `「${app[key]}」`;

const GUIDE_NAMES = {
  start: "開始使用",
  sync: app["write.sync"],
  songSearch: app["picker.search"],
  songDetails: app["details.song"],
  gifts: "禮物與 QR code",
  pipelines: app["nav.pipelines"],
  help: "常見問題",
};

/** Sections other guides send the reader to, by their titles. */
const FIRST_LOAD = "登入後先載入甚麼";
const NO_SIGNAL = "沒有網絡的時候";
const NOT_KNOWN = "不知道有沒有儲存";
const SHARING = "分享、儲存和複製圖片";
const CHART_SOURCE = "譜面圖的來源";
const LONG_HOLD = "長按重新整理 6 秒";
const CANNOT_SIGN_IN = "未能登入";

export const zhHant: SiteWords = {
  title: "A Better Taiko Hiroba：更好用的鼓眾廣場",
  about:
    "非官方的鼓眾廣場（ドンだーひろば）應用程式，免費開源。可以查成績、看 Rating、換裝和管理收藏，Windows、macOS、Android 和 iPhone 都用得到。",
  menu: "主選單",
  language: "語言",
  guides: "使用說明",
  search: "搜尋歌曲或使用說明",
  results: "搜尋結果",
  songs: "歌曲",
  readingSongs: app["picker.loading"],
  songsFailed: "未能載入歌曲列表。請檢查網絡，再搜尋一次。",
  nothingFound: "找不到。試試換個寫法。",
  left: app["scores.removed"],
  headline: "更好用的鼓眾廣場",
  lead: "在機舖拿出手機，就可以查成績、換裝、找歌。一打開就先顯示上次的內容，網絡差也照樣看得到。",
  download: "下載",
  downloadFor: {
    windows: "下載 Windows 版",
    mac: "下載 macOS 版",
    android: "下載 Android 版",
    ios: "在 iPhone 上使用",
  },
  latest: (version, date) => `免費開源。最新版本 ${version}，${date}推出。`,
  overviewOnPc: "電腦上的概覽頁：小咚、名牌、成績面板和各項統計",
  overviewOnPhone: "手機上的概覽頁",
  features: {
    offline: {
      title: "沒有網絡也用得到",
      words:
        "個人資料、成績和 Rating 都存在裝置上，是上次載入的內容。機舖訊號再差，甚至完全沒有網絡，也是一打開就看得到。載入新成績和把改動同步到廣場都要上網，等有網絡時再做。",
      alt: "成績頁：存在裝置上的譜面，每行附有王冠、成績排名和星級",
    },
    search: {
      title: "哪種語言都可以找歌",
      words:
        "輸入歌名的一部分就可以，日文、英文、中文、羅馬字都找得到。找到的每首歌會列出 BPM 和星級，打開後還可以看譜面圖、密度和自己的成績。",
      alt: "找歌：輸入幾個字後找到的歌",
    },
    sets: {
      title: "收藏不止一套",
      words:
        "廣場的收藏資料夾只有一個，最多放 30 首歌。在這裏，歌單想開多少個都可以，全部存在裝置上；玩之前同步一次，整個資料夾就會換成你選的那個歌單。",
      alt: "收藏頁：存在裝置上的歌單",
    },
    suggest: {
      title: "按你的水平推薦譜面",
      words:
        "全部根據你自己的成績來選：比你水平稍高的，已經通關、差一點就計入 Rating 的，還有速度和密度與你平時玩的差不多的。",
      alt: "自我認知：推薦的譜面，比玩家的水平稍高",
    },
  },
  downloadVersion: (version) => `下載 ${version}`,
  needs: {
    windows: "64 位元",
    mac: "按 Mac 的處理器選擇",
    android: "Android 8 或以上",
    ios: "iOS 17.5 或以上，用電腦和自己的 Apple 帳戶安裝",
  },
  systems: { windows: "Windows", mac: "macOS", android: "Android", ios: "iPhone、iPad" },
  files: {
    setup: "安裝程式",
    portable: "免安裝 zip",
    arm: "Apple 晶片",
    intel: "Intel",
    apk: "下載 APK",
    ipa: "下載 IPA",
  },
  web: {
    title: "在 iPhone 和 iPad 上安裝",
    soon: "網頁版正在製作，將來可以直接在已登入的鼓眾廣場頁面裏使用，現在還用不到。",
    now: "現在要用自己的 Apple 帳戶簽署 IPA，免費帳戶已經足夠，但需要一部電腦。免費帳戶的簽署只有 7 天有效，到期後按下面的步驟再做一次。用同一個 Apple 帳戶覆蓋安裝，應用程式裏的資料都會保留。",
    steps: [
      "下載上面的 IPA。",
      "在電腦上安裝 Sideloadly。Windows 還要安裝 iTunes 和 iCloud，兩者都要從 Apple 網站下載。",
      "用連接線把 iPhone 接上電腦，解鎖後按一下「信任」。",
      "把 IPA 拖進 Sideloadly，輸入你的 Apple 帳戶，再按 Start。",
      "在 iPhone 的「設定 > 私隱與保安」裏開啟「開發者模式」。",
      "在「設定 > 一般 > VPN 與裝置管理」裏信任你的 Apple 帳戶。",
    ],
    sideloadly: "下載 Sideloadly",
  },
  notes: "更新內容",
  olderNotes: "較早的版本",
  songTitle: app["details.song"],
  songAbout: "太鼓之達人歌曲的星級、BPM、最大連段、譜面圖和密度。",
  readingSong: "正在載入歌曲…",
  songFailed: "未能載入這首歌。請檢查網絡，再重新整理頁面。",
  noSong: "在上方搜尋欄輸入歌名，就可以找到歌曲。",
  gone: app["scores.removed"],
  difficulty: app["picker.difficulty"],
  maxCombo: "最大連段",
  length: "時長",
  branches: "譜面分歧",
  yes: "有",
  no: "無",
  retry: "重試",
  pictureFrom: (site) => `譜面圖來自${site}`,
  chartPicture: (name, difficulty) => `${name}（${difficulty}）的譜面圖`,
  unofficial:
    "這不是官方應用程式，與萬代南夢宮娛樂沒有關係。太鼓之達人和鼓眾廣場（ドンだーひろば）屬萬代南夢宮娛樂所有。",
  sources: "歌曲和譜面資料來自：",
  licence: "原始碼以 MIT 授權條款公開。",
  privacy: "你在廣場的資料，只會在你的裝置和鼓眾廣場之間傳送。",
  analytics: "網站使用 Cloudflare 的匿名瀏覽統計，不使用 cookie。",
  onPhone: "手機上",
  onComputer: "電腦上",
  guideGroups: { first: "入門", pages: "各個頁面", features: "功能" },
  guideNames: GUIDE_NAMES,
  guide: {
    start: {
      lead: "用萬代南夢宮 ID 登入，再看看選單和重新整理怎樣用。",
      sections: {
        signIn: {
          title: "登入",
          words: [
            `登入一次就可以一直用，直到你在${named("nav.settings")}裏登出。登入偶然會自己失效，到時再登入一次就可以。下次打開應用程式會回到上次那一頁，先顯示上次的資料，新的隨後載入。`,
            `中途不想登入，可以按${named("signIn.cancel")}，或者直接關掉登入頁。`,
            `平時用 Google 登入的話，先看「${GUIDE_NAMES.help}」的「${CANNOT_SIGN_IN}」。`,
          ],
          steps: [
            `按${named("signIn.action")}。`,
            "用萬代南夢宮 ID 登入，然後選擇你的卡片。",
            "登入頁會自己關閉，個人資料開始載入。",
          ],
          phone: `登入頁是蓋在應用程式上面的瀏覽器頁面，上面有${named("signIn.closeBrowser")}按鈕。`,
          computer: "登入頁在另一個視窗打開。",
          alt: `登入畫面，上面有${named("signIn.action")}按鈕`,
        },
        firstRead: {
          title: FIRST_LOAD,
          words: [
            `剛登入時只載入個人資料。成績要你自己到${named("nav.scores")}頁重新整理一次才有，第一次會載入全部，要等幾分鐘。${named("nav.rating")}和${named("nav.knowYourself")}用的也是這些成績。`,
            "其他頁面第一次打開時才載入。廣場的圖片只下載一次，之後一直留在裝置上。",
          ],
        },
        menu: {
          title: app["nav.menu"],
          words: [
            `應用程式名稱右邊的${named("scan.button")}按鈕用來收禮物，詳情見「${GUIDE_NAMES.gifts}」。選單最下面是上次重新整理的時間和${named("profile.readAgain")}箭頭。`,
          ],
          phone:
            "由螢幕左邊向右滑打開選單，向左滑收起。Android 的返回鍵會把打開了的東西逐一關掉，然後回到第一頁，再按就離開應用程式。iPhone 和 iPad 的左上角有返回箭頭。",
          computer: `選單一直在頁面旁邊。視窗太窄時選單會收起，按左上角的${named("nav.menu")}按鈕打開。`,
          alt: "手機上打開了的選單：各個頁面，應用程式名稱右邊是掃描按鈕",
        },
        readAgain: {
          title: app["profile.readAgain"],
          words: [
            "重新整理時，會先請廣場把機台上的遊玩資料更新過來，和廣場自己的更新按鈕一樣，然後重新載入你正在看的這一頁。",
            "失敗了就再重新整理一次，不會自動重試。",
          ],
          phone: `把頁面向下拉，然後放手。${named("nav.settings")}頁不能拉。`,
          computer: `按選單底部的${named("profile.readAgain")}箭頭，或者按 F5、Ctrl+R（Mac 上是 ⌘R）。`,
        },
        offline: {
          title: NO_SIGNAL,
          words: [
            "沒有網絡也打得開，看到的是上次的資料，上面註明日期。成績、Rating、歌單和打開過的譜面圖都看得到，只有咚幣看不到。",
            "可以看，不可以改。換裝、收藏和遊戲設定要等有網絡、重新整理成功後才可以改，同步和換裝預覽也要上網。",
            "這時候重新整理，無論在哪一頁，都只會試着載入個人資料，連不上就維持原樣。",
          ],
          alt: "沒有網絡時的概覽：上次的個人資料，上方註明日期",
        },
        tips: {
          title: app["tips.label"],
          words: [
            `一個頁面第一次打開時，會有提示教你那些沒有按鈕的手勢。按${named("tips.next")}看下一個，按${named("tips.skip")}略過這一頁餘下的，按${named("tips.skipAll")}以後哪一頁都不再出現。每個提示只出現一次，新版本加入功能時可能會有新的。`,
          ],
          alt: `概覽上的提示，附有${named("tips.skipAll")}${named("tips.skip")}和${named("tips.next")}`,
        },
      },
    },
    sync: {
      lead: "哪些改動會送到鼓眾廣場，怎樣送，送不成功怎麼辦。",
      sections: {
        what: {
          title: "哪些會改到廣場",
          words: [
            "換裝、稱號、暱稱、最愛歌曲、收藏資料夾和遊戲設定，改的是你在廣場上真正的資料。應用程式是用你的身份登入的，所以同步之前先看清楚。",
            `這些改動只會在你按${named("write.sync")}或者收下禮物時送出。收下禮物會換掉整個收藏資料夾，見「${GUIDE_NAMES.gifts}」。`,
            "應用程式的設定、歌單、搜尋記錄、各種歷史記錄和製成的圖片只留在裝置上。",
          ],
        },
        bar: {
          title: "「重設」和「同步到廣場」",
          words: [
            `可以改廣場資料的頁面，底部都有${named("edit.reset")}和${named("write.sync")}兩個按鈕，改過東西才按得到。`,
            `改動先留在頁面上，按了${named("write.sync")}才一次過送出。同步期間頁面會鎖住。`,
            "同步完成後，頁面顯示的就是廣場上現在的內容。沒有提示就是成功了。",
          ],
        },
        reset: {
          title: "重設和離開頁面",
          words: [
            `${named("edit.reset")}會丟棄頁面上的改動，變回廣場上的樣子。`,
            "轉到其他頁面或者登出，未同步的改動同樣會丟失，而且不會問你。",
          ],
        },
        fails: {
          title: "同步不成功",
          words: [
            "多數是沒有送出，例如沒有網絡，或者遇上廣場維護。改動還在頁面上，稍後再同步一次。",
            "如果是廣場拒絕，廣場會用日文說明原因。原樣再送，廣場還是會拒絕，要換個選擇。",
            "偶然廣場儲存的和你選的不一樣，或者儲存了但還未傳到遊戲。前一種情況，頁面會換成廣場上實際的內容；後一種就到機台看看，沒有變就再設定一次。",
          ],
        },
        unknown: {
          title: NOT_KNOWN,
          words: [
            "改動送出了，卻未能確認結果，或者同步到一半登入失效，這時說不準廣場有沒有儲存。",
            "不要急着再同步。先重新登入或重新整理這一頁，看清楚廣場上現在是甚麼，再決定。",
          ],
        },
      },
    },
    overview: {
      lead: "你在廣場的個人資料，一頁看完。",
      alt: "概覽頁：小咚、名牌、成績面板和各項統計",
      sections: {
        myDon: {
          title: "小咚和名牌",
          words: [
            `小咚可以打開${named("nav.costume")}，名牌可以打開${named("nav.nameTitle")}。這兩頁在選單裏也有。`,
          ],
          phone: "長按小咚或名牌。",
          computer: "按一下小咚或名牌。",
        },
        scorePanel: {
          title: app["panel.art"],
          words: [
            "成績面板統計每種成績排名和每種王冠各有幾張譜面，只計一個難度。",
            `計哪個難度是廣場上的設定，在${named("nav.gameSettings")}的${named("gameSettings.scoresDifficulty")}裏改，改完要同步。`,
          ],
        },
        todaysChange: {
          title: app["settings.todaysChange"],
          words: [
            "數字右上角的小數字，是今天多了或少了幾張。今天重新整理過而且有變化，才會出現。",
            `一天預設由早上 8 時開始，所以在機舖玩到過了午夜，也算同一天。時間在${named("nav.settings")}的${named("settings.dayStart")}裏改，不想看這些小數字就關掉${named("settings.todaysChange")}。`,
            "昨天沒有重新整理的話，小數字由上一次重新整理起計，面板下面會註明日期。",
          ],
        },
        shares: {
          title: "成績排名和王冠的比例",
          words: [
            "兩條彩色的橫條，一條是成績排名，一條是王冠。橫條下面是圖示和百分比，張數要看面板。",
          ],
          phone: "長按圖示可以看名稱。",
          computer: "把游標移到圖示上可以看名稱，移到橫條的某一段上還可以看到張數。",
          alt: "成績排名和王冠的兩條橫條，每一項附有圖示和百分比",
        },
        medals: {
          title: app["medal.heading"],
          words: [
            "這一欄按廣場的樣子顯示，上面是廣場的日文原名，後面是已獲得的枚數。",
            "剛重新整理過才會有這一欄，沒有網絡時看不到。",
          ],
        },
        share: {
          title: SHARING,
          words: [
            "搜尋欄右邊的分享按鈕，把小咚、名牌和成績面板製成一張圖片。在不同的兩天重新整理過成績後，圖片還會加上最近 30 天王冠和成績排名的變化圖。",
            "Rating 和禮物的圖片也是這樣分享。譜面圖打開之後，手機上長按可以儲存或分享，電腦上按右鍵可以儲存或複製。",
          ],
          phone: `iPhone 和 Android 10 或以下會直接彈出系統的分享選單。Android 11 或以上先讓你選${named("snapshot.share")}還是${named("snapshot.save")}，儲存的圖片在「文件」裏的 A Better Taiko Hiroba 資料夾。`,
          computer: `選${named("snapshot.copy")}或${named("snapshot.save")}。`,
        },
      },
    },
    scores: {
      lead: "玩過的每一張譜面，和最好的成績。",
      alt: "成績頁：一行一張譜面，右邊是王冠、成績排名和星級",
      sections: {
        read: {
          title: "重新整理成績",
          words: [
            `成績存在裝置上，你重新整理才會變，只登入是不會載入的。在這一頁、${named("nav.rating")}或${named("nav.knowYourself")}重新整理都可以，在一首歌的詳情裏可以只重新整理這一首。`,
            "第一次會載入全部，要等幾分鐘。之後每次只載入上次重新整理之後玩過的譜面。",
            "中途斷了就再重新整理一次，已載入的都會保留。",
            `成績看來不對時，可以把全部成績從頭載入一次，見「${GUIDE_NAMES.help}」的「${LONG_HOLD}」。`,
          ],
        },
        filters: {
          title: "搜尋和篩選",
          words: [
            "在搜尋欄輸入歌名的一部分，哪種語言的歌名都可以。歌名會按你選的語言顯示，taiko.wiki 沒有這種語言的，就用日文原名。",
            `${named("picker.difficulty")}${named("picker.stars")}${named("picker.genre")}都可以同時選幾項，不選就是不限。按星級篩選時，taiko.wiki 上沒有星級的譜面不會顯示。`,
            `剛打開時，難度已經選了${named("nav.settings")}裏的${named("settings.shownDifficulty")}；選的是魔王，魔王(裏)也計在內。離開這一頁，搜尋、篩選和排序都會還原。`,
          ],
          phone: `這一行篩選可以左右滑，${named("scores.sort")}也在裏面。`,
          alt: "手機上展開了的難度篩選",
        },
        sort: {
          title: app["scores.sort"],
          words: [
            `預設按${app["scores.sort.recent"]}排，想換另一個預設，到${named("nav.settings")}的${named("settings.startingSort")}裏選。`,
          ],
          alt: "展開了的排序選單",
        },
        details: {
          title: "譜面詳情",
          words: [
            `按一行會打開這張譜面的詳情，裏面多了${app["scores.ranking"]}和各種次數，有些譜面還有每個區間的成績。`,
            `頂部的按鈕轉到這首歌的其他難度，底部的${named("details.song")}和${named("nav.scores")}是兩個分頁。`,
            "最後一行的時間是這些成績重新整理的時間，不是你玩的時間。",
          ],
          phone: "左右滑也可以切換分頁。向下拉，只重新整理這一首歌。",
          computer: "按頂部的箭頭，只重新整理這一首歌。",
          alt: "手機上的譜面詳情，顯示的是成績分頁",
        },
        overTime: {
          title: app["scores.overTime"],
          words: [
            `每次重新整理發現一張譜面的成績變了，就會記下來。記了兩次，詳情裏就會畫出${named("scores.overTime")}，按圖上的點可以看那一次的分數和判定數。`,
            "圖上的日期是重新整理的日子，不是玩的日子，所以玩完記得重新整理。",
          ],
        },
        removed: {
          title: "已移除的歌",
          words: [
            `從遊戲中移除的歌，廣場不會再列出。這些歌仍然留在列表裏，標着${named("scores.removed")}，成績是最後一次載入的，但不能打開詳情，也不能加入歌單。`,
          ],
        },
        addToSet: {
          title: "把歌加入歌單",
          words: [
            `已經有這首歌的歌單和放滿 30 首的歌單不能選。歌單有甚麼用，見${named("nav.favorites")}。`,
          ],
          steps: [
            `打開這一行的選單，選${named("history.addToSet")}。`,
            `選一個歌單，或者選${named("favorites.newSet")}並起個名稱。`,
          ],
          phone: "長按一行，打開選單。",
          computer: "在一行上按右鍵，打開選單。",
        },
      },
    },
    rating: {
      lead: "按 OurTaiko 的公式，用裝置上的成績計算 Rating 和六項能力。",
      alt: "Rating 頁：Rating、六項能力的雷達圖和計入的譜面",
      sections: {
        needs: {
          title: "先要有甚麼",
          words: [
            `Rating 是用裝置上的成績計算的，所以先要重新整理成績，見${named("nav.scores")}。`,
            "還要上網載入一次 OurTaiko 的定數表，之後沒有網絡也可以計算。如果頁面上計不出 Rating，上網後再重新整理一次。",
          ],
        },
        versions: {
          title: "V1 和 V2",
          words: [
            "OurTaiko 有兩種 Rating。V1 只計魔王和魔王(裏)，V2 連困難也計。",
            `六項能力之中，V1 有${app["rating.figure.power"]}，V2 換成${app["rating.figure.burst"]}，其餘五項相同。`,
            `在頁面頂部切換，離開這一頁就會變回預設的那一版。預設哪一版在${named("nav.settings")}的${named("settings.startingRating")}裏選，${named("nav.knowYourself")}也跟隨這個設定。`,
          ],
          alt: "切換到 V2 的 Rating 頁",
        },
        formula: {
          title: "單曲 Rating 怎樣計",
          words: [
            "單曲 Rating 看定數和你打出的精度。定數是 OurTaiko 為譜面定的難易程度。",
            "計精度時，每個良算一個，每個可算半個，再除以音符總數，不可和連打不計。",
            "精度不到 75% 就沒有 Rating。OurTaiko 的定數表沒有收錄的譜面，同樣沒有 Rating。",
          ],
        },
        counted: {
          title: `${app["rating.best"]}和${app["rating.next"]}`,
          words: [
            `Rating 和六項能力取自單曲 Rating 最高的 20 首，即是${named("rating.best")}。排在後面的 20 首是${named("rating.next")}。`,
            "每行開頭依次是單曲 Rating、定數和精度。按一行可以打開譜面詳情。",
          ],
          alt: `${app["rating.best"]}：每行開頭是 Rating、定數和精度`,
        },
        records: {
          title: "以前的記錄",
          words: [
            `重新整理成績後 Rating 變了，就會留下一個記錄。有了兩個，${named("rating.overTime")}會畫成一條線，下面有一個滑桿。`,
            `把滑桿拖到以前的某個記錄，整頁會變回當時的樣子，並顯示比前一個記錄變了多少。${named("rating.cameIn")}是那次新進入這個列表的，${named("rating.wentOut")}是跌到候補的，其餘的標着單曲 Rating 的升跌。`,
            "這條線較早的一段是推算出來的，畫成虛線。",
          ],
        },
        share: {
          title: "分享 Rating",
          words: [
            "右上角的分享按鈕把 Rating、六項能力和兩個列表製成一張圖片。圖片永遠是最新的 Rating，無論滑桿停在哪裏。",
          ],
          phone: `${named("snapshot.share")}，Android 11 或以上還可以選${named("snapshot.save")}。`,
          computer: `${named("snapshot.copy")}或${named("snapshot.save")}。`,
        },
      },
    },
    knowYourself: {
      lead: "從成績看看自己的水平，以及接下來玩甚麼。",
      alt: "自我認知：一張張卡片，各有一個結論",
      sections: {
        how: {
          title: "怎樣用",
          words: [
            `這一頁是根據裝置上的成績計算的，所以先要重新整理成績，見${named("nav.scores")}。`,
            `每次看一個難度，在頂部選；剛打開時是${named("nav.settings")}裏的${named("settings.shownDifficulty")}。每張卡片有一個結論，按下去可以看細節。`,
          ],
        },
        ladder: {
          title: app["know.ladder"],
          words: [
            "每個星級一條，畫出通關、全連段、全良各有幾張，還有玩過但未通關的和未玩過的。",
            "卡住的星級，是玩過 5 張或以上、通關卻不到一半的星級之中最低的一個。",
            `按一個星級，會列出裏面還未通關的譜面，和你常通關的星級越接近，排得越前。可以用${named("know.never")}和${named("know.tried")}縮窄範圍。`,
          ],
          alt: `展開了的${named("know.ladder")}卡片，每個星級一條`,
        },
        ranks: {
          title: app["panel.ranks"],
          words: [
            "每個星級一條，畫出你玩過的譜面各取得甚麼成績排名。卡片上的結論，是你有一半譜面達到的成績排名。",
          ],
        },
        bands: {
          title: `${app["know.perSecond"]}和 ${app["know.bpm"]}`,
          words: [
            `兩張卡片把譜面按每秒打數和 BPM 分成不同範圍，中途變速的歌自成一組，叫${named("know.changing")}。`,
            "獎盃標在你高分譜面最多的範圍，也就是你最擅長的。一個範圍要玩過 10 張才會計算在內。",
            "按一個範圍，會列出裏面還未通關的譜面。",
          ],
          alt: `展開了的${named("know.perSecond")}卡片，最擅長的範圍上有獎盃`,
        },
        near: {
          title: `${app["know.almost.fullCombo"]}、${app["know.almost.donderful"]}`,
          words: [
            `${named("know.almost.fullCombo")}列出已經通關、最高分那一次只有幾個不可的譜面。${named("know.almost.donderful")}列出已經全連段、只有幾個可的譜面。差得最少的排最前，每行寫着還差幾個。`,
          ],
        },
        suggest: {
          title: "接下來玩甚麼",
          words: [
            `${named("know.suggest.harder")}是還未通關、定數比你的水平高一點的譜面。你的水平，按計入 Rating 的那 20 首的定數來定。`,
            `${named("know.suggest.comfort")}是已經通關、按你平時的精度再玩一次就會計入 Rating 的譜面，每行寫着現在的和需要的精度。有 Rating 的譜面滿 20 張才有這張卡片。`,
            `${named("know.suggest.joy")}是速度和密度與你平時玩的差不多的譜面，玩得少的排在前面。取消剔選${named("know.showNever")}，就只剩下玩過的。`,
            `頭兩張卡片跟隨${named("nav.settings")}裏的${named("settings.startingRating")}，那一版不計的難度就沒有推薦。`,
          ],
          alt: "手機上的推薦譜面，每行可以剔選",
        },
        addToSet: {
          title: "把歌加入歌單",
          words: [
            `歌單放不下時只會加入放得下的那幾首，選歌單時會寫着可以加幾首。歌單怎樣用，見${named("nav.favorites")}。`,
          ],
          steps: [
            "打開一張卡片；卡片裏分成幾行的，再按其中一行，就會看到譜面列表。",
            `剔選想要的譜面，按${named("know.addTicked")}。旁邊的按鈕會直接加入列表最前面的幾首。`,
            `選一個歌單，或者選${named("favorites.newSet")}。`,
          ],
        },
        overTime: {
          title: "遊玩次數、王冠和成績排名的變化",
          words: [
            "這三張卡片要在不同的兩天重新整理過成績，而且期間有變化，才畫得出圖，一天一個點。",
          ],
        },
      },
    },
    costume: {
      lead: "替小咚換裝、選顏色。",
      alt: "換裝頁：小咚的預覽、顏色和道具",
      sections: {
        items: {
          title: "換一個部位",
          words: [
            `按一個部位，再選顏色或道具，列出來的只有你已經擁有的。道具部位的第一格${named("costume.remove")}是把這個部位的道具脫下。`,
            `${app["costume.part.costume1"]}和${app["costume.part.costume2"]}、${app["costume.part.costume3"]}、${app["costume.part.costume4"]}、${app["costume.part.costume5"]}不能同時穿，換上一邊，另一邊即時就會脫下。`,
            "預覽是廣場畫的，要上網。沒有網絡時看不到預覽，選了的照樣有效。",
            `按了${named("write.sync")}才真正換上，見「${GUIDE_NAMES.sync}」。`,
          ],
          alt: `手機上${named("costume.part.costume2")}的道具，第一格是${named("costume.remove")}`,
        },
        history: {
          title: "穿回以前的換裝",
          words: [
            `${named("costume.history")}留着由這部裝置同步過的換裝，最多 30 套。選一套，這套換裝就會放到頁面上，按了${named("write.sync")}才算穿上。`,
          ],
        },
        missing: {
          title: "道具圖沒有顯示",
          words: [
            `道具圖未能載入的格子會顯示編號，照樣可以選。想補回圖片，在這一頁${LONG_HOLD}，做法在「${GUIDE_NAMES.help}」裏。`,
          ],
        },
      },
    },
    nameTitle: {
      lead: "換名牌上的稱號，改暱稱。",
      alt: "暱稱與稱號頁：名牌、稱號列表和暱稱",
      sections: {
        title: {
          title: app["title.heading"],
          words: [
            "列表裏只有你已經擁有的稱號，在這裏不能把稱號除下。",
            "如果現在用的稱號不在列表裏，多半是在廣場上組合出來的。換掉之後不能在應用程式裏選回來，只可以到廣場的網站更換。",
            `有幾個稱號同名時，這幾個都會標着${named("title.current")}，選其中哪一個都等於沒有改。`,
          ],
          steps: [
            `按${named("title.heading")}輸入欄，列表由廣場載入，要上網。`,
            "輸入幾個字縮窄範圍。",
            `選一個，按${named("write.sync")}。`,
          ],
          alt: "名牌下面展開了的稱號列表",
        },
        nickname: {
          title: app["name.heading"],
          words: [
            "暱稱最多 10 個字，廣場要求不要用真實姓名或其他個人資料。",
            `在輸入欄按 Enter，和按${named("write.sync")}一樣。`,
            "廣場有時會暫停更改暱稱，這時輸入欄會鎖住，稱號照樣可以改。",
          ],
        },
        both: {
          title: "兩樣一起改",
          words: [
            `按一次${named("write.sync")}，先送出稱號，再送出暱稱。如果稱號不成功，暱稱就不會送出，要再按一次。`,
          ],
        },
      },
    },
    favorites: {
      lead: "最愛歌曲只有一首，收藏資料夾是廣場上那 30 首，歌單則存在裝置上，想開多少個都可以。",
      alt: "收藏頁：最愛歌曲和收藏資料夾裏的歌",
      sections: {
        song: {
          title: app["favorites.song.heading"],
          words: [
            `按${named("favorites.song.change")}打開選歌列表。有裏譜面的歌會多列一次，選那一行就是指定裏譜面。`,
            `在${named("favorites.current")}那一頁，${named("write.sync")}送出的只有這一首。`,
          ],
        },
        folder: {
          title: "收藏資料夾",
          words: [
            "收藏資料夾在廣場上，最多 30 首，機台上看到的就是這個資料夾。",
            "資料夾不能逐首改，只可以整個換掉，換成一個歌單、以前的資料夾，或者一份禮物。",
            `${named("favorites.saveToSet")}把資料夾裏的歌存成一個新歌單。選現有的歌單也可以，不過那個歌單原有的歌會換掉。`,
          ],
          alt: `${named("favorites.folder.heading")}卡片，上面有${named("favorites.saveToSet")}`,
        },
        sets: {
          title: app["favorites.sets"],
          words: [
            "歌單是存在這部裝置上的一批歌，最多 30 首，名稱自己起。例如一個用來練習，一個留待朋友來玩時用。",
            `歌單列表最上面的${named("favorites.current")}，會回到收藏資料夾和最愛歌曲那一頁。和收藏資料夾一模一樣的歌單有剔號。刪除歌單不會影響收藏資料夾。`,
          ],
          phone:
            "由螢幕右邊向左滑打開歌單列表。長按一個歌單可以重新命名或刪除，長按再拖動可以調整歌單的次序。",
          computer: `按頁面右上角的${named("favorites.sets")}圖示。在歌單上按右鍵可以重新命名或刪除，拖動旁邊的把手可以調整次序。`,
          alt: "手機上的歌單列表",
        },
        edit: {
          title: "為歌單加歌、排次序",
          words: ["編輯歌單只會改裝置上的東西，與廣場無關。"],
          steps: [
            `打開歌單，按${named("favorites.edit")}。`,
            `按${named("favorites.addSongs")}，在選歌列表裏剔選。想拿走哪一首，按那一行上的按鈕。`,
            "把歌拖成你想要的次序。",
            `按${named("favorites.saveSet")}。`,
          ],
          phone: "長按一首歌再拖動。",
          computer: "拖動歌曲旁邊的把手。",
        },
        picker: {
          title: "在選歌列表裏找歌",
          words: [
            "新歌排在最前，可以搜尋歌名，也可以按分類、難度和星級篩選。",
            "選最愛歌曲和為歌單加歌時，列出來的只有廣場容許你收藏的歌。製作禮物時所有歌都在。",
          ],
        },
        swap: {
          title: "把歌單換進收藏資料夾",
          words: [
            `打開歌單，按${named("write.sync")}，歌單裏的歌連同次序就會換掉整個收藏資料夾。換下來的資料夾會放進歷史記錄。`,
            "歌單是空的、正在編輯，或者已經和收藏資料夾一樣時，沒有東西可以同步。",
          ],
        },
        history: {
          title: "換回以前的收藏資料夾",
          words: [
            `${named("favorites.history")}在${named("favorites.current")}那一頁，留着這部裝置上換下來的收藏資料夾，最多 30 個。`,
            `想換回去，打開其中一個，按${named("favorites.history.putBack")}，裏面的歌就會放到頁面上，再按${named("write.sync")}。也可以按${named("favorites.history.saveAsSet")}先留起來。`,
          ],
        },
        gifts: {
          title: "把歌送給別人",
          words: [
            `禮物圖示也在${named("favorites.current")}那一頁，做法見「${GUIDE_NAMES.gifts}」。`,
          ],
        },
      },
    },
    gameSettings: {
      lead: `廣場自己的遊戲設定頁有的，這裏全部都有。改完按${named("write.sync")}。`,
      alt: "遊戲設定頁：個人資料、成績面板和預設演奏選項",
      sections: {
        how: {
          title: "幾點要說明的",
          words: [
            `${named("gameSettings.tone")}裏的名稱是廣場的日文原名。`,
            `${named("gameSettings.scoresDifficulty")}決定概覽的成績面板統計哪個難度。`,
          ],
        },
        byDifficulty: {
          title: app["gameSettings.byDifficulty"],
          words: [
            `這一組用來預先設定遊戲裏的${named("gameSettings.byDifficulty")}資料夾。選${named("gameSettings.eachTime")}，遊戲每次都會問你。`,
          ],
        },
        songSelect: {
          title: app["gameSettings.doubleCharts"],
          words: [
            "決定遊戲裏顯示還是隱藏雙打譜面。如果你參加了有雙打譜面的比賽或挑戰書，廣場會鎖住這一項，結束之後才可以改。",
          ],
        },
      },
    },
    settings: {
      lead: "應用程式自己的設定，只存在這部裝置上，不會送到廣場。",
      alt: "設定頁：語言、外觀和帳戶",
      sections: {
        language: {
          title: app["settings.language"],
          words: [
            "換語言只會換應用程式自己的文字。廣場的資料不會翻譯，例如暱稱、稱號，以及廣場拒絕改動時給的原因。",
          ],
        },
        defaults: {
          title: "預設選項",
          words: [
            `${named("settings.shownDifficulty")}決定每首歌最前面顯示哪個難度的星級，${named("nav.scores")}${named("nav.knowYourself")}和歌曲詳情打開時也用這個難度。`,
            `${named("settings.todaysChange")}用來開關成績面板上的小數字，${named("settings.dayStart")}不改的話是早上 8 時。`,
            `${named("settings.startingRating")}選 V1 或 V2，${named("nav.knowYourself")}也按這一版推薦。`,
          ],
          alt: "設定裏的歌曲難度、概覽、成績和 Rating",
        },
        chartSource: {
          title: CHART_SOURCE,
          words: [
            `${app["settings.chartSource.cdn"]} 是預先畫好的圖，最快，預設用這個。${app["settings.chartSource.tja"]} 在裝置上用譜面檔案即場繪製。${app["settings.chartSource.wiki"]} 顯示那個網站上的圖。`,
            "所選的來源沒有某張譜面的圖時，會顯示 taiko.wiki 的。",
          ],
          alt: "設定裏的歌曲資料：譜面圖的選項和資料來源列表",
        },
        account: {
          title: "帳戶和登出",
          words: [
            `按${named("signOut.action")}會直接登出，不會問你。`,
            "登出後，成績、各種歷史記錄、圖片、歌單和設定都仍然留在裝置上，清除的只有上次的個人資料。",
          ],
        },
        updates: {
          title: app["settings.updates"],
          words: [
            `有新版本時會提醒一次。按${named("update.download")}會用瀏覽器打開那個版本的頁面，要你自己安裝。`,
          ],
        },
        sources: {
          title: "歌曲資料的來源",
          words: [
            "歌曲列表、中文歌名、定數和譜面圖各有來源，頁面上逐一列出。譜面檔案本身不會儲存，留下的只有音符數和畫好的圖。",
          ],
        },
      },
    },
    songSearch: {
      lead: "輸入歌名的一部分，遊戲裏哪首歌都找得到。",
      sections: {
        open: {
          title: "找歌",
          words: [
            `搜尋欄在${named("nav.overview")}的頂部，按一下或者直接打字。歌名的任何一段都可以搜尋，日文、英文、中文、羅馬字都可以。`,
            "如果找到的是一首歌的另一個名稱，那個名稱也會一併顯示。按一個結果打開歌曲詳情。",
            "按搜尋欄裏的箭頭、按 Esc 或返回，就會關閉搜尋。",
          ],
          alt: "手機上的歌曲搜尋",
        },
        recent: {
          title: "最近的搜尋",
          words: [
            "還未打字時，會列出最近搜尋過的 10 個，按一個再搜尋一次，按旁邊的交叉可以刪除。只有打開過歌曲或者按了 Enter 的搜尋才會記下來。",
          ],
        },
        newSong: {
          title: "找不到新歌",
          words: [
            `裝置上的歌曲列表可能比這首歌舊。開着搜尋${LONG_HOLD}，把列表重新載入一次，完成後視窗底部會有一行提示。`,
          ],
          phone: "向下拉住不放 6 秒。",
          computer: `按住${named("profile.readAgain")}箭頭 6 秒。`,
          alt: "甚麼都找不到的搜尋，下面是重新載入歌曲列表的方法",
        },
      },
    },
    songDetails: {
      lead: "一首歌的譜面、BPM、密度和譜面圖，還有你在這首歌的成績。",
      sections: {
        open: {
          title: "打開一首歌",
          words: [
            `在搜尋結果、${app["nav.scores"]}、${app["nav.rating"]}、${app["nav.knowYourself"]}和${app["nav.favorites"]}裏按一首歌或一張譜面，打開的都是這一頁。`,
            `裏面有${named("details.song")}和${named("nav.scores")}兩個分頁。`,
          ],
          phone: "左右滑切換分頁。",
          computer: "按視窗底部的分頁。",
        },
        difficulties: {
          title: "選譜面",
          words: [
            `用頂部的按鈕選這首歌的譜面，兩個分頁都會跟着換。剛打開時是你按進來的那張；如果按的是一首歌，就是${named("nav.settings")}裏的${named("settings.shownDifficulty")}。`,
          ],
          alt: "手機上的歌曲詳情：難度按鈕、BPM 和最大連段",
        },
        facts: {
          title: "BPM、連段和密度",
          words: [
            `${named("details.density")}畫出整首歌每一秒有多少個音符，並標出最高的位置。有些譜面沒有這張圖。`,
            "有分歧的譜面，每個分歧一條線。",
          ],
        },
        pictures: {
          title: app["settings.chartSource"],
          words: [
            `譜面圖的來源在${named("nav.settings")}裏選。`,
            "即場繪製的圖會畫出每個分歧。有些圖可能和機台上的譜面不符，圖下面會註明。",
            `按一下會全螢幕打開，可以放大。儲存和分享見${named("nav.overview")}的「${SHARING}」。`,
          ],
          alt: "手機上全螢幕打開的譜面圖",
        },
        scores: {
          title: `${named("nav.scores")}分頁`,
          words: [
            `你在所選譜面的成績，和在${named("nav.scores")}頁按一行看到的一樣。歌曲列表還未有的新歌，也照樣有這個分頁。`,
          ],
        },
        readAgain: {
          title: "重新整理一首歌",
          words: [
            `在${named("details.song")}分頁重新整理，重新載入的是這張譜面的密度。在${named("nav.scores")}分頁重新整理，是這首歌的成績。`,
            `在${named("details.song")}分頁${LONG_HOLD}，整首歌連譜面圖都會重新載入。`,
          ],
          phone: "兩個分頁都可以向下拉。",
          computer: "按視窗頂部的箭頭。",
        },
      },
    },
    gifts: {
      lead: "把最多 4 首歌製成一張有 QR code 的圖片，送給其他玩家；也可以收下別人送的。",
      sections: {
        what: {
          title: "禮物是甚麼",
          words: [
            "禮物是一張有 QR code 的圖片，裏面是你選的歌。對方要安裝了這個應用程式並已登入，才可以掃描。",
            "收下禮物，對方的整個收藏資料夾會換成禮物裏的歌。送之前先跟對方說一聲。",
          ],
        },
        make: {
          title: "製作禮物",
          words: ["未分享就離開，做到一半的禮物不會保留。"],
          steps: [
            `在${named("nav.favorites")}頁的${named("favorites.current")}按禮物圖示。`,
            "想加標題就加，最多 20 個字。",
            `按${named("favorites.addSongs")}，最多剔選 4 首，甚麼歌都可以送。排次序、拿走歌曲，做法和歌單一樣。`,
            `選${named("gift.shown")}或${named("gift.mystery")}。神秘禮物的圖片上只寫有幾首歌。`,
          ],
          phone: "按返回就會離開。",
          computer: "打開其他頁面就會離開。",
          alt: "手機上的新禮物：標題、歌曲和預覽",
        },
        share: {
          title: "把禮物送出去",
          words: [
            `禮物裏有歌，頂部的分享按鈕才按得到。之後和分享其他圖片一樣，見${named("nav.overview")}的「${SHARING}」。`,
          ],
        },
        scan: {
          title: app["scan.button"],
          words: [`${named("scan.button")}按鈕在選單裏應用程式名稱的旁邊，登入後才有。`],
          phone: `把相機對準 QR code，按一下螢幕對焦。也可以按${named("scan.pick")}，用儲存了的禮物圖片。`,
          computer: "會彈出系統的檔案選擇視窗，選禮物的圖片。",
          alt: `掃描畫面對準禮物的 QR code，下方有${named("scan.pick")}按鈕`,
        },
        accept: {
          title: "收下禮物",
          words: [
            `按${named("gift.accept")}，廣場上的整個收藏資料夾會即時換成禮物裏的歌，不用再同步。原有的收藏資料夾在${named("nav.favorites")}頁的${named("favorites.history")}裏，可以換回來。`,
            "禮物裏如果有廣場不容許你收藏的歌，就不能收下，收藏資料夾也不會變。",
          ],
          alt: `收到的禮物：誰送的、有哪些歌，以及${named("favorites.delete.cancel")}和${named("gift.accept")}`,
        },
      },
    },
    pipelines: {
      lead: "看看現在正在載入甚麼、送出甚麼，之前的結果怎樣。",
      alt: "管線頁：幾張卡片，顯示進行中的、排隊中的和已經結束的",
      sections: {
        what: {
          title: "有甚麼用",
          words: [
            "大部分玩家都用不着這一頁。這裏只列出正在載入和送出的東西，甚麼都不能改。",
            "重新整理好像卡住時，來這裏看看是在進行還是在排隊。有東西失敗了，就按那一項，裏面的錯誤代碼回報問題時用得着。",
          ],
        },
        open: {
          title: `打開${named("nav.pipelines")}頁`,
          phone: "選單開着時再向右滑一次，向左滑就返回。",
          computer: "按選單底部左邊的小箭頭。再按一次，或者選一個頁面，就會返回。",
        },
      },
    },
    help: {
      lead: "出了問題怎麼辦，資料存在哪裏，怎樣回報。",
      sections: {
        cantSignIn: {
          title: CANNOT_SIGN_IN,
          words: [
            "Google 不容許在應用程式內登入，所以平時用 Google 登入的人，在這裏登入不了。方法是在瀏覽器打開廣場，為萬代南夢宮 ID 加上電郵地址和密碼，以後在應用程式用電郵地址和密碼登入。只需要做一次。",
            "如果是登入到一半、未選卡片就停了，請重新登入並選擇卡片。其他情況再試一次。",
          ],
        },
        signedOut: {
          title: "突然回到登入畫面",
          words: [
            "登入有時會自己失效，這時會回到登入畫面。裝置上的資料都還在，重新登入就可以。",
            `如果剛好在同步時發生，請看「${GUIDE_NAMES.sync}」的「${NOT_KNOWN}」。`,
          ],
        },
        noNewScores: {
          title: "剛玩的成績沒有出現",
          words: [
            `機台上的遊玩資料要先由廣場取回，每次重新整理都會請廣場這樣做。所以玩完到${named("nav.scores")}頁重新整理一次就有。`,
            "仍然有缺的話，把全部成績從頭載入一次，做法在下一節。",
          ],
        },
        hold: {
          title: LONG_HOLD,
          words: [
            "普通的重新整理解決不了的幾件事，就用這個手勢。按住時有個圓圈慢慢填滿。",
            `廣場的圖片不對或者沒有顯示時，在那一頁做，${named("nav.overview")}${named("nav.costume")}和${named("nav.nameTitle")}都可以，圖片會重新下載。`,
            `成績不對或者不齊全時，在${named("nav.scores")}頁做，全部成績會從頭載入，要等幾分鐘。`,
            "找不到新歌時開着搜尋做，歌曲詳情不對時在歌曲詳情裏做。在其他頁面做，和普通的重新整理沒有分別。",
          ],
          phone: "把頁面向下拉，拉住不放 6 秒。",
          computer: `按住${named("profile.readAgain")}箭頭不放 6 秒。`,
        },
        readFailed: {
          title: "重新整理失敗或者中途斷了",
          words: [
            "先看網絡。網絡沒有問題，多半是廣場那邊慢或者出錯，等一會再重新整理。",
            "如果提示說廣場可能改版了，請更新應用程式。沒有新版本，就帶同錯誤代碼去回報。",
            `一打開就沒有網絡的情況，見「${GUIDE_NAMES.start}」的「${NO_SIGNAL}」。`,
          ],
          alt: "概覽上一次失敗的重新整理：原因，下面是上次的個人資料",
        },
        maintenance: {
          title: "廣場每天的維護",
          words: [
            "廣場每天日本時間 05:00 至 07:00 維護。這兩小時內重新整理和同步都送不出去，裝置上的資料照樣看得到。",
          ],
        },
        crash: {
          title: "應用程式出錯",
          words: [
            `某一頁出錯，就換一頁或者重新啟動應用程式。如果整個視窗都出錯，按${named("crash.reload")}。電腦上連啟動也不行的話，請重新安裝。`,
            "出錯時附帶的錯誤代碼，回報時用得着。",
          ],
        },
        data: {
          title: "資料存在哪裏",
          words: [
            "你在廣場的資料，只會在你的裝置和鼓眾廣場之間傳送。另外還會從其他網站取得公開的歌曲資料，你的資料不會送到那些網站。",
            "登入狀態、成績、歷史記錄、歌單、設定和圖片都存在裝置上。Android 上這些資料不會放進系統備份，換手機時帶不走。",
          ],
        },
        kept: {
          title: "更新和刪除應用程式",
          words: [
            "新版本直接安裝在舊版本上面，資料都會保留。iPhone 上用同一個 Apple 帳戶簽署新的 IPA，再覆蓋安裝。",
            "刪除應用程式，存在這部裝置上的資料也會一併刪除，廣場上甚麼都不會變。",
          ],
        },
        report: {
          title: "回報問題",
          words: [
            `到這個項目的 GitHub 頁面開 Issue，${named("nav.settings")}裏 ${app["settings.github"]} 那一行可以打開。`,
            "寫清楚你做了甚麼、以為會怎樣、實際怎樣，附上版本號和錯誤代碼。錯誤代碼不包含你頁面上的內容。千萬不要貼出你的密碼。",
          ],
        },
      },
    },
  },
};
