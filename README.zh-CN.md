# A Better Taiko Hiroba - 一个更好的鼓众广场
<img width="256" height="256" alt="应用图标" src="gui/icons/app-icon.png" />

[English](README.md)

一套面向鼓众广场（日服）的客户端工具。目前支持桌面端、安卓端、iOS 端以及之后的命令行查看自己的太鼓游玩成绩、修改资料、显示小咚、切换收藏曲目、管理广场上的各项设定等。本工具设计上是完全在设备上运行，并直接与广场通信: 任何你的鼓众数据都不经过我们的任何服务器(因为我根本就没搭服务器)

主页是 **[hiroba.dev](https://hiroba.dev/)**：各平台的下载、每个功能的使用说明，还能查歌、看谱面。

## 下载

在 [Releases 页面](https://github.com/HicirTech/A-Better-Taiko-Hiroba/releases/latest)下载最新版本：Windows 有安装包和免安装的 zip，macOS 有磁盘映像（dmg，Apple 芯片和 Intel 各一个），安卓是 APK，iOS 是 IPA（安装方法见[下文](#在-ios-上安装)）。有新版本时，App 会提醒你。

### 在 iOS 上安装

App 没有上架 App Store。IPA 没有签名，安装时要用你自己的 Apple 账号签名，免费账号就够。系统要 iOS 17.5 或更新。

在 Windows 电脑或 Mac 上用 [Sideloadly](https://sideloadly.io/) 安装：

1. 在 [Releases 页面](https://github.com/HicirTech/A-Better-Taiko-Hiroba/releases/latest)下载 `ABTH-<版本>.ipa`。
2. 安装 Sideloadly。Windows 上还要装 Apple 官网版的 iTunes 和 iCloud，Microsoft Store 版不行。
3. 用数据线连接 iPhone 或 iPad，解锁后点「信任」。
4. 在 Sideloadly 里填上你的 Apple ID，把 IPA 拖进去，点 **Start**；按提示输入密码，以及 Apple 发来的验证码。
5. iOS 16 及以上要打开开发者模式：「设置 > 隐私与安全性 > 开发者模式」，设备重启后确认开启。
6. 如果提示开发者不受信任：「设置 > 通用 > VPN与设备管理」，点你的 Apple ID，再点「信任」。

免费账号有两个限制：签名 7 天后 App 就打不开，要重新签名；同时最多只能装 3 个这样签名的 App。Sideloadly 的自动续签会在到期前重新签名，前提是电脑开着、和设备连着同一个 Wi-Fi。[AltStore](https://faq.altstore.io/) 和 [SideStore](https://docs.sidestore.io/) 设置好后可以直接在手机上续签，做法见它们自己的指南。付费开发者账号或其他签名工具也可以。

在 AltStore 或 SideStore 里也可以添加本项目的源：打开 **Sources**，点 **+**，粘贴下面的地址。之后 App 会出现在源里，每个新版本都会作为更新出现。

```
https://github.com/HicirTech/A-Better-Taiko-Hiroba/releases/latest/download/altstore.json
```

更新时，用同一个 Apple 账号、同样的方式给新的 IPA 签名，直接覆盖安装：先删掉 App，会把它存在设备上的数据一起删掉。

只从本项目的 Releases 页面下载 IPA。

## 它能做什么

* [x] 用万代南梦宫 ID 登录，并保持登录状态
* [x] 查看所有玩过的谱面，最近玩的排在前面：王冠、评价、分数、打击数、游玩选项；点开即看完整成绩和歌曲详情，也能把歌曲加入套装
* [x] 查看自己的资料、小咚、称号、段位、成绩统计和收藏曲目
* [x] 在成绩面板上看到每个王冠和成绩排名今天的增减，一天从你选定的时间开始
* [x] 根据成绩按 OurTaiko 的第一版或第二版算出你的 Rating 和各项能力，并列出计入的谱面
* [x] 把资料（附上王冠和成绩排名的变化）或 Rating 做成图片分享：电脑上可以复制或保存；安卓上可以分享，安卓 11 起也能保存
* [x] 了解自己的水平：按星级、打/秒和 BPM 看通关情况，列出离下一个王冠最近的谱面，并把想攻克的谱面加入套装
* [x] 根据 Rating 和你最常玩的速度与烈度，用三种方式推荐接下来玩的谱面：稍难一点、轻松提分、纯粹享受
* [x] 随着每次读取成绩查看变化：谱面的最高分、游玩次数、王冠和成绩排名，以及两个版本的 Rating
* [x] 回看任意一次记录下的 Rating，并与前一次比较：总分、各项能力，以及新上榜、跌出、上升或下降的谱面，页面和分享图片都能看到
* [x] 更换称号
* [ ] 按部件拼出称号
* [x] 修改昵称
* [x] 更换小咚的服装与配色
* [x] 换装保存前可以预览，也能换回穿过的装束
* [x] 修改游戏设定
* [x] 修改最爱歌曲和收藏夹
* [x] 在本机保存多套收藏，一次保存就能整个换掉收藏夹
* [x] 把最多 4 首歌做成礼物：一张带二维码的图片，歌曲可以显示，也可以作为神秘礼物；从图片扫码，安卓上也能用相机扫码，收下后歌曲进入你的收藏夹
* [x] 按分类、难度、星级以及日文、英文、中文歌名的一部分找歌，条件可以叠加，并显示作者和各难度的星级
* [x] 在首页查歌，或在收藏页点开歌曲：看 BPM、各难度的星级和最大连段、可以全屏放大、也能保存的谱面图，以及你在这首歌上的成绩，点标签或左右滑动即可切换
* [x] 用折线查看谱面每秒的打数（烈度），分歧谱面可以分别查看
* [x] 查看由 TJA 文件画出的谱面图，分歧谱面三条一起显示：可以用 ABTH CDN 预先画好、为慢网络压缩过的图，也可以在设备上现画；也可以按你的选择改看 taiko.wiki 的图
* [x] 在单独的页面上查看 App 正在向各网站请求什么、每个请求的结果
* [x] 打开时立即显示上次读到的个人资料和页面，以及设备上保存的数据，同时在后台重新读取广场；读不到广场时也照样打开
* [ ] 断网时也能浏览本地数据库
* [ ] 同时管理多个账号
* [ ] 增量同步，断点可续传
* [ ] 以命令行方式运行
* [x] 作为桌面端应用运行（Windows）
* [x] 作为桌面端应用运行（macOS）
* [x] 作为安卓端应用运行
* [x] 作为 iOS 端应用运行（未签名的 IPA，需自行签名安装）
* [ ] 作为 Web 端应用运行——后期
* [ ] 通过脚本驱动同一个核心，提供可编程 API
* [x] 界面支持英文、日文、简体中文和繁体中文
* [x] 外观可选默认配色或广场配色，浅色、深色或跟随系统
* [x] 有新版本时提醒你
* [x] 每页第一次打开时用气泡提示画面上看不出来的操作，每台设备只讲一次，更新后只讲新加的功能
* [ ] 将成绩上传到菌菌

## 恕我直言

本项目是**非官方**的鼓众客户端, 本项目与万代南梦宫娱乐没有任何关系，也未获得其授权或背书。太鼓の達人、ドンだー広場均为南梦宫所属

鼓众广场是南梦宫的服务, 为了不被南梦宫ban, App 对它很克制: 同时最多 5 个读取、写入一次一个, 请求失败不会自动重试, 每张图只拿一次就存在本机, 登出后立刻停下

**歌曲资料来自社区。** 作者、星级、BPM 和其他语言的歌名来自 [taiko.wiki](https://taiko.wiki/) 和中文的 [太鼓之達人維基](https://taiko.fandom.com/zh/)（其歌名按 CC BY-SA 使用）。谱面图由 [TJA Renderer](https://github.com/jack9966qk/TJARenderer)（MIT）画出：默认用本项目放在 GitHub Pages 上的 [ABTH CDN](https://hicirtech.github.io/abth-cdn/) 预先画好、压缩过的图；也可以在设备上现画，或者在设置里改用 taiko.wiki 链接的图片，它们存放在它自己的服务器、[太鼓の達人 譜面とかWiki](https://wikiwiki.jp/taiko-fumen/) 和 Imgur 上。Rating 按 [OurTaikoWiki](https://github.com/OurTaiko/OurTaikoWiki) 的第一版或第二版 Rating 计算（MIT）：第一版用 [FumenDB](https://fumen-database.com/) 测量、OurTaiko 公开的谱面定数和测量值（OurTaiko 还没公开的谱面，由 ABTH CDN 经 FumenDB 许可提供），第二版用 OurTaiko 自己的定数。谱面的烈度和画出的谱面图来自 TJADB 社区的谱面文件 [ESE](https://ese.tjadataba.se/ESE/ESE)，按 OurTaiko 的对应表对上歌曲：ABTH CDN 随 ESE 的更新画图并算出数字，ABTH CDN 答不上来、或要在设备上现画时，App 才直接读取 ESE。两者都只保存算出的数字和画好的图，从不保存谱面。App 只读取它们公开的内容，不会向它们发送你的任何数据。

这套工具会以你的身份登录，并操作你真实的太鼓资料: 数据无价, 谨慎操作

## 更多

* [Wiki](https://github.com/HicirTech/A-Better-Taiko-Hiroba/wiki) —— 鼓众广场本身是如何运作的：
  每个页面、每个写入端点的真实请求与响应，以及目前仍未确认的部分
* [构建应用](gui/README.md) —— 从源码构建、运行、测试和发布应用

## 许可证

[MIT](./LICENSE)。
