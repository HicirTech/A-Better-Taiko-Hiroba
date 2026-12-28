import { zhHans as app } from "../messages/zh-Hans";
import type { PlainMessageKey } from "../types";
import type { SiteWords } from "./types";

/** A button, page or setting of the app, as the app itself names it. */
const named = (key: PlainMessageKey): string => `「${app[key]}」`;

const GUIDE_NAMES = {
  start: "开始使用",
  sync: app["write.sync"],
  songSearch: app["picker.search"],
  songDetails: app["details.song"],
  gifts: "礼物和二维码",
  pipelines: app["nav.pipelines"],
  help: "常见问题",
};

/** Sections other guides send the reader to, by their titles. */
const FIRST_LOAD = "登录后先加载什么";
const NO_SIGNAL = "没信号的时候";
const NOT_KNOWN = "不知道存没存上";
const SHARING = "分享、保存和复制图片";
const CHART_SOURCE = "谱面图的来源";
const LONG_HOLD = "长按刷新 6 秒";
const CANNOT_SIGN_IN = "登录不上";

export const zhHans: SiteWords = {
  title: "A Better Taiko Hiroba：更好用的鼓众广场",
  about:
    "非官方的鼓众广场（ドンだーひろば）应用，免费开源。查成绩、看 Rating、换装、管收藏，Windows、macOS、安卓和 iPhone 都能用。",
  menu: "主菜单",
  language: "语言",
  guides: "使用说明",
  search: "搜索歌曲或使用说明",
  results: "搜索结果",
  songs: "歌曲",
  readingSongs: app["picker.loading"],
  songsFailed: "歌曲列表没加载出来。看看网络，再搜一次。",
  nothingFound: "没找到。换个写法试试。",
  left: app["scores.removed"],
  headline: "更好用的鼓众广场",
  lead: "在机厅掏出手机，就能查成绩、换装、找歌。一打开先显示上次的内容，信号差也照样能看。",
  download: "下载",
  downloadFor: {
    windows: "下载 Windows 版",
    mac: "下载 macOS 版",
    android: "下载安卓版",
    ios: "在 iPhone 上使用",
  },
  latest: (version, date) => `免费开源。最新版本 ${version}，${date}发布。`,
  overviewOnPc: "电脑上的概览页：小咚、名牌、成绩面板和各项统计",
  overviewOnPhone: "手机上的概览页",
  features: {
    offline: {
      title: "没信号也能用",
      words:
        "个人资料、成绩和 Rating 都存在设备里，是上次加载的样子。机厅信号再差，哪怕完全没信号，也是一打开就能看。加载新成绩、把改动同步到广场要联网，等有网了你再动手。",
      alt: "成绩页：存在设备上的谱面，每行带王冠、成绩排名和星级",
    },
    search: {
      title: "哪种语言都能搜歌",
      words:
        "输入歌名的一部分就行，日文、英文、中文、罗马字都认。搜到的每首歌会列出 BPM 和星级，点开还能看谱面图、密度和自己的成绩。",
      alt: "搜歌：输入几个字后搜到的歌",
    },
    sets: {
      title: "收藏不止一套",
      words:
        "广场的收藏夹只有一个，最多 30 首。在这里，歌单想建多少就建多少，都存在设备上；开打前同步一次，整个收藏夹就换成你选的那份歌单。",
      alt: "收藏页：存在设备上的歌单",
    },
    suggest: {
      title: "按你的水平推荐谱面",
      words:
        "全看你自己的成绩来挑：比你水平稍高的，已经通关、差一点就能计入 Rating 的，还有速度和密度跟你平时打的差不多的。",
      alt: "自我认知：推荐的谱面，比玩家的水平稍高",
    },
  },
  downloadVersion: (version) => `下载 ${version}`,
  needs: {
    windows: "64 位",
    mac: "按 Mac 的处理器选",
    android: "安卓 8 及以上",
    ios: "iOS 17.5 及以上，用电脑和自己的 Apple 账号安装",
  },
  systems: { windows: "Windows", mac: "macOS", android: "安卓", ios: "iPhone、iPad" },
  files: {
    setup: "安装包",
    portable: "免安装 zip",
    arm: "Apple 芯片",
    intel: "Intel",
    apk: "下载 APK",
    ipa: "下载 IPA",
  },
  web: {
    title: "在 iPhone 和 iPad 上安装",
    soon: "能直接在已登录的鼓众广场页面里运行的网页版正在做，现在还用不了。",
    now: "现在要用自己的 Apple 账号给 IPA 签名，免费账号就行，但得有一台电脑。免费账号的签名只管 7 天，到期照下面的步骤再来一遍。用同一个 Apple 账号覆盖安装，应用里的数据都还在。",
    steps: [
      "下载上面的 IPA。",
      "在电脑上安装 Sideloadly。Windows 还要装 iTunes 和 iCloud，两个都从 Apple 官网下载。",
      "用数据线把 iPhone 连上电脑，解锁后点「信任」。",
      "把 IPA 拖进 Sideloadly，填好 Apple ID，点 Start。",
      "在 iPhone 的「设置 > 隐私与安全性」里打开「开发者模式」。",
      "在「设置 > 通用 > VPN与设备管理」里信任你的 Apple ID。",
    ],
    sideloadly: "下载 Sideloadly",
  },
  notes: "更新日志",
  olderNotes: "更早的版本",
  songTitle: app["details.song"],
  songAbout: "太鼓之达人歌曲的星级、BPM、最大连段、谱面图和密度。",
  readingSong: "正在加载歌曲…",
  songFailed: "这首歌没加载出来。看看网络，再刷新页面。",
  noSong: "在上方搜索栏输入歌名，就能找到歌曲。",
  gone: app["scores.removed"],
  difficulty: app["picker.difficulty"],
  maxCombo: "最大连段",
  length: "时长",
  branches: "谱面分歧",
  yes: "有",
  no: "无",
  retry: "重试",
  pictureFrom: (site) => `谱面图来自${site}`,
  chartPicture: (name, difficulty) => `${name}（${difficulty}）的谱面图`,
  unofficial:
    "这不是官方应用，和万代南梦宫娱乐没有关系。太鼓之达人和鼓众广场（ドンだーひろば）归万代南梦宫娱乐所有。",
  sources: "歌曲和谱面数据来自：",
  licence: "源代码按 MIT 许可证开源。",
  privacy: "你在广场的数据，只在你的设备和鼓众广场之间传。",
  analytics: "网站用 Cloudflare 的匿名访问统计，不用 cookie。",
  onPhone: "手机上",
  onComputer: "电脑上",
  guideGroups: { first: "入门", pages: "各个页面", features: "功能" },
  guideNames: GUIDE_NAMES,
  guide: {
    start: {
      lead: "用万代南梦宫 ID 登录，再看看菜单和刷新怎么用。",
      sections: {
        signIn: {
          title: "登录",
          words: [
            `登录一次就一直有效，直到你在${named("nav.settings")}里退出，或者登录失效。下次打开应用会回到上次那一页，先显示上次的资料，新的随后加载。`,
            `中途不想登了，点${named("signIn.cancel")}，或者直接把登录页关掉。`,
            `如果你平时用 Google 登录，先看「${GUIDE_NAMES.help}」里的「${CANNOT_SIGN_IN}」。`,
          ],
          steps: [
            `点${named("signIn.action")}。`,
            "用万代南梦宫 ID 登录，然后选你的卡。",
            "登录页自己关掉，个人资料开始加载。",
          ],
          phone: `登录页是盖在应用上的浏览器页面，上面有${named("signIn.closeBrowser")}按钮。`,
          computer: "登录页开在另一个窗口里。",
          alt: `登录界面，上面有${named("signIn.action")}按钮`,
        },
        firstRead: {
          title: FIRST_LOAD,
          words: [
            `刚登录时只加载个人资料。成绩要你自己到${named("nav.scores")}页刷新一次才有，第一次是全部加载，要等几分钟。${named("nav.rating")}和${named("nav.knowYourself")}用的也是这份成绩。`,
            "其他页面第一次打开时才加载。广场的图片只下载一次，之后一直留在设备上。",
          ],
        },
        menu: {
          title: app["nav.menu"],
          words: [
            `应用名右边的${named("scan.button")}按钮是收礼物用的，见「${GUIDE_NAMES.gifts}」。菜单最下面是上次刷新的时间和${named("profile.readAgain")}箭头。`,
          ],
          phone:
            "从屏幕左边往右滑打开菜单，往左滑收起。安卓的返回键会把开着的东西一层层关掉，然后回到第一页，再按就退出应用。iPhone 和 iPad 左上角有返回箭头。",
          computer: `菜单一直在页面旁边。窗口太窄时它会收起来，点左上角的${named("nav.menu")}按钮打开。`,
          alt: "手机上打开的菜单：各个页面，应用名右边是扫码按钮",
        },
        readAgain: {
          title: app["profile.readAgain"],
          words: [
            "刷新时，应用先让广场把机台上的游玩数据更新过来，和广场自己那个更新按钮一样，然后重新加载你正在看的这一页。",
            "失败了就再刷新一次，应用不会自己重试。",
          ],
          phone: `把页面往下拉，然后松手。${named("nav.settings")}页拉不了。`,
          computer: `点菜单底部的${named("profile.readAgain")}箭头，或者按 F5、Ctrl+R（Mac 上是 ⌘R）。`,
        },
        offline: {
          title: NO_SIGNAL,
          words: [
            "没信号也能打开，看到的是上次的资料，上面注着日期。成绩、Rating、歌单和打开过的谱面图都能看，只是咚币看不到。",
            "能看不能改。换装、收藏和游戏设定要等联网刷新成功以后才能动，同步和换装预览也得联网。",
            "这时候刷新，不管在哪一页，都只加载个人资料。",
          ],
          alt: "没信号时的概览：上次的个人资料，上方注着日期",
        },
        tips: {
          title: app["tips.label"],
          words: [
            `一个页面第一次打开时，会有气泡教你那些没有按钮的手势。点${named("tips.next")}往下看，点${named("tips.skip")}略过这一页剩下的，点${named("tips.skipAll")}以后哪一页都不再出现。每条提示只出现一次，新版本加了功能时可能会有新的。`,
          ],
          alt: `概览上的提示气泡，带${named("tips.skipAll")}${named("tips.skip")}和${named("tips.next")}`,
        },
      },
    },
    sync: {
      lead: "哪些改动会发到鼓众广场，怎么发，没发成怎么办。",
      sections: {
        what: {
          title: "哪些会改到广场",
          words: [
            "换装、称号、昵称、最爱歌曲、收藏夹和游戏设定，改的是你在广场上的真实资料。应用是以你的身份登录的，所以同步之前先看一眼。",
            `它们只在你点${named("write.sync")}或者收下礼物时才发出去。收下礼物会把整个收藏夹换掉，见「${GUIDE_NAMES.gifts}」。`,
            "应用的设置、歌单、搜索记录、各种历史记录和做出来的图片只留在设备上。",
          ],
        },
        bar: {
          title: "同步栏",
          words: [
            `能改广场资料的页面，底部都有${named("edit.reset")}和${named("write.sync")}两个按钮，改过东西才亮。`,
            `改动先留在页面上，点了${named("write.sync")}才发，而且只发一次。同步的时候页面是锁住的。`,
            "同步完，页面显示的就是广场上现在的内容。没有提示就是成功了。",
          ],
        },
        reset: {
          title: "重置和离开页面",
          words: [
            `${named("edit.reset")}丢掉页面上的改动，变回广场上的样子。`,
            "切到别的页面或者退出登录，没同步的改动也会丢，而且不会问你。",
          ],
        },
        fails: {
          title: "没同步成功",
          words: [
            "多数时候是没发出去，比如没网，或者赶上广场维护。改动还在页面上，过后再同步一次。",
            "如果是广场拒绝，它会用日文说明原因，原样再发还是会被拒，得换个选择。",
            "偶尔广场存下的和你选的不一样，或者存好了却没传给游戏。前一种页面会换成广场上实际的内容，后一种到机台上看一眼，没变就再设一次。",
          ],
        },
        unknown: {
          title: NOT_KNOWN,
          words: [
            "改动发出去了，却没能确认结果，或者同步到一半登录失效，这时说不准广场存了没有。",
            "别急着再同步。先重新登录或刷新这一页，看清广场上现在是什么，再决定。",
          ],
        },
      },
    },
    overview: {
      lead: "你在广场的个人资料，一页看完。",
      alt: "概览页：小咚、名牌、成绩面板和各项统计",
      sections: {
        myDon: {
          title: "从小咚和名牌进去改",
          words: [
            `小咚通向${named("nav.costume")}，名牌通向${named("nav.nameTitle")}。这两页在菜单里也有。`,
          ],
          phone: "长按小咚或名牌。",
          computer: "点小咚或名牌。",
        },
        scorePanel: {
          title: app["panel.art"],
          words: [
            "成绩面板统计每种成绩排名和每种王冠各有几张谱面，只算一个难度。",
            `算哪个难度是广场上的设定，在${named("nav.gameSettings")}的${named("gameSettings.scoresDifficulty")}里改，改完要同步。`,
          ],
        },
        todaysChange: {
          title: app["settings.todaysChange"],
          words: [
            "数字右上角的小数字，是今天多了或少了几张。今天刷新过、而且有变化，它才出现。",
            `一天默认从早上 8 点算起，这样在机厅打过了半夜，也还算同一天。钟点在${named("nav.settings")}的${named("settings.dayStart")}里改，不想看这些小数字就把${named("settings.todaysChange")}关掉。`,
            "昨天没刷新的话，小数字从上一次刷新算起，面板下面注着日期。",
          ],
        },
        shares: {
          title: "成绩排名和王冠的占比",
          words: ["两根彩条，一根是成绩排名，一根是王冠。彩条下面是图标和百分比，张数要看面板。"],
          phone: "长按图标看它的名字。",
          computer: "鼠标停在图标上看名字，停在彩条的某一段上还能看到张数。",
          alt: "成绩排名和王冠的两根彩条，每一项带图标和百分比",
        },
        medals: {
          title: app["medal.heading"],
          words: [
            "这一块照广场的样子显示，上面是广场的日文原名，后面是已获得的枚数。",
            "它只有刚刷新过才有，没网时看不到。",
          ],
        },
        share: {
          title: SHARING,
          words: [
            "搜索栏右边的分享按钮，把小咚、名牌和成绩面板做成一张图片。在不同的两天刷新过成绩后，图片里还多出最近 30 天王冠和成绩排名的变化图。",
            "Rating 和礼物的图片也这样分享。谱面图点开以后，手机上长按可以保存或分享，电脑上右键可以保存或复制。",
          ],
          phone: `iPhone 和安卓 10 及以下直接弹出系统的分享面板。安卓 11 及以上先让你选${named("snapshot.share")}还是${named("snapshot.save")}，保存的图片在「文档」里的 A Better Taiko Hiroba 文件夹。`,
          computer: `选${named("snapshot.copy")}或${named("snapshot.save")}。`,
        },
      },
    },
    scores: {
      lead: "打过的每一张谱面，和它最好的成绩。",
      alt: "成绩页：一行一张谱面，右侧是王冠、成绩排名和星级",
      sections: {
        read: {
          title: "刷新成绩",
          words: [
            `成绩存在设备上，你刷新了才会变，光登录不会加载。在这一页、${named("nav.rating")}或${named("nav.knowYourself")}刷新都行，在一首歌的详情里可以只刷新这一首。`,
            "第一次是全部加载，要等几分钟。之后每次只加载上次刷新以后打过的谱面。",
            "中途断了就再刷新一次，加载好的都留着。",
            `成绩看着不对时，可以把全部成绩重新加载一遍，见「${GUIDE_NAMES.help}」的「${LONG_HOLD}」。`,
          ],
        },
        filters: {
          title: "搜索和筛选",
          words: [
            "搜索栏里输歌名的一部分，哪种语言的歌名都行。歌名跟着应用的语言显示，taiko.wiki 上没有这种语言的，就用日文原名。",
            `${named("picker.difficulty")}${named("picker.stars")}${named("picker.genre")}都能同时选几项，不选就是不限。按星级筛的时候，taiko.wiki 上没有星级的谱面不显示。`,
            `一打开筛的是${named("nav.settings")}里${named("settings.shownDifficulty")}选的那个，选魔王时魔王(里)也算在内。离开这一页，搜索、筛选和排序都会还原。`,
          ],
          phone: `这排筛选可以左右滑，${named("scores.sort")}也在里面。`,
          alt: "手机上展开的难度筛选",
        },
        sort: {
          title: app["scores.sort"],
          words: [
            `默认按${app["scores.sort.recent"]}排，想换个默认的，到${named("nav.settings")}的${named("settings.startingSort")}里选。`,
          ],
          alt: "展开的排序菜单",
        },
        details: {
          title: "谱面详情",
          words: [
            `点一行，打开这张谱面的详情，比一行里多了${app["scores.ranking"]}和各种次数，有些谱面还有每个区间的成绩。`,
            `顶部的按钮切到这首歌的其他难度，底部的${named("details.song")}和${named("nav.scores")}是两个标签。`,
            "最后一行的时间是这份成绩刷新的时间，不是你打的时间。",
          ],
          phone: "左右滑也能切换标签。往下拉，只刷新这一首歌。",
          computer: "点顶部的箭头，只刷新这一首歌。",
          alt: "手机上的谱面详情，显示的是成绩标签",
        },
        overTime: {
          title: app["scores.overTime"],
          words: [
            `每次刷新发现一张谱面的成绩变了，应用就记一笔。记够两笔，详情里就画出${named("scores.overTime")}，点图上的点看那一次的分数和判定数。`,
            "图上的日期是刷新的日子，不是打歌的日子，所以打完记得刷新。",
          ],
        },
        removed: {
          title: "已移除的歌",
          words: [
            `从游戏里拿掉的歌，广场不再列出。它那几行还在，标着${named("scores.removed")}，成绩是最后一次刷新到的，但打不开详情，也加不进歌单。`,
          ],
        },
        addToSet: {
          title: "把歌加入歌单",
          words: [
            `已经有这首歌的歌单和放满 30 首的歌单选不了。歌单是干什么的，见${named("nav.favorites")}。`,
          ],
          steps: [
            `打开这一行的菜单，选${named("history.addToSet")}。`,
            `选一个歌单，或者选${named("favorites.newSet")}起个名字。`,
          ],
          phone: "长按一行，打开菜单。",
          computer: "右键点一行，打开菜单。",
        },
      },
    },
    rating: {
      lead: "按 OurTaiko 的公式，用设备上的成绩算出 Rating 和六项能力。",
      alt: "Rating 页：Rating、六项能力的雷达图和计入的谱面",
      sections: {
        needs: {
          title: "先要有什么",
          words: [
            `Rating 是用设备上的成绩算的，所以先去刷新成绩，见${named("nav.scores")}。`,
            "还要联网加载一次 OurTaiko 的定数表，之后没网也能算。如果页面上算不出 Rating，联网再刷新一次。",
          ],
        },
        versions: {
          title: "V1 和 V2",
          words: [
            "OurTaiko 有两种 Rating。V1 只算魔王和魔王(里)，V2 把困难也算进来。",
            `六项能力里，V1 有${app["rating.figure.power"]}，V2 换成了${app["rating.figure.burst"]}，其余五项相同。`,
            `在页面顶部切换，离开这一页就变回默认的那一版。默认哪一版在${named("nav.settings")}的${named("settings.startingRating")}里选，${named("nav.knowYourself")}也跟着它。`,
          ],
          alt: "切换到 V2 的 Rating 页",
        },
        formula: {
          title: "单曲 Rating 怎么算",
          words: [
            "单曲 Rating 看定数和你打出的精度。定数是 OurTaiko 给谱面定的难易。",
            "算精度时，一个良算一个，一个可算半个，再除以音符总数，不可和连打不算。全良按 100% 算。",
            "精度不到 75% 没有 Rating。OurTaiko 的表里没有的谱面也没有。",
          ],
        },
        counted: {
          title: `${app["rating.best"]}和${app["rating.next"]}`,
          words: [
            `Rating 和六项能力取自单曲 Rating 最高的 20 首，也就是${named("rating.best")}。排在后面的 20 首是${named("rating.next")}。`,
            "每行开头依次是单曲 Rating、定数和精度。点一行打开谱面详情。",
          ],
          alt: `${app["rating.best"]}：每行开头是 Rating、定数和精度`,
        },
        records: {
          title: "以前的记录",
          words: [
            `刷新成绩后 Rating 变了，就留一条记录。有了两条，${named("rating.overTime")}画成一条线，下面有个滑块。`,
            `滑块拖到以前的某条记录，整页变回当时的样子，并显示比前一条变了多少。${named("rating.cameIn")}是那次新进了这份列表的，${named("rating.wentOut")}是掉到候补去的，其余的标着单曲 Rating 的升降。`,
            "线上更早的部分是推算的，画成虚线。",
          ],
        },
        share: {
          title: "分享 Rating",
          words: [
            "右上角的分享按钮把 Rating、六项能力和两份列表做成一张图片。图片永远是最新的 Rating，不管滑块停在哪儿。",
          ],
          phone: `${named("snapshot.share")}，安卓 11 及以上还能选${named("snapshot.save")}。`,
          computer: `${named("snapshot.copy")}或${named("snapshot.save")}。`,
        },
      },
    },
    knowYourself: {
      lead: "从成绩里看看自己是什么水平，接下来该打什么。",
      alt: "自我认知：一张张卡片，各有一个结论",
      sections: {
        how: {
          title: "怎么用",
          words: [
            `这一页是从设备上的成绩里算出来的，所以先刷新成绩，见${named("nav.scores")}。`,
            `一次看一个难度，在顶部选，打开时是${named("nav.settings")}里${named("settings.shownDifficulty")}选的那个。每张卡片给一个结论，点开看细节。`,
          ],
        },
        ladder: {
          title: app["know.ladder"],
          words: [
            "每个星级一条，画的是通关、全连段、全良各有几张，还有打过没通关和没打过的。",
            "卡住的星级，是打过 5 张以上、通关却不到一半的星级里最低的那个。",
            `点一个星级，列出里面还没通关的谱面，和你常通关的星级越近越靠前。可以用${named("know.never")}和${named("know.tried")}缩小范围。`,
          ],
          alt: `展开的${named("know.ladder")}卡片，每个星级一条`,
        },
        ranks: {
          title: app["panel.ranks"],
          words: [
            "每个星级一条，画的是你打过的谱面各拿到了什么成绩排名。卡片上的结论，是你有一半谱面能达到的成绩排名。",
          ],
        },
        bands: {
          title: `${app["know.perSecond"]}和 ${app["know.bpm"]}`,
          words: [
            `两张卡片把谱面按每秒打数和 BPM 分档，中途变速的歌单独一档，叫${named("know.changing")}。`,
            "奖杯标在你高分谱面最多的那一档，也就是你最擅长的。一档要打过 10 张才参加比较。",
            "点一档，列出里面还没通关的谱面。",
          ],
          alt: `展开的${named("know.perSecond")}卡片，最擅长的一档上有奖杯`,
        },
        near: {
          title: `${app["know.almost.fullCombo"]}、${app["know.almost.donderful"]}`,
          words: [
            `${named("know.almost.fullCombo")}列的是已经通关、最高分那一次只有几个不可的谱面。${named("know.almost.donderful")}列的是已经全连段、只有几个可的谱面。差得最少的排最前，每行写着还差几个。`,
          ],
        },
        suggest: {
          title: "接下来打什么",
          words: [
            `${named("know.suggest.harder")}是还没通关、定数比你的水平高一点的谱面。你的水平，按计入 Rating 的那 20 首的定数来定。`,
            `${named("know.suggest.comfort")}是已经通关、照你平时的精度再打一次就能计入 Rating 的谱面，每行写着现在的和需要的精度。带 Rating 的谱面满 20 张才有这张卡片。`,
            `${named("know.suggest.joy")}是速度和密度跟你平时打的差不多的谱面，打得少的排前面。取消勾选${named("know.showNever")}，就只剩打过的。`,
            `前两张跟着${named("nav.settings")}里的${named("settings.startingRating")}走，那一版不算的难度下没有。`,
          ],
          alt: "手机上的推荐谱面，每行可以勾选",
        },
        addToSet: {
          title: "把歌加入歌单",
          words: [
            `歌单放不下时只收放得下的那几首，选歌单时写着能加几首。歌单怎么用，见${named("nav.favorites")}。`,
          ],
          steps: [
            "点开一张卡片，分了行的再点开一行，看到谱面列表。",
            `勾选想要的谱面，点${named("know.addTicked")}。旁边的按钮是直接取列表最前面的那些。`,
            `选一个歌单，或者选${named("favorites.newSet")}。`,
          ],
        },
        overTime: {
          title: "游玩次数、王冠和成绩排名的变化",
          words: ["这三张卡片要在不同的两天刷新过成绩、中间还有变化，才画得出图，一天一个点。"],
        },
      },
    },
    costume: {
      lead: "给小咚换装、挑颜色。",
      alt: "换装页：小咚的预览、颜色和道具",
      sections: {
        items: {
          title: "换一个部位",
          words: [
            `点一个部位，再挑颜色或道具，列出来的只有你已经有的。道具部位的第一格${named("costume.remove")}是把它卸下来。`,
            `${app["costume.part.costume1"]}和${app["costume.part.costume2"]}、${app["costume.part.costume3"]}、${app["costume.part.costume4"]}、${app["costume.part.costume5"]}不能同穿，换上一边，另一边当场就卸下了。`,
            "预览是广场画的，要联网。没网时看不到预览，选的照样算数。",
            `点了${named("write.sync")}才真的换上，见「${GUIDE_NAMES.sync}」。`,
          ],
          alt: `手机上${named("costume.part.costume2")}的道具，第一格是${named("costume.remove")}`,
        },
        history: {
          title: "穿回以前的换装",
          words: [
            `${named("costume.history")}留着从这台设备同步过的换装，最多 30 套。挑一套，它就放到页面上，点了${named("write.sync")}才算穿上。`,
          ],
        },
        missing: {
          title: "道具图没显示",
          words: [
            `道具图没加载出来的格子显示编号，照样能选。想把图补上，在这一页${LONG_HOLD}，做法在「${GUIDE_NAMES.help}」里。`,
          ],
        },
      },
    },
    nameTitle: {
      lead: "换名牌上的称号，改昵称。",
      alt: "昵称与称号页：名牌、称号列表和昵称",
      sections: {
        title: {
          title: app["title.heading"],
          words: [
            "列表里只有你已经拥有的称号，在这里没法把称号摘掉。",
            "如果现在戴的称号不在列表里，它多半是在广场上组合出来的。换掉以后在应用里选不回来，只能去广场的网站换。",
            `有几个称号同名时，它们都标着${named("title.current")}，选其中哪一个都等于没改。`,
          ],
          steps: [
            `点${named("title.heading")}输入框，列表从广场加载，要联网。`,
            "打几个字缩小范围。",
            `选一个，点${named("write.sync")}。`,
          ],
          alt: "名牌下面展开的称号列表",
        },
        nickname: {
          title: app["name.heading"],
          words: [
            "昵称最多 10 个字，广场要求不要用真名或其他个人信息。",
            `在输入框里按回车，和点${named("write.sync")}一样。`,
            "广场有时会暂停改昵称，那时输入框是锁住的，称号照样能改。",
          ],
        },
        both: {
          title: "两样一起改",
          words: [
            `点一次${named("write.sync")}，先发称号，再发昵称。要是称号没成，昵称就没发，再点一次。`,
          ],
        },
      },
    },
    favorites: {
      lead: "最爱歌曲只有一首，收藏夹是广场上那 30 首，歌单是存在设备上、想建多少建多少的备选。",
      alt: "收藏页：最爱歌曲和收藏夹里的歌",
      sections: {
        song: {
          title: app["favorites.song.heading"],
          words: [
            `点${named("favorites.song.change")}打开选歌列表。有里谱面的歌会多列一次，选那一行就是指定它的里谱面。`,
            `停在${named("favorites.current")}时，${named("write.sync")}发的只有这一首。`,
          ],
        },
        folder: {
          title: "收藏夹",
          words: [
            "收藏夹在广场上，最多 30 首，机台上看到的就是它。",
            "它不能一首一首地改，只能整个换掉，换成一个歌单、以前的收藏夹，或者一份礼物。",
            `${named("favorites.saveToSet")}把收藏夹里的歌存成一个新歌单。选已有的歌单也行，但那个歌单原来的歌会被顶掉。`,
          ],
          alt: `${named("favorites.folder.heading")}卡片，上面有${named("favorites.saveToSet")}`,
        },
        sets: {
          title: app["favorites.sets"],
          words: [
            "歌单是存在这台设备上的一份歌，最多 30 首，名字自己起。练习用一份，朋友来玩时用一份。",
            `歌单列表最上面的${named("favorites.current")}，回到收藏夹和最爱歌曲那一屏。和收藏夹一模一样的歌单打着勾。删掉歌单不影响收藏夹。`,
          ],
          phone:
            "从屏幕右边往左滑打开歌单列表。长按一个歌单重命名或删除，长按再拖动可以调整歌单的顺序。",
          computer: `点页面右上角的${named("favorites.sets")}图标。右键点一个歌单重命名或删除，拖旁边的拖动图标调整顺序。`,
          alt: "手机上的歌单列表",
        },
        edit: {
          title: "往歌单里加歌、排顺序",
          words: ["编辑歌单只动设备上的东西，和广场无关。"],
          steps: [
            `打开歌单，点${named("favorites.edit")}。`,
            `点${named("favorites.addSongs")}，在选歌列表里勾选。要去掉哪首，点它那一行上的按钮。`,
            "把歌拖成你想要的顺序。",
            `点${named("favorites.saveSet")}。`,
          ],
          phone: "长按一首歌再拖动。",
          computer: "拖歌曲旁边的拖动图标。",
        },
        picker: {
          title: "在选歌列表里找歌",
          words: [
            "新歌排在最前，可以搜歌名，也可以按分类、难度和星级筛。",
            "选最爱歌曲和往歌单里加歌时，列出来的只有广场允许你收藏的歌。做礼物时所有的歌都在。",
          ],
        },
        swap: {
          title: "把歌单换进收藏夹",
          words: [
            `打开歌单，点${named("write.sync")}，歌单里的歌连同顺序就把整个收藏夹换掉了。换下来的那份进历史记录。`,
            "歌单是空的、正在编辑，或者已经和收藏夹一样时，没有东西可同步。",
          ],
        },
        history: {
          title: "换回以前的收藏夹",
          words: [
            `${named("favorites.history")}在${named("favorites.current")}那一屏，留着这台设备上被换下来的收藏夹，最多 30 份。`,
            `要换回去，点开一份，点${named("favorites.history.putBack")}，它的歌就放到了页面上，再点${named("write.sync")}。也可以点${named("favorites.history.saveAsSet")}先留着。`,
          ],
        },
        gifts: {
          title: "把歌送人",
          words: [
            `礼物图标也在${named("favorites.current")}那一屏，做法见「${GUIDE_NAMES.gifts}」。`,
          ],
        },
      },
    },
    gameSettings: {
      lead: `广场自己那页游戏设定，这里一项不少。改完点${named("write.sync")}。`,
      alt: "游戏设定页：个人资料、成绩面板和默认演奏选项",
      sections: {
        how: {
          title: "几处要说明的",
          words: [
            `${named("gameSettings.tone")}里的名字是广场的日文原名。`,
            `${named("gameSettings.scoresDifficulty")}决定概览的成绩面板统计哪个难度。`,
          ],
        },
        byDifficulty: {
          title: app["gameSettings.byDifficulty"],
          words: [
            `这一组是预先定好游戏里${named("gameSettings.byDifficulty")}文件夹的。选${named("gameSettings.eachTime")}，游戏每次都会问你。`,
          ],
        },
        songSelect: {
          title: app["gameSettings.doubleCharts"],
          words: [
            "决定游戏里显示还是隐藏双打谱面。如果你报了含双打谱面的比赛或挑战书，广场会把这一项锁住，结束以后才能改。",
          ],
        },
      },
    },
    settings: {
      lead: "应用自己的设置，只存在这台设备上，不会发给广场。",
      alt: "设置页：语言、外观和账号",
      sections: {
        language: {
          title: app["settings.language"],
          words: [
            "换语言只换应用自己的字。广场的数据不翻译，比如昵称、称号，还有广场拒绝改动时给的原因。",
          ],
        },
        defaults: {
          title: "默认选项",
          words: [
            `${named("settings.shownDifficulty")}定的是每首歌最前面显示哪个难度的星级，${named("nav.scores")}${named("nav.knowYourself")}和歌曲详情打开时也用它。`,
            `${named("settings.todaysChange")}开关成绩面板上的小数字，${named("settings.dayStart")}不改的话是早上 8 点。`,
            `${named("settings.startingRating")}选 V1 或 V2，${named("nav.knowYourself")}也按它推荐。`,
          ],
          alt: "设置里的歌曲难度、概览、成绩和 Rating",
        },
        chartSource: {
          title: CHART_SOURCE,
          words: [
            `${app["settings.chartSource.cdn"]} 是画好的现成图，最快，默认用它。${app["settings.chartSource.tja"]} 在设备上用谱面文件现画。${app["settings.chartSource.wiki"]} 用那个站上的图。`,
            "选的来源没有某张谱面的图时，显示 taiko.wiki 的。",
          ],
          alt: "设置里的歌曲资料：谱面图的选项和数据来源列表",
        },
        account: {
          title: "账号和退出登录",
          words: [
            `点${named("signOut.action")}直接退出，不会问你。`,
            "退出后，成绩、各种历史记录、图片、歌单和设置都还留在设备上，清掉的只有上次的个人资料。",
          ],
        },
        updates: {
          title: app["settings.updates"],
          words: [
            `有新版本时应用会提醒一次。点${named("update.download")}是用浏览器打开那个版本的页面，要你自己装。`,
          ],
        },
        sources: {
          title: "歌曲资料从哪儿来",
          words: [
            "歌曲列表、中文歌名、定数和谱面图各有来源，页面上逐个列着。谱面文件本身不保存，留下的只有音符数和画好的图。",
          ],
        },
      },
    },
    songSearch: {
      lead: "输入歌名的一部分，游戏里的哪首歌都能查到。",
      sections: {
        open: {
          title: "搜歌",
          words: [
            `搜索栏在${named("nav.overview")}的顶部，点一下或者直接打字。歌名的任何一段都能搜，日文、英文、中文、罗马字都可以。`,
            "要是搜中的是一首歌的另一个名字，那个名字也一起显示。点一条结果打开歌曲详情。",
            "点搜索栏里的箭头、按 Esc 或返回，关掉搜索。",
          ],
          alt: "手机上的歌曲搜索",
        },
        recent: {
          title: "最近的搜索",
          words: [
            "还没打字时，列着最近搜过的十条，点一条再搜一次，点旁边的叉删掉它。只有点开过歌或者按了回车的搜索才会记下来。",
          ],
        },
        newSong: {
          title: "新歌搜不到",
          words: [
            `设备上的歌曲列表可能比这首歌旧。开着搜索${LONG_HOLD}，把列表重新加载一遍，好了以后窗口底部有一行提示。`,
          ],
          phone: "往下拉住不放 6 秒。",
          computer: `按住${named("profile.readAgain")}箭头 6 秒。`,
          alt: "什么都没搜到的搜索，下面是重新加载歌曲列表的办法",
        },
      },
    },
    songDetails: {
      lead: "一首歌的谱面、BPM、密度和谱面图，还有你在它上面的成绩。",
      sections: {
        open: {
          title: "打开一首歌",
          words: [
            "在搜索结果、成绩、Rating、自我认知和收藏里点一首歌或一张谱面，打开的都是它。",
            `它有${named("details.song")}和${named("nav.scores")}两个标签。`,
          ],
          phone: "左右滑切换标签。",
          computer: "点窗口底部的标签。",
        },
        difficulties: {
          title: "选谱面",
          words: [
            `顶部的按钮选这首歌的哪张谱面，两个标签都跟着换。打开时是你点进来的那张，否则是${named("nav.settings")}里选的难度。`,
          ],
          alt: "手机上的歌曲详情：难度按钮、BPM 和最大连段",
        },
        facts: {
          title: "BPM、连段和密度",
          words: [
            `${named("details.density")}画的是整首歌每一秒有多少个音符，并标出最高的地方。有的谱面没有这张图。`,
            "有分歧的谱面，每条分歧一条线。",
          ],
        },
        pictures: {
          title: app["settings.chartSource"],
          words: [
            `谱面图从哪儿来，在${named("nav.settings")}里选。`,
            "现画的图会把每条分歧都画出来。有的图可能和机台上的谱面对不上，图下面有标注。",
            `点一下全屏打开，可以放大。保存和分享见${named("nav.overview")}的「${SHARING}」。`,
          ],
          alt: "手机上全屏打开的谱面图",
        },
        scores: {
          title: `${named("nav.scores")}标签`,
          words: [
            `你在选中谱面上的成绩，和${named("nav.scores")}页点开一行看到的一样。歌曲列表里还没有的新歌，这个标签也照样有。`,
          ],
        },
        readAgain: {
          title: "刷新一首歌",
          words: [
            `在${named("details.song")}标签刷新，重新加载的是这张谱面的密度。在${named("nav.scores")}标签刷新，是这首歌的成绩。`,
            `在${named("details.song")}标签${LONG_HOLD}，整首歌连谱面图一起重新加载。`,
          ],
          phone: "两个标签都能往下拉。",
          computer: "点窗口顶部的箭头。",
        },
      },
    },
    gifts: {
      lead: "把最多四首歌做成一张带二维码的图片送给别的玩家，或者收下别人送的。",
      sections: {
        what: {
          title: "礼物是什么",
          words: [
            "礼物是一张带二维码的图片，里面是你挑的歌。对方要装了这个应用并且登录，才能扫。",
            "收下礼物，对方的整个收藏夹会换成礼物里的歌。送之前跟对方说一声。",
          ],
        },
        make: {
          title: "做一份礼物",
          words: ["没分享就离开，做了一半的礼物不会留着。"],
          steps: [
            `在${named("nav.favorites")}页的${named("favorites.current")}那一屏点礼物图标。`,
            "想加标题就加，最多 20 个字。",
            `点${named("favorites.addSongs")}，最多勾 4 首，什么歌都能送。排顺序、去掉歌，做法和歌单一样。`,
            `选${named("gift.shown")}或${named("gift.mystery")}。神秘礼物的图片上只写有几首歌。`,
          ],
          phone: "按返回就离开了。",
          computer: "打开别的页面就离开了。",
          alt: "手机上的新礼物：标题、歌曲和预览",
        },
        share: {
          title: "把礼物发出去",
          words: [
            `礼物里有了歌，顶部的分享按钮才能点。之后和分享别的图片一样，见${named("nav.overview")}的「${SHARING}」。`,
          ],
        },
        scan: {
          title: app["scan.button"],
          words: [`${named("scan.button")}按钮在菜单里应用名的旁边，登录以后才有。`],
          phone: `摄像头对准二维码，点一下屏幕对焦。也可以点${named("scan.pick")}，用存下来的礼物图片。`,
          computer: "弹出系统的文件选择窗口，选礼物的图片。",
          alt: `扫码界面对准礼物的二维码，下方有${named("scan.pick")}按钮`,
        },
        accept: {
          title: "收下礼物",
          words: [
            `点${named("gift.accept")}，广场上的整个收藏夹马上换成礼物里的歌，不用再同步。原来的收藏夹在${named("nav.favorites")}页的${named("favorites.history")}里，可以换回来。`,
            "礼物里要是有广场不允许你收藏的歌，就收不下，收藏夹也不变。",
          ],
          alt: `收到的礼物：谁送的、有哪些歌，以及${named("favorites.delete.cancel")}和${named("gift.accept")}`,
        },
      },
    },
    pipelines: {
      lead: "看应用现在正在加载什么、发送什么，之前那些结果怎样。",
      alt: "管线页：几张卡片，显示进行中的、排队的和已经结束的",
      sections: {
        what: {
          title: "它是干什么的",
          words: [
            "大多数玩家用不到它。这一页只把应用正在加载和发送的东西摆出来，什么都改不了。",
            "刷新好像卡住时，来这里看它是在进行还是在排队。有东西失败了，点开那一条，里面的错误代码反馈问题时用得上。",
          ],
        },
        open: {
          title: "打开管线页",
          phone: "菜单开着时再往右滑一次，往左滑回去。",
          computer: "点菜单底部左边的小箭头。再点一次，或者选一个页面，就回去了。",
        },
      },
    },
    help: {
      lead: "出了问题怎么办，数据存在哪儿，怎么反馈。",
      sections: {
        cantSignIn: {
          title: CANNOT_SIGN_IN,
          words: [
            "Google 不让在应用里登录，所以平时用 Google 登录的人，在这里登不上。办法是在浏览器里打开广场，给万代南梦宫 ID 加上邮箱和密码，以后在应用里用邮箱和密码登录。只用做一次。",
            "如果是登录到一半、没选卡就停了，重新登录，把卡选上。别的情况再试一次。",
          ],
        },
        signedOut: {
          title: "突然回到登录界面",
          words: [
            "登录有时会自己失效，应用就回到登录界面。设备上的东西都还在，重新登录就行。",
            `要是正好发生在同步的时候，看「${GUIDE_NAMES.sync}」里的「${NOT_KNOWN}」。`,
          ],
        },
        noNewScores: {
          title: "刚打的成绩没出现",
          words: [
            `机台上的游玩数据要先让广场去取，应用每次刷新都会这么做。所以打完到${named("nav.scores")}页刷新一次就有了。`,
            "还是少的话，把全部成绩重新加载一遍，做法在下一节。",
          ],
        },
        hold: {
          title: LONG_HOLD,
          words: [
            "普通的刷新解决不了的几件事，用这个手势。按住的时候有个圆圈慢慢填满。",
            `广场的图片不对或者没显示时，在那一页做，${named("nav.overview")}${named("nav.costume")}和${named("nav.nameTitle")}都行，图片会重新下载。`,
            `成绩不对或者不全时，在${named("nav.scores")}页做，全部成绩会重新加载，要等好几分钟。`,
            "新歌搜不到时开着搜索做，歌曲详情不对时在歌曲详情里做。在别的页面做，和普通刷新没有区别。",
          ],
          phone: "把页面往下拉，拉住不放，保持 6 秒。",
          computer: `按住${named("profile.readAgain")}箭头不放，保持 6 秒。`,
        },
        readFailed: {
          title: "刷新失败或者中途断了",
          words: [
            "先看网络。网络没问题，多半是广场那边慢或者出错，等一会儿再刷新。",
            "如果提示广场可能改版了，更新应用。没有新版本，就带上错误代码去反馈。",
            `一打开就没网的情况，见「${GUIDE_NAMES.start}」的「${NO_SIGNAL}」。`,
          ],
          alt: "概览上的一次刷新失败：原因，下面是上次的个人资料",
        },
        maintenance: {
          title: "广场每天的维护",
          words: [
            "广场每天日本时间 05:00 到 07:00 维护。这两个小时里刷新和同步都发不出去，设备上的东西照样能看。",
          ],
        },
        crash: {
          title: "应用出错了",
          words: [
            `某一页出错，换一页或者重启应用。如果整个窗口都出错，点${named("crash.reload")}。电脑上连启动都不行的话，重新安装。`,
            "出错时带着的错误代码，反馈时用得上。",
          ],
        },
        data: {
          title: "数据存在哪儿",
          words: [
            "你在广场的数据，只在你的设备和鼓众广场之间传。应用还会从别的网站拿公开的歌曲资料，你的数据不会发给它们。",
            "登录状态、成绩、历史记录、歌单、设置和图片都存在设备上。安卓上这些数据不进系统备份，换手机带不走。",
          ],
        },
        kept: {
          title: "更新和删除应用",
          words: [
            "新版本直接装在旧版本上面，东西都还在。iPhone 上用同一个 Apple 账号给新的 IPA 签名，再覆盖安装。",
            "删掉应用，它存在这台设备上的东西也一起删掉，广场上什么都不变。",
          ],
        },
        report: {
          title: "反馈问题",
          words: [
            `到项目的 GitHub 页面开 Issue，${named("nav.settings")}里 ${app["settings.github"]} 那一行能打开它。`,
            "写清楚你做了什么、以为会怎样、实际怎样，带上版本号和错误代码。错误代码里没有你页面上的内容。千万不要把密码贴出来。",
          ],
        },
      },
    },
  },
};
