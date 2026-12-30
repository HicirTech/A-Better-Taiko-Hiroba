import { ja as app } from "../messages/ja";
import type { SiteWords } from "./types";

/** A button, page or setting of the app, as the app itself names it. */
const q = (label: string): string => `「${label}」`;

const GUIDE_NAMES = {
  start: "使いはじめる",
  sync: "ひろばへの同期",
  songSearch: "曲検索",
  songDetails: app["details.song"],
  gifts: "ギフトとQRコード",
  pipelines: app["nav.pipelines"],
  help: "困ったときは",
};

/** Sections other guides send the reader to, by their titles. */
const FIRST_LOAD = "いつ何が読み込まれるか";
const NO_SIGNAL = "電波がないとき";
const NOT_KNOWN = "保存されたか分からないとき";
const LONG_HOLD = "6秒長押し";
const CHART_SOURCE = "譜面の画像をどこから持ってくるか";
const SOURCES = "曲のデータをお借りしているサイト";
const SHARING = "画像の共有・保存・コピー";
const CHART_DETAILS = "譜面の詳細";

export const ja: SiteWords = {
  title: "A Better Taiko Hiroba：ドンだーひろばを、もっと快適に",
  about:
    "ドンだーひろばの非公式アプリです。スコアやレーティングの確認、きせかえ、お気に入りの管理ができます。Windows、macOS、Android、iPhone で使える、無料のオープンソースです。",
  menu: "メインメニュー",
  language: "言語",
  guides: "使い方",
  search: "曲や使い方を検索",
  results: "検索結果",
  songs: "曲",
  readingSongs: app["picker.loading"],
  songsFailed: app["picker.failed"],
  nothingFound: "見つかりませんでした。別の書き方でお試しください。",
  left: app["scores.removed"],
  headline: "ドンだーひろばを、もっと快適に",
  lead: "ゲーセンでスマホを出せば、スコアの確認も、きせかえも、曲探しもすぐ。前回読み込んだ内容がそのまま表示されるので、電波が悪くても見られます。",
  download: "ダウンロード",
  downloadFor: {
    windows: "Windows 版をダウンロード",
    mac: "macOS 版をダウンロード",
    android: "Android 版をダウンロード",
    ios: "iPhone で使う",
  },
  latest: (version, date) =>
    `無料・オープンソース。最新バージョンは ${version}（${date}公開）です。`,
  overviewOnPc: `パソコンで開いた${q(app["nav.overview"])}。マイどん、ネームプレート、${app["panel.art"]}、王冠とスコアランクの数が並ぶ`,
  overviewOnPhone: `スマホで開いた${q(app["nav.overview"])}`,
  features: {
    offline: {
      title: "電波がなくても使える",
      words:
        "プロフィール、スコア、レーティングは、最後に読み込んだ内容が端末に残ります。電波が弱いゲーセンでも、まったく届かない場所でも、開けばすぐ見られます。新しいスコアの読み込みと同期だけは、電波のある場所でどうぞ。",
      alt: `${q(app["nav.scores"])}のページ。端末に残っている譜面と、それぞれの王冠、スコアランク、★の数が並ぶ`,
    },
    search: {
      title: "曲名は日本語でも英語でも探せる",
      words:
        "曲名の一部を入れるだけ。日本語でも、英語、中国語、ローマ字でも見つかります。BPM と★の数がその場で分かり、開けば譜面の画像、密度、自分のスコアまで見られます。",
      alt: "曲検索。数文字入力して見つかった曲が並ぶ",
    },
    sets: {
      title: "お気に入りを何セットでも",
      words:
        "ひろばのお気に入りフォルダは1つだけで、30曲までです。このアプリならセットを端末にいくつでも作っておけて、あそぶ前に一度同期するだけで、フォルダをまるごと入れ替えられます。",
      alt: `${q(app["nav.favorites"])}のページ。端末に保存したセットが並ぶ`,
    },
    suggest: {
      title: "いまの実力に合った譜面をおすすめ",
      words:
        "自分のスコアをもとに選びます。実力の少し上の譜面、クリア済みでレーティングの対象まであと少しの譜面、いつもの BPM と密度に近い譜面の3種類です。",
      alt: `${q(app["nav.knowYourself"])}。実力の少し上の譜面がおすすめされている`,
    },
  },
  downloadVersion: (version) => `${version} をダウンロード`,
  needs: {
    windows: "64ビット",
    mac: "Mac のプロセッサに合うほうを選択",
    android: "Android 8 以降",
    ios: "iOS 17.5 以降。App Store にはないので、自分の Apple アカウントを使ってパソコンからインストールします",
  },
  systems: { windows: "Windows", mac: "macOS", android: "Android", ios: "iPhone・iPad" },
  files: {
    setup: "インストーラー",
    portable: "インストール不要の zip",
    arm: "Apple シリコン",
    intel: "Intel",
    apk: "APK をダウンロード",
    ipa: "IPA をダウンロード",
  },
  web: {
    title: "iPhone や iPad に入れるには",
    now: "自分の Apple アカウントで IPA に署名して、パソコンからインストールします。無料のアカウントで大丈夫ですが、署名は7日で切れるので、そのたびに同じ手順をくり返します。同じ Apple アカウントで上書きインストールすれば、データは残ります。",
    steps: [
      "上の IPA をダウンロードします。",
      "パソコンに Sideloadly をインストールします。Windows では、Apple のサイトで配布されている iTunes と iCloud も必要です。",
      "iPhone をケーブルでパソコンにつなぎ、ロックを解除して「信頼」をタップします。",
      "IPA を Sideloadly にドラッグし、Apple アカウント（Apple ID）を入力して Start を押します。",
      "iPhone の「設定 > プライバシーとセキュリティ」でデベロッパモードをオンにします。",
      "「設定 > 一般 > VPNとデバイス管理」で自分の Apple アカウントを信頼します。",
    ],
    sideloadly: "Sideloadly を入手",
    soon: "インストールせずに、ブラウザで開いたドンだーひろばのページの上でそのまま使える版も準備中です。",
  },
  notes: "更新情報",
  olderNotes: "以前のバージョン",
  songTitle: app["details.song"],
  songAbout: "太鼓の達人の曲ごとに、★の数、BPM、最大コンボ数、譜面の画像、密度を見られます。",
  readingSong: "曲を読み込み中…",
  songFailed: "曲を読み込めませんでした。通信環境を確かめて、ページを再読み込みしてください。",
  noSong: "上の検索バーに曲名を入力して、曲を探してください。",
  gone: app["scores.removed"],
  difficulty: app["picker.difficulty"],
  maxCombo: "最大コンボ数",
  length: "長さ",
  branches: "譜面分岐",
  yes: "あり",
  no: "なし",
  retry: "もう一度試す",
  pictureFrom: (site) => `譜面の画像：${site}`,
  chartPicture: (name, difficulty) => `${name}（${difficulty}）の譜面`,
  unofficial:
    "非公式のプロジェクトです。株式会社バンダイナムコエンターテインメントとは一切関係ありません。「太鼓の達人」と「ドンだーひろば」の権利は同社にあります。",
  sources: "曲と譜面のデータをお借りしているサイト：",
  licence: "ソースコードは MIT ライセンスで公開しています。",
  privacy: "ひろばのデータは、お使いの端末とドンだーひろばの間でしかやり取りしません。",
  analytics:
    "このサイトは、Cloudflare Web Analytics で訪問数を匿名で集計しています。Cookie は使いません。",
  onPhone: "スマホの場合",
  onComputer: "パソコンの場合",
  guideGroups: { first: "はじめに", pages: "各ページ", features: "機能" },
  guideNames: GUIDE_NAMES,
  guide: {
    start: {
      lead: "ログインして、スコアを読み込んで、ひととおり使えるようになるまでの案内です。",
      sections: {
        signIn: {
          title: "ログイン",
          steps: [
            `${q(app["signIn.action"])}を押します。`,
            "バンダイナムコIDでログインして、カードを選びます。",
            "ログインページが閉じて、プロフィールが読み込まれます。",
          ],
          words: [
            `一度ログインすれば、${q(app["nav.settings"])}でログアウトするか、ひろば側でログアウトされるまで、ログインしたままです。次に開いたときは前回の内容がすぐに出て、見ているあいだに最新のプロフィールに変わります。`,
            `ふだん Google でログインしている場合は、最初だけひと手間かかります。手順は${q(GUIDE_NAMES.help)}にあります。`,
          ],
          phone: `ログインページは、アプリの上に重なって開きます。やめるときは${q(app["signIn.closeBrowser"])}を押します。`,
          computer: `ログインページは別のウィンドウで開きます。やめるときは、ウィンドウを閉じるか${q(app["signIn.cancel"])}を押します。`,
          alt: `ログイン前の画面と${q(app["signIn.action"])}のボタン`,
        },
        firstRead: {
          title: FIRST_LOAD,
          words: [
            "ログインすると、マイどん、ネームプレート、成績パネル、どんメダルといったプロフィールが読み込まれます。",
            `スコアは、このときはまだ読み込まれません。${q(app["nav.scores"])}を開いて、一度再読み込みしてください。初回は全部読み込むので、数分かかります。${q(app["nav.rating"])}と${q(app["nav.knowYourself"])}も同じスコアを使います。`,
            `${q(app["nav.costume"])}、${q(app["nav.favorites"])}、${q(app["nav.gameSettings"])}は、それぞれ最初に開いたときに読み込まれます。`,
          ],
        },
        menu: {
          title: "メニュー",
          words: [
            `いちばん上、アプリ名の横にあるのが、ギフトのQRコードを読み取るボタンです（${q(GUIDE_NAMES.gifts)}を参照）。いちばん下には、${q(app["profile.readAgain"])}の矢印と、最後に読み込んだ時刻があります。`,
          ],
          phone: `画面の左端から右へスワイプすると開き、左へスワイプすると閉じます。iPhone と iPad では、左上に戻る矢印が出ます。`,
          computer: `メニューはページの横にいつも出ています。ウィンドウが狭いときは、左上の${q(app["nav.menu"])}ボタンで開きます。`,
          alt: "スマホで開いたメニュー。アプリ名の横に読み取りのボタンがある",
        },
        readAgain: {
          title: app["profile.readAgain"],
          words: [
            "再読み込みでは、まずゲームから最新のプレイデータがひろばに取り込まれます。ひろばのページにある更新ボタンと同じです。そのあと、開いているページの内容を読み込みます。",
            "失敗したときは、もう一度再読み込みしてください。",
          ],
          phone: "ページを下に引っぱって、指を離します。",
          computer: `メニューのいちばん下にある${q(app["profile.readAgain"])}の矢印を押すか、F5、Ctrl+R（Mac は ⌘R）を押します。`,
        },
        offline: {
          title: NO_SIGNAL,
          words: [
            "ゲーセンは電波が悪いことが多いので、読み込んだ内容は端末に残してあります。つながらないときは、前回のプロフィールが、読み込んだ日時といっしょに表示されます。",
            `${q(app["nav.scores"])}、${q(app["nav.rating"])}、${q(app["nav.knowYourself"])}は、端末に残っているスコアでそのまま使えます。曲検索、セット、一度開いた譜面の画像も同じです。`,
            `${q(app["nav.costume"])}、${q(app["nav.favorites"])}、${q(app["nav.gameSettings"])}は最後に読み込んだ内容を見られますが、変更できるのは、つながって再読み込みしてからです。同期ときせかえのプレビューにも通信が必要です。`,
          ],
          alt: `電波がないときの${q(app["nav.overview"])}。前回のプロフィールと、その日時が出ている`,
        },
        tips: {
          title: app["tips.label"],
          words: [
            `ページを初めて開くと、スワイプや長押しのようにボタンのない操作を、吹き出しが教えてくれます。${q(app["tips.skip"])}を押すとそのページの残りが、${q(app["tips.skipAll"])}を押すと全ページのヒントが出なくなります。同じヒントが出るのは一度だけですが、新しいバージョンで加わった機能のヒントは出ることがあります。`,
          ],
          alt: `${q(app["nav.overview"])}に出たヒントの吹き出しと、${q(app["tips.skipAll"])}、${q(app["tips.skip"])}、${q(app["tips.next"])}`,
        },
      },
    },
    sync: {
      lead: "ひろばのプロフィールが実際に変わる操作と、同期がうまくいかなかったときの対処です。",
      sections: {
        what: {
          title: "ひろばに送られるもの",
          words: [
            `ひろばのプロフィールが実際に変わるのは、きせかえ、称号、ドンだーネーム、大好きな曲、お気に入りフォルダ、ゲーム設定の6つです。どれも${q(app["write.sync"])}を押すまで送られません。例外はギフトで、受け取るとその場でお気に入りフォルダが入れ替わります（${q(GUIDE_NAMES.gifts)}を参照）。`,
            "アプリの設定、セット、検索の履歴、きせかえやフォルダの履歴、アプリが作る画像は、端末の中だけに残ります。",
            "同期すると、ひろばのプロフィールがその場で書き換わります。押す前に、ページの内容を確かめてください。",
          ],
        },
        bar: {
          title: "同期する",
          words: [
            `${q(app["nav.costume"])}、${q(app["nav.nameTitle"])}、${q(app["nav.favorites"])}、${q(app["nav.gameSettings"])}のいちばん下には、${q(app["edit.reset"])}と${q(app["write.sync"])}のボタンがあります。何か変えるまでは押せません。同期するまで、変更はアプリの中だけのものです。`,
            "同期に失敗しても、自動でやり直すことはありません。同期が終わると、ひろばに実際に保存された内容がページに出ます。何もメッセージが出なければ成功です。",
          ],
        },
        reset: {
          title: "リセットと、ページを離れるとき",
          words: [
            `${q(app["edit.reset"])}を押すと、変更を捨てて、ひろばの内容に戻ります。気をつけたいのは、ほかのページを開いたときとログアウトしたときも、同期していない変更が消えることです。確認は出ません。`,
          ],
        },
        fails: {
          title: "同期に失敗したとき",
          words: [
            `ひろばにつながらなかったときは、何も保存されず、変更はページに残っています。つながってから、もう一度同期してください。ひろばの毎日のメンテナンス中も同じです（時間は${q(GUIDE_NAMES.help)}にあります）。`,
            "ひろばに断られることもあります。理由は、ひろばのメッセージのまま表示されます。同じ変更はまた断られるので、別のものを選んでください。",
            "選んだものと違う内容で保存されることも、まれにあります。ページにはひろばに保存された内容が出るので、必要ならもう一度変えてください。",
            "ひろばには保存されたのに、ゲームに伝わらないこともあります。次にあそぶときに反映されていなければ、もう一度設定し直してから同期してください。",
          ],
        },
        unknown: {
          title: NOT_KNOWN,
          words: [
            "保存されたかどうか、アプリでは分からない場合があります。変更を送った直後にひろばにつながらなくなったときと、同期の途中でひろばからログアウトされたときです。",
            "必要ならログインし直し、再読み込みして、いまの内容を確かめてください。保存されていなければ、もう一度変更して同期します。",
          ],
        },
      },
    },
    overview: {
      lead: `プロフィールを1ページにまとめてあります。上の検索バーは、${q(GUIDE_NAMES.songSearch)}で説明しています。`,
      alt: `${q(app["nav.overview"])}。マイどん、ネームプレート、${app["panel.art"]}、王冠とスコアランクの数が並ぶ`,
      sections: {
        myDon: {
          title: `${q(app["nav.costume"])}と${q(app["nav.nameTitle"])}への近道`,
          words: [
            `マイどんから${q(app["nav.costume"])}へ、ネームプレートから${q(app["nav.nameTitle"])}へ移れます。`,
          ],
          phone: "どちらも長押しします。",
          computer: "どちらもクリックします。",
        },
        scorePanel: {
          title: app["panel.art"],
          words: [
            `${app["panel.art"]}は、スコアランクと王冠ごとに譜面を数えたものです。数えるのは1つの難易度だけです。難易度を変えるには、${q(app["nav.gameSettings"])}の${q(app["gameSettings.scoresDifficulty"])}を変えて同期します。`,
          ],
        },
        todaysChange: {
          title: app["settings.todaysChange"],
          words: [
            "数の右上に出る小さな数字が、今日の増減です。今日の再読み込みで変化が見つかると出ます。",
            `一日の始まりは朝8時です。日付をまたいでゲーセンであそんだ夜も、同じ一日として数えられます。時刻は${q(app["nav.settings"])}の${q(app["settings.dayStart"])}で変えられ、数字は${q(app["settings.todaysChange"])}で非表示にできます。`,
          ],
        },
        shares: {
          title: "スコアランクと王冠の割合",
          words: [
            `バーは、${app["panel.art"]}が数えた譜面のうち、スコアランクと王冠がそれぞれ何%あるかを表します。`,
          ],
          phone: "アイコンを長押しすると、名前が出ます。",
          computer: "アイコンにカーソルを合わせると名前が、バーに合わせると数も出ます。",
          alt: "2本のバー。スコアランクと王冠ごとに、アイコンと割合がある",
        },
        medals: {
          title: app["medal.heading"],
          words: [
            "どんメダルは、名前も含めてひろばの表示のままです。再読み込みした直後にだけ出るので、前回のプロフィールを表示しているあいだは出ません。",
          ],
        },
        share: {
          title: SHARING,
          words: [
            `検索バーの右の共有ボタンで、プロフィールを1枚の画像にできます。マイどん、ネームプレート、${app["panel.art"]}、王冠とスコアランクの数が入ります。別の日にもスコアを再読み込みしてあれば、この30日の王冠とスコアランクの推移も入ります。`,
            "レーティングとギフトの画像も、同じように共有できます。譜面の画像は、全画面で開いてから長押しか右クリックします。拡大は、2本指、マウスホイール、ダブルクリックでできます。",
          ],
          phone: `共有の画面が開きます。新しい Android では、先に${q(app["snapshot.share"])}か${q(app["snapshot.save"])}を選びます。保存した画像は、「ドキュメント」の ${app["app.title"]} フォルダに入ります。`,
          computer: `${q(app["snapshot.copy"])}か${q(app["snapshot.save"])}を選びます。`,
        },
      },
    },
    scores: {
      lead: "あそんだ譜面と、そのいちばんいい成績が全部並びます。",
      alt: `${q(app["nav.scores"])}のページ。1行に1譜面が並ぶ`,
      sections: {
        read: {
          title: "スコアを読み込む",
          words: [
            `ログインしただけでは、スコアは読み込まれません。スコアは端末に保存され、${q(app["nav.scores"])}、${q(app["nav.rating"])}、${q(app["nav.knowYourself"])}のどれかで再読み込みしたときにだけ変わります。`,
            "初回は全部読み込むので数分かかります。2回目からは、前回のあとにあそんだ譜面だけなので、すぐ終わります。",
            `途中で止まっても、そこまでに読み込んだ分は残ります。もう一度再読み込みしてください。スコアがおかしいと感じたら、全部を最初から読み込み直せます。${q(GUIDE_NAMES.help)}の${q(LONG_HOLD)}を見てください。`,
          ],
        },
        filters: {
          title: "検索と絞り込み",
          words: [
            "曲名は、日本語・英語・中国語・ローマ字のどれでも探せます。",
            `絞り込みは${app["picker.difficulty"]}、${app["picker.stars"]}、${app["picker.genre"]}の3つです。どれも複数選べて、何も選ばなければ全部が出ます。開いたときの難易度は、${q(app["nav.settings"])}の${q(app["settings.shownDifficulty"])}で選んだものです。`,
            "ページを離れると、検索、絞り込み、並べ替えは元に戻ります。",
          ],
          phone: `絞り込みの列を横にスワイプすると、残りが出てきます。${q(app["scores.sort"])}も同じ列にあります。`,
          alt: `スマホで${app["picker.difficulty"]}の絞り込みを開いたところ`,
        },
        sort: {
          title: app["scores.sort"],
          words: [
            `開いたときは${q(app["scores.sort.recent"])}です。別の順番で開きたいときは、${q(app["nav.settings"])}の${q(app["settings.startingSort"])}を変えます。`,
          ],
          alt: `${app["scores.sort"]}のメニューを開いたところ`,
        },
        details: {
          title: CHART_DETAILS,
          words: [
            `行を押して開くと、${app["scores.ranking"]}の順位、${app["scores.plays"]}と${app["scores.clears"]}、譜面によっては${app["scores.sections"]}も見られます。`,
            `最後の行の日時は、あそんだ日ではなく、スコアを読み込んだ日時です。`,
          ],
          phone:
            "左右にスワイプするとタブが切り替わります。下に引っぱると、この曲だけ再読み込みします。",
          computer: "上の矢印を押すと、この曲だけ再読み込みします。",
          alt: `スマホで開いた譜面の詳細。${q(app["nav.scores"])}のタブ`,
        },
        overTime: {
          title: app["scores.overTime"],
          words: [
            `再読み込みで新しい成績が見つかると、前の成績も残しておきます。2つたまると、譜面の詳細に${q(app["scores.overTime"])}のグラフが出ます。点を選ぶと、そのときのスコアと${app["history.good"]}・${app["history.ok"]}・${app["history.bad"]}の数が見られます。`,
            "日付は、あそんだ日ではなく、再読み込みした日です。",
          ],
        },
        removed: {
          title: "配信が終わった曲",
          words: [
            `ゲームから消えた曲は、ひろばの一覧にも出なくなります。アプリでは${q(app["scores.removed"])}の印を付けて、最後に読み込んだスコアのまま残します。開くことも、再読み込みすることもできません。`,
          ],
        },
        addToSet: {
          title: "曲をセットに追加する",
          steps: [
            `行のメニューを開いて、${q(app["history.addToSet"])}を選びます。`,
            `セットか、${q(app["favorites.newSet"])}を選びます。`,
          ],
          words: [`セットの使い道は、${q(app["nav.favorites"])}で説明しています。`],
          phone: "行を長押しすると、メニューが開きます。",
          computer: "行を右クリックすると、メニューが開きます。",
        },
      },
    },
    rating: {
      lead: "スコアから OurTaiko の計算式で出した、レーティングと6つの能力です。",
      alt: `${q(app["nav.rating"])}のページ。レーティング、6つの能力、対象の譜面が並ぶ`,
      sections: {
        needs: {
          title: "必要なもの",
          words: [
            `${q(app["nav.rating"])}は端末に残っているスコアから計算するので、先にスコアを読み込んでおきます（${q(app["nav.scores"])}を参照）。OurTaiko の定数表も使いますが、こちらは自動で読み込まれます。一度読み込めば、電波がなくても見られます。`,
          ],
        },
        versions: {
          title: `${app["rating.systemShort.ourtaikoV1"]} と ${app["rating.systemShort.ourtaikoV2"]}`,
          words: [
            `OurTaiko のレーティングは2種類あります。V1 の対象は${q(app["difficulty.oni"])}と${q(app["difficulty.ura"])}で、V2 は${q(app["difficulty.hard"])}も対象です。能力はどちらも6つで、V1 の${q(app["rating.figure.power"])}が V2 では${q(app["rating.figure.burst"])}に変わります。`,
            `上の切り替えで、もう一方を見られます。開いたときにどちらを出すかは、${q(app["nav.settings"])}の${q(app["settings.startingRating"])}で選びます。${q(app["nav.knowYourself"])}もその選択に従います。`,
          ],
          alt: `V2 に切り替えた${q(app["nav.rating"])}のページ`,
        },
        formula: {
          title: "レーティングの出し方",
          words: [
            "譜面のレーティングは、定数と精度で決まります。定数は OurTaiko が付けた譜面の難しさで、精度は良を1、可を0.5、不可を0として数えた割合です。連打は入りません。ドンダフルコンボなら100%です。",
            "精度が75%に届かない譜面と、OurTaiko の定数がまだない譜面には、レーティングが付きません。",
            `ここでいう精度は1譜面ごとの割合で、6つの能力の${q(app["rating.figure.accuracy"])}とは別のものです。`,
          ],
        },
        counted: {
          title: "対象になる譜面",
          words: [
            `レーティングと能力は、レーティングの高い上位20譜面から出します。それが${q(app["rating.best"])}で、そのすぐ下の譜面が${q(app["rating.next"])}に並びます。`,
            "各行の先頭の3つの数字は、譜面のレーティング、定数、精度です。",
          ],
          alt: `${app["rating.best"]}。各行の先頭にレーティング、定数、精度がある`,
        },
        records: {
          title: "以前の記録",
          words: [
            `再読み込みでレーティングが変わると、そのたびに記録が残ります。2つたまると、${q(app["rating.overTime"])}に折れ線とスライダーが出ます。線が破線のところは、記録ではなく、残っているスコアから計算した値です。`,
            `スライダーを戻すと、その記録のときのページになります。そのとき新しく入った譜面には${q(app["rating.cameIn"])}、${app["rating.best"]}からはずれた譜面には${q(app["rating.wentOut"])}が付きます。`,
          ],
        },
        share: {
          title: "レーティングを共有する",
          words: [
            `右上の共有ボタンで、レーティング、能力、2つの一覧を画像にできます。スライダーがどこにあっても、画像は最新のレーティングです。共有のしかたは、${q(app["nav.overview"])}の${q(SHARING)}と同じです。`,
          ],
        },
      },
    },
    knowYourself: {
      lead: "スコアから見える自分のあそび方と、次にあそぶ譜面のおすすめです。",
      alt: `${q(app["nav.knowYourself"])}。カードごとに一言のまとめがある`,
      sections: {
        how: {
          title: "使い方",
          words: [
            `端末に残っているスコアを使うので、先にスコアを読み込んでおきます（${q(app["nav.scores"])}を参照）。見るのは1つの難易度ずつで、上で選びます。`,
          ],
        },
        ladder: {
          title: app["know.ladder"],
          words: [
            "「壁」は、あそんだ譜面の半分もクリアできていない、いちばん低い★です。5譜面以上あそんだ★だけが対象です。",
            `★を押すと、そこでまだクリアしていない譜面が並びます。${q(app["know.never"])}と${q(app["know.tried"])}で絞り込めます。`,
          ],
          alt: `${app["know.ladder"]}のカードを開いたところ。★ごとにバーがある`,
        },
        ranks: {
          title: app["panel.ranks"],
          words: [
            "★ごとに、どのスコアランクを取れているかが分かります。カードの一言に出るのは、あそんだ譜面の半分が届いているスコアランクです。",
          ],
        },
        bands: {
          title: `${app["know.perSecond"]}と ${app["know.bpm"]}`,
          words: [
            `密度（1秒あたりの打数）と BPM で、譜面を範囲ごとに分けたカードです。BPM が途中で変わる曲は、${q(app["know.changing"])}にまとめてあります。`,
            "トロフィーは、いちばん得意な範囲に付きます。範囲を押すと、そこでまだクリアしていない譜面が並びます。",
          ],
          alt: `${app["know.perSecond"]}のカードを開いたところ。得意な範囲にトロフィーが付いている`,
        },
        near: {
          title: `${app["know.almost.fullCombo"]}、${app["know.almost.donderful"]}`,
          words: [
            "あと数打で届く譜面です。不可が少しだけのクリア済み譜面と、可が少しだけのフルコンボ譜面が、近い順に並びます。",
          ],
        },
        suggest: {
          title: "次にあそぶ譜面",
          words: [
            `おすすめのカードは3枚あります。うち2枚で使う「実力」は、${app["rating.best"]}の定数の真ん中の値です。`,
            `${q(app["know.suggest.harder"])}は、実力の少し上で、まだクリアしていない譜面です。`,
            `${q(app["know.suggest.comfort"])}は、クリア済みでまだ${app["rating.best"]}に入っていない譜面のうち、いつもの精度を出せば入るものです。各行に、いまの精度と必要な精度が出ます。レーティングの付いた譜面が20そろうと使えます。`,
            `${q(app["know.suggest.joy"])}は、ふだんあそんでいる BPM と密度に近い譜面で、あそんだ回数の少ないものから並びます。知っている譜面だけにしたいときは、${q(app["know.showNever"])}のチェックをはずします。`,
            `はじめの2枚は、${q(app["nav.settings"])}の${q(app["settings.startingRating"])}で選んだレーティングに従います。そのレーティングの対象でない難易度では出ません。`,
          ],
          alt: "スマホで見たおすすめの譜面。各行にチェックボックスがある",
        },
        addToSet: {
          title: "曲をセットに追加する",
          words: [
            `このページに並ぶ譜面は、どれもそのままセットにできます。次にゲーセンへ行く日の準備に使ってください。セットは${q(app["nav.favorites"])}で説明しています。`,
          ],
          steps: [
            "カードを開きます。★や範囲が並ぶカードでは、そのどれかを押して譜面を出します。",
            `入れたい譜面にチェックを付けて${q(app["know.addTicked"])}を押します。隣のボタンなら、上から30曲までをまとめて追加できます。`,
            `セットか、${q(app["favorites.newSet"])}を選びます。`,
          ],
        },
        overTime: {
          title: "プレイ回数、王冠、スコアランクの推移",
          words: [
            "最後の3枚は推移のグラフです。別々の日に2回以上スコアを再読み込みして、そのあいだに変化があると描かれます。日付は、あそんだ日ではなく、再読み込みした日です。",
          ],
        },
      },
    },
    costume: {
      lead: "マイどんのきせかえと色を選びます。",
      alt: `${q(app["nav.costume"])}のページ。マイどんのプレビュー、色、アイテムがある`,
      sections: {
        items: {
          title: "パーツを変える",
          words: [
            `並ぶのは持っているアイテムだけで、先頭の${q(app["costume.remove"])}を選ぶとはずせます。`,
            `${app["costume.part.costume1"]}は全身を覆うので、選ぶと${app["costume.part.costume2"]}、${app["costume.part.costume3"]}、${app["costume.part.costume4"]}、${app["costume.part.costume5"]}がはずれます。逆に、その4つのどれかを選ぶと${app["costume.part.costume1"]}がはずれます。`,
            `プレビューは選ぶたびに変わります。通信が必要です。決まったら${q(app["write.sync"])}を押します（${q(GUIDE_NAMES.sync)}を参照）。`,
          ],
          alt: `スマホで見た${app["costume.part.costume2"]}のアイテム。先頭に${q(app["costume.remove"])}がある`,
        },
        history: {
          title: "前のきせかえに戻す",
          words: [
            `${q(app["costume.history"])}には、この端末から同期したきせかえが30件まで残ります。選ぶとページに出るので、${q(app["write.sync"])}を押せば、そのきせかえに戻ります。`,
          ],
        },
        missing: {
          title: "アイテムの画像が出ないとき",
          words: [
            `画像を読み込めなかったアイテムは番号で出ますが、そのまま選べます。画像を読み込み直すには、${q(GUIDE_NAMES.help)}の${q(LONG_HOLD)}を見てください。`,
          ],
        },
      },
    },
    nameTitle: {
      lead: "ネームプレートの称号と、ドンだーネームを変えます。",
      alt: `${q(app["nav.nameTitle"])}。ネームプレート、称号の一覧、ドンだーネームがある`,
      sections: {
        title: {
          title: "称号を変える",
          steps: [
            `${q(app["title.heading"])}の欄を押します。称号の一覧をひろばから読み込むので、通信が必要です。`,
            "文字を入力して絞り込み、称号を選びます。",
            `${q(app["write.sync"])}を押します。`,
          ],
          words: [
            "一覧に出るのは持っている称号だけです。称号をはずすことは、ここではできません。",
            "いまの称号が一覧にないときは、気をつけてください。ひろばで称号パーツから作った称号だと、そうなることがあります。一度変えると、元に戻せるのはひろばのサイトだけです。",
            `同じ名前の称号がいくつかあるときは、どれにも${q(app["title.current"])}が付きます。`,
          ],
          alt: "ネームプレートの下に称号の一覧を開いたところ",
        },
        nickname: {
          title: "ドンだーネームを変える",
          words: [
            `ドンだーネームは10文字までです。本名などの個人情報は入れないよう、ひろばが呼びかけています。入力したら、${q(app["write.sync"])}か Enter を押します。`,
            "ひろば側でドンだーネームの変更を止めていることがあります。そのあいだは入力できませんが、称号は変えられます。",
          ],
        },
        both: {
          title: "両方いっしょに変える",
          words: [
            `一度の同期で両方送られます。称号で失敗するとドンだーネームは送られないので、もう一度${q(app["write.sync"])}を押してください。`,
          ],
        },
      },
    },
    favorites: {
      lead: "大好きな曲とお気に入りフォルダは、ひろばに1つずつです。セットなら、端末にいくつでも作れます。",
      alt: `${q(app["nav.favorites"])}のページ。${app["favorites.song.heading"]}と${app["favorites.folder.heading"]}がある`,
      sections: {
        song: {
          title: app["favorites.song.heading"],
          words: [
            `${q(app["favorites.song.change"])}を押して曲を選び、${q(app["write.sync"])}を押します。${app["favorites.ura"]}のある曲は2つ並ぶので、${app["favorites.ura"]}のほうも選べます。`,
          ],
        },
        folder: {
          title: app["favorites.folder.heading"],
          words: [
            `お気に入りフォルダはひろばにあり、ゲームで見えるのもこのフォルダです。30曲まで入ります。ここでは1曲ずつ変えるのではなく、フォルダをまるごと入れ替えます。入れ替えに使えるのは、セット、${q(app["favorites.history"])}にある前のフォルダ、ギフトです。`,
            `${q(app["favorites.saveToSet"])}を押すと、フォルダの曲がセットにコピーされます。残しておきたいときや、手を加えたいときに使います。`,
          ],
          alt: `${app["favorites.folder.heading"]}のカードと${q(app["favorites.saveToSet"])}`,
        },
        sets: {
          title: app["favorites.sets"],
          words: [
            "セットは、名前を付けた曲のリストです。30曲まで入り、この端末にだけ保存されます。練習用、友だちとあそぶ日用など、いくつでも作っておけます。",
            `セットの一覧で${q(app["favorites.current"])}を選ぶと、フォルダの表示に戻ります。フォルダと同じ内容のセットには、チェックの印が付きます。`,
          ],
          phone:
            "画面の右端から左へスワイプすると、セットが開きます。セットを長押しすると名前の変更と削除、長押ししてからドラッグすると並べ替えができます。",
          computer: `右上の${q(app["favorites.sets"])}のアイコンを押します。セットを右クリックすると名前の変更と削除、つまみをドラッグすると並べ替えができます。`,
          alt: "スマホで開いたセットの一覧",
        },
        edit: {
          title: "セットに曲を入れて並べる",
          steps: [
            `セットを開いて${q(app["favorites.edit"])}を押します。`,
            `${q(app["favorites.addSongs"])}を押して、曲にチェックを付けます。行のボタンを押すと、その曲がはずれます。`,
            "曲をドラッグして、好きな順番にします。",
            `${q(app["favorites.saveSet"])}を押します。`,
          ],
          phone: "曲を長押ししてから、ドラッグします。",
          computer: "曲のつまみをドラッグします。",
        },
        picker: {
          title: "曲を探す",
          words: [
            `曲は新しい順に並びます。`,
            "大好きな曲とセットで選べるのは、ひろばでお気に入りに入れられる曲だけです。ギフトでは、すべての曲から選べます。",
          ],
        },
        swap: {
          title: "セットをフォルダに入れる",
          steps: [
            "セットを開きます。",
            `${q(app["write.sync"])}を押します。フォルダがまるごと、セットの曲と並び順に入れ替わります。`,
          ],
          words: [`入れ替える前のフォルダは、${q(app["favorites.history"])}に残ります。`],
        },
        history: {
          title: "前のフォルダに戻す",
          words: [
            `${q(app["favorites.history"])}には、この端末から入れ替えたフォルダが30件まで残ります。${q(app["favorites.current"])}の表示にあります。`,
          ],
          steps: [
            `${q(app["favorites.history"])}を押して、戻したいものを開きます。`,
            `${q(app["favorites.history.putBack"])}を押すと、その曲がページに出ます。`,
            `${q(app["write.sync"])}を押すと、フォルダがその内容に戻ります。`,
          ],
        },
        gifts: {
          title: "ほかのプレイヤーに曲を贈る",
          words: [
            `${q(app["favorites.current"])}の表示にあるギフトのアイコンで、ほかのプレイヤーに贈る曲のギフトを作れます。くわしくは${q(GUIDE_NAMES.gifts)}にあります。`,
          ],
        },
      },
    },
    gameSettings: {
      lead: `ひろばのゲーム設定ページと同じ設定です。変えたら${q(app["write.sync"])}を押します（${q(GUIDE_NAMES.sync)}を参照）。`,
      alt: `${q(app["nav.gameSettings"])}。${q(app["gameSettings.profile"])}、${q(app["gameSettings.display"])}、${q(app["gameSettings.playOptions"])}がある`,
      sections: {
        how: {
          title: "成績パネルの難易度",
          words: [
            `${q(app["gameSettings.scoresDifficulty"])}で選んだ難易度が、${q(app["nav.overview"])}の${app["panel.art"]}に数えられます。`,
          ],
        },
        byDifficulty: {
          title: app["gameSettings.byDifficulty"],
          words: [
            `ゲームの${app["gameSettings.byDifficulty"]}フォルダを開いたときの状態を、${q(app["gameSettings.folderDifficulty"])}${q(app["gameSettings.folderStars"])}${q(app["gameSettings.folderOrder"])}の3つで決めます。あそぶたびにゲームで選びたいときは、${q(app["gameSettings.eachTime"])}にします。`,
          ],
        },
        songSelect: {
          title: app["gameSettings.doubleCharts"],
          words: [
            "ゲームで双打譜面を出すかどうかの設定です。双打譜面のある大会や挑戦状に参加しているあいだは、ひろば側で変更できなくなります。",
          ],
        },
      },
    },
    settings: {
      lead: "アプリそのものの設定です。この端末にだけ保存され、ひろばには送られません。",
      alt: `${q(app["nav.settings"])}。${q(app["settings.language"])}、${q(app["settings.appearance"])}、${q(app["settings.account"])}がある`,
      sections: {
        language: {
          title: app["settings.language"],
          words: [
            "日本語、英語、簡体字中国語、繁体字中国語で使えます。はじめは端末の設定に合わせます。",
            "ドンだーネーム、称号、どんメダルの名前、同期を断られたときの理由など、ひろばから来る言葉は翻訳しません。",
          ],
        },
        defaults: {
          title: "はじめの表示を決める設定",
          words: [
            `${q(app["settings.shownDifficulty"])}は、曲の一覧で★を表示する難易度です。${q(app["nav.scores"])}、${q(app["nav.knowYourself"])}、曲の詳細も、この難易度で開きます。${q(app["difficulty.oni"])}を選ぶと、${q(app["difficulty.ura"])}もいっしょに出ます。`,
            `${q(app["settings.todaysChange"])}は${app["panel.art"]}の小さな数字を出すかどうか、${q(app["settings.dayStart"])}はその数え始めの時刻です。`,
            `${q(app["nav.scores"])}を開いたときの並び順と、${q(app["nav.rating"])}を V1 と V2 のどちらで開くかも、ここで決めます。`,
          ],
          alt: `${q(app["nav.settings"])}の${q(app["settings.songLevels"])}、${q(app["settings.overview"])}、${q(app["settings.scores"])}、${q(app["settings.rating"])}`,
        },
        chartSource: {
          title: CHART_SOURCE,
          words: [
            `${q(app["settings.chartSource"])}は、次の3つから選びます。`,
            `${app["settings.chartSource.cdn"]}：あらかじめ描いてある画像を使います。いちばん速く、はじめはこれになっています。`,
            `${app["settings.chartSource.tja"]}：譜面を端末で描きます。少し時間がかかります。`,
            `${app["settings.chartSource.wiki"]}：taiko.wiki がリンクしている画像です。`,
            "選んだところに譜面がないときは、taiko.wiki の画像になります。",
          ],
          alt: `${q(app["nav.settings"])}の${q(app["settings.songData"])}。${q(app["settings.chartSource"])}の選択と、サイトの一覧がある`,
        },
        account: {
          title: app["signOut.action"],
          words: [
            `${q(app["signOut.action"])}を押すと、確認なしですぐにログアウトして、ログイン前の画面に戻ります。`,
            "スコア、履歴、セット、設定、画像は端末に残ります。消えるのは、前回のプロフィールだけです。",
          ],
        },
        updates: {
          title: app["settings.updates"],
          words: [
            `起動したときに新しいバージョンを探し、あれば変更点といっしょに知らせます。${q(app["update.download"])}を押すと、そのバージョンのページがブラウザで開きます。自動でインストールされることはありません。${q(app["update.check"])}を押せば、いつでも確かめられます。`,
          ],
        },
        sources: {
          title: SOURCES,
          words: [
            `${q(app["nav.settings"])}の${q(app["settings.songData"])}に、曲リスト、中国語の曲名、レーティングの定数、譜面の画像をお借りしているサイトの一覧があります。`,
          ],
        },
      },
    },
    songSearch: {
      lead: "ゲームにある曲を、曲名の一部から探せます。",
      sections: {
        open: {
          title: "検索する",
          words: [
            `検索バーは${q(app["nav.overview"])}のいちばん上にあります。押すか、そのまま文字を打ちはじめてください。曲名の一部を、日本語・英語・中国語・ローマ字のどれかで入力します。`,
          ],
          alt: "スマホで開いた曲検索",
        },
        recent: {
          title: "最近の検索",
          words: [
            "入力する前は、最近の検索が10件まで並びます。押すともう一度検索でき、×を押すと消せます。",
          ],
        },
        newSong: {
          title: "新曲が見つからないとき",
          words: [
            "新曲が見つからないときは、端末の曲リストが古いのかもしれません。検索を開いたまま曲リストを読み込み直して、もう一度探してください。",
          ],
          phone: "下に引っぱったまま、6秒待ちます。",
          computer: `${q(app["profile.readAgain"])}の矢印を6秒長押しします。`,
          alt: "スマホで、検索しても何も見つからなかったところ",
        },
      },
    },
    songDetails: {
      lead: "1曲分の譜面、BPM、密度、譜面の画像と、自分のスコアをまとめて見られます。",
      sections: {
        open: {
          title: "曲を開く",
          words: [
            `曲検索からも、${q(app["nav.scores"])}、${q(app["nav.rating"])}、${q(app["nav.knowYourself"])}、${q(app["nav.favorites"])}の行からも開けます。タブは${q(app["details.song"])}とスコアの2つです。`,
          ],
          phone: "左右にスワイプすると、タブが切り替わります。",
          computer: "タブはウィンドウのいちばん下にあります。",
        },
        difficulties: {
          title: "譜面を選ぶ",
          words: ["難易度のボタンで譜面を選ぶと、どちらのタブもその譜面の内容になります。"],
          alt: "スマホで見た曲の詳細。難易度のボタン、BPM、最大コンボ数がある",
        },
        facts: {
          title: `${q(app["details.song"])}のタブ`,
          words: [
            "曲の BPM とジャンルのほか、選んだ譜面の最大コンボ数、平均の密度、譜面分岐があるかどうかが分かります。",
            `${q(app["details.density"])}は、1秒ごとの打数のグラフです。譜面分岐のある譜面では、分岐ごとに線が引かれます。グラフのない譜面もあります。`,
          ],
        },
        pictures: {
          title: app["settings.chartSource"],
          words: [
            `グラフの下が、譜面の画像です。どこの画像を使うかは${q(app["nav.settings"])}で選べます（${q(CHART_SOURCE)}を参照）。`,
            `画像を押すと全画面になります。拡大、保存、共有のしかたは、${q(app["nav.overview"])}の${q(SHARING)}にあります。`,
            "ゲームの譜面と違うかもしれない画像には、その印が付いています。",
          ],
          alt: "スマホで、譜面の画像を全画面で開いたところ",
        },
        scores: {
          title: "スコアのタブ",
          words: [
            `選んだ譜面の自分のスコアです。${q(app["nav.scores"])}から譜面を開いたときと同じ内容です（${q(app["nav.scores"])}の${q(CHART_DETAILS)}を参照）。`,
          ],
        },
        readAgain: {
          title: "曲を再読み込みする",
          words: [
            `スコアのタブで再読み込みすると、この曲のスコアをひろばから読み込みます。${q(app["details.song"])}のタブでは、密度を読み込み直します。そこで6秒長押しすると、譜面の画像も読み込み直します。`,
          ],
          phone: "どちらのタブでも、下に引っぱります。",
          computer: "ウィンドウの上の矢印を押します。",
        },
      },
    },
    gifts: {
      lead: "ほかのプレイヤーに、QRコード付きの画像で4曲まで贈れます。もらったギフトは、このアプリで読み取って受け取ります。",
      sections: {
        what: {
          title: "ギフトとは",
          words: [
            "ギフトは、QRコードの付いた画像です。曲（4曲まで）と自分のドンだーネームが入り、タイトルも付けられます。相手は、このアプリでQRコードを読み取ります。",
            "受け取ると、相手のお気に入りフォルダはまるごとギフトの曲に入れ替わります。贈るときに、ひとこと伝えておいてください。",
          ],
        },
        make: {
          title: app["gift.make"],
          steps: [
            `${q(app["nav.favorites"])}の${q(app["favorites.current"])}の表示で、ギフトのアイコンを押します。`,
            "タイトルを付けたければ入力します。",
            `${q(app["favorites.addSongs"])}を押して、4曲までチェックを付けます。どの曲でも贈れます。`,
            `${q(app["gift.shown"])}か${q(app["gift.mystery"])}を選びます。${app["gift.mystery"]}にすると、受け取るまで曲が見えません。`,
            `上の共有ボタンを押します。共有のしかたは、${q(app["nav.overview"])}の${q(SHARING)}と同じです。`,
          ],
          words: ["共有しないままページを離れると、作りかけのギフトは残りません。"],
          alt: "スマホで作っている新しいギフト。タイトル、曲、プレビューがある",
        },
        share: {
          title: "ギフトを渡す",
          words: [
            "画像は、チャットでもメールでも、画面をそのまま見せるのでも、好きな方法で渡してください。相手はQRコードを読み取るだけです。",
          ],
        },
        scan: {
          title: "ギフトを読み取る",
          words: [`メニューのアプリ名の横にある${q(app["scan.button"])}を押します。`],
          phone: `カメラが開くので、QRコードに向けます。保存してある画像から読み取るときは、${q(app["scan.pick"])}を押します。`,
          computer: "ファイルを選ぶ画面が開くので、ギフトの画像を選びます。",
          alt: "ギフトのQRコードに向けたカメラと、画像を選ぶボタン",
        },
        accept: {
          title: "ギフトを受け取る",
          words: [
            `${q(app["gift.accept"])}を押すと、その場でひろばのお気に入りフォルダがまるごとギフトの曲に入れ替わります。元のフォルダは${q(app["nav.favorites"])}の${q(app["favorites.history"])}に残るので、そこから戻せます。`,
            "ギフトの中に、ひろばでお気に入りに入れられない曲が1曲でもあると、受け取れません。",
          ],
          alt: `読み取ったギフト。贈り主、曲、${q(app["favorites.delete.cancel"])}と${q(app["gift.accept"])}がある`,
        },
      },
    },
    pipelines: {
      lead: "いま何を読み込んでいて、何を送っているかが分かるページです。ほとんどの人は見なくて大丈夫です。",
      alt: `${q(app["nav.pipelines"])}のページ。やりとりの種類ごとにカードがある`,
      sections: {
        what: {
          title: "役に立つとき",
          words: [
            "再読み込みが止まって見えるときに開くと、実行中なのか順番待ちなのかが分かります。失敗したときは、報告に使うコードもここで見られます。項目を押すと詳細が出ます。",
          ],
        },
        open: {
          title: "開き方",
          phone: "メニューを開いた状態で、もう一度右へスワイプします。左へスワイプすると戻ります。",
          computer: "メニューの左下にある小さな矢印を押します。もう一度押すと戻ります。",
        },
      },
    },
    help: {
      lead: "うまくいかないときの対処、データの行き先、不具合の報告のしかたです。",
      sections: {
        cantSignIn: {
          title: "ログインできない",
          words: [
            "Google はアプリ内でのログインを受け付けていないので、代わりにブラウザでひろばのログインページが開きます。ただ、そこでログインしても、アプリはログインした状態になりません。開いたブラウザで、バンダイナムコIDにメールアドレスとパスワードを追加してください。追加は一度だけで済みます。あとは、そのメールアドレスとパスワードでアプリにログインします。",
            "カードを選ぶ前にログインページを閉じてしまったときは、もう一度ログインして、カードを選んでください。",
          ],
        },
        signedOut: {
          title: "いつのまにかログアウトされている",
          words: [
            `ひろば側でログアウトされることが、ときどきあります。端末のデータは消えないので、もう一度ログインしてください。同期の途中だった場合は、${q(GUIDE_NAMES.sync)}の${q(NOT_KNOWN)}を見てください。`,
          ],
        },
        noNewScores: {
          title: "新しいスコアが出てこない",
          words: [
            `${q(app["nav.scores"])}で再読み込みしてください。ゲームのプレイデータは、更新したときにだけひろばに取り込まれます。再読み込みすれば、その更新もいっしょに行います。`,
            "それでも足りないスコアがあるときは、下の6秒長押しで、すべてのスコアを読み込み直してください。",
          ],
        },
        hold: {
          title: LONG_HOLD,
          words: [
            "再読み込みの操作を6秒続けると、ふだんより多くのものを読み込み直します。続けているあいだ、輪が少しずつ埋まっていきます。読み込み直すものは、ページによって違います。",
            `${q(app["nav.overview"])}、${q(app["nav.costume"])}、${q(app["nav.nameTitle"])}：そのページのひろばの画像です。画像がおかしい、古い、出ないときに使います。`,
            `曲検索を開いた${q(app["nav.overview"])}：曲リストです。新曲が見つからないときに使います。`,
            `${q(app["nav.scores"])}：すべてのスコアを最初から読み込み直します。数分かかります。スコアがおかしい、足りないときに使います。`,
            "画像とスコアのときは、始める前に確認が出ます。",
          ],
          phone: "ページを下に引っぱり、そのまま6秒待ちます。",
          computer: `${q(app["profile.readAgain"])}の矢印を6秒長押しします。`,
        },
        readFailed: {
          title: "再読み込みに失敗した、途中で止まった",
          words: [
            "何が起きたかは、表示されたメッセージに書いてあります。たいていは、通信環境を確かめるか、少し待ってから再読み込みすれば直ります。",
            "アプリのアップデートを求めるメッセージは、ひろばのページが変わったときに出ます。アップデートしてください。もう最新版なら、コードを報告してもらえると助かります。",
            `スコアの読み込みが途中で止まっても、そこまでの分は残っています。まったくつながらなくてもアプリは使えます。${q(GUIDE_NAMES.start)}の${q(NO_SIGNAL)}を見てください。`,
          ],
          alt: `${q(app["nav.overview"])}で再読み込みに失敗したところ。前回のプロフィールの上に理由が出ている`,
        },
        maintenance: {
          title: "ひろばのメンテナンス時間",
          words: [
            "ひろばは毎日5:00〜7:00（日本時間）がメンテナンスです。そのあいだは再読み込みも同期もできませんが、端末に残っている内容はいつもどおり見られます。",
          ],
        },
        crash: {
          title: "アプリで問題が起きた",
          words: [
            `1つのページだけなら、別のページを開くか、アプリを再起動します。ウィンドウ全体のときは${q(app["crash.reload"])}を押します。起動もできないときは、インストールし直してください。どの場合も、報告に使えるコードが出ます。`,
          ],
        },
        data: {
          title: "データの行き先",
          words: [
            `ひろばのデータは、お使いの端末とドンだーひろばの間でしかやり取りしません。曲の公開データはほかのサイトからも読み込みますが（${q(app["nav.settings"])}に一覧があります）、そちらに自分のことは何も送られません。`,
            "ログイン状態、プロフィール、スコア、履歴、セット、設定、画像は、すべて端末に保存されます。Android では端末のバックアップに含まれないので、機種変更しても新しいスマホには移りません。",
          ],
        },
        kept: {
          title: "アップデートとアンインストール",
          words: [
            "新しいバージョンを上書きでインストールすれば、データはそのまま残ります。iPhone では、新しい IPA を同じ Apple アカウントで署名して、上書きでインストールします。先に古いアプリを消さないでください。",
            "アプリを削除すると、その端末に保存したものはすべて消えます。ひろばのプロフィールは変わりません。",
          ],
        },
        report: {
          title: "不具合を報告する",
          words: [
            `報告は、プロジェクトの GitHub ページの Issues で受け付けています。${q(app["nav.settings"])}の${q(app["settings.github"])}の行から開けます。`,
            "何をしたか、どうなるはずだったか、実際にどうなったかを書いてください。コードが出ていればそのコードと、バージョンも添えてください。パスワードは絶対に書かないでください。",
          ],
        },
      },
    },
  },
};
