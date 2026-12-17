/* gen_release_v11.js - 生成 v1.1 发布文件夹《GTA4汉化补丁之补丁（含AI翻译）v1.1》。
   载荷 = 成品包v8（8 载荷 + 7 _ORIGINAL_* + 安装/卸载.bat，逐字节复制）；
   文档：声明.txt / 使用说明（必读）.txt / 更新日志.txt（含 v1.0 原文）+ 翻译对照表.md + 未翻译内容清单.tsv + 地图区名对照表.md
        + README.md + 分享链接.txt + 源码与技术资料/（22 文件）；不生成 zip。 */
const fs = require('fs');
const path = require('path');
const PROJ = 'E:/SteamLibrary/steamapps/common/Grand Theft Auto IV/汉化补丁工程/';
const B = PROJ + '03-补丁构建/';
const V8 = B + '成品包v8/';
const REL = PROJ + 'GTA4汉化补丁之补丁（含AI翻译）v1.1/';
const OLDREL = PROJ + 'GTA4汉化补丁之补丁（含AI翻译）v1.0/';
const FIN = PROJ + '项目收尾/';

fs.rmSync(REL, { recursive: true, force: true });
fs.mkdirSync(REL, { recursive: true });

/* 1) 载荷 + 回滚基底 + 安装/卸载.bat（与 成品包v8 逐字节一致） */
const PAY = [
  'plugins/GTA4.CHS/char_table.dat', 'plugins/mapfix.asi',
  'update/pc/textures/fonts.wtd', 'update/TLAD/pc/textures/fonts.wtd', 'update/TBoGT/pc/textures/fonts.wtd',
  'update/common/text/american.gxt', 'update/TLAD/common/text/american.gxt', 'update/TBoGT/common/text/american.gxt',
  '_ORIGINAL_char_table.dat', '_ORIGINAL_fonts_pc.wtd', '_ORIGINAL_fonts_tlad.wtd', '_ORIGINAL_fonts_tbogt.wtd',
  '_ORIGINAL_american.gxt', '_ORIGINAL_american_tlad.gxt', '_ORIGINAL_american_tbogt.gxt',
  '安装.bat', '卸载.bat',
];
for (const p of PAY) {
  fs.mkdirSync(path.dirname(REL + p), { recursive: true });
  fs.copyFileSync(V8 + p, REL + p);
}
console.log('载荷+回滚基底+bat ' + PAY.length + ' 文件 <- 成品包v8');

/* 2) 文档（BOM + CRLF） */
const wtxt = (p, s) => fs.writeFileSync(p, '\uFEFF' + s.replace(/\r?\n/g, '\r\n'), 'utf8');

wtxt(REL + '声明.txt', `========================================================
  GTA4 简中补丁之补丁（含AI翻译）v1.1 — 声明
========================================================

【制作声明】
本补丁由 Non-ID、华 借助 AI 工具制作。

【免责声明】
本补丁按"现状"免费提供，仅供学习交流使用。制作者不对使用本补丁产生的
任何直接或间接损失负责（包括但不限于游戏崩溃、存档损坏、系统故障），
一切后果由使用者自负。本补丁为非官方同人修改，与 Rockstar Games /
Take-Two Interactive 无任何关联。

【反馈联系】
邮箱：ghh213014@163.com

【基于原补丁制作】
本补丁是基于 GTA4 简中补丁 2026-11-16 版（第十二版）制作的补充层（"补丁的补丁"）。
该原补丁由 无名汉化组 于 2016 年底立项，2019 年停工后由 GTA4 贴吧吧友
接棒续作、于三年后完工（2024-09-13 版首发，2026-11-16 为第十二版）。
本补丁不包含原补丁的任何文件，必须先安装原补丁才能使用；本补丁不修改、
不替换原补丁的 GTA4.CHS.asi。
（v1.1 仅适配 2026-11-16 第十二版；旧版原补丁请使用 v1.0 包。）

【原汉化补丁声明（逐字保留）】
本汉化补丁仅供交流学习使用，任何组织或个人不得将此用于任何形式的商业目的，对此产生的一切后果由使用者自负，本组将不对此负任何责任。

（原补丁署名：无名汉化组立项；名誉组长 倾城、公子；程序 Clans、MR 及后续维护者；
翻译/校对/测试/宣传由 GTA4 贴吧吧友团队完成——完整名单见原补丁《汉化说明.txt》）

【版权与分发】
本补完包同样仅供交流学习、免费分发；不重新打包原补丁、不自称汉化、
不收费、不引入任何破解。原补丁署名与声明已如上逐字保留。
`);

const FAQ = `【常见问题】
1. 安装.bat 提示「未检测到原汉化补丁」
   → 没装原汉化补丁。按提示里的 GitHub/官网链接先装原汉化补丁
     （2026-11-16 第十二版），再重新双击 安装.bat。
2. 安装结尾提示「检测到原汉化补丁不是 2026-11-16 第十二版」
   → 本包仅适配 2026-11-16 第十二版（其 GTA4.CHS.asi 的 MD5 为
     768441b10bf15a64d8e0550162df6e38）。不是第十二版时：第十一版及之前版本不可用；
     第十二版以后的新版本不确定，可能出现问题。如未生效，请把原汉化补丁回退到
     2026-11-16 第十二版（旧版原补丁用户请改用 v1.0 包），或寻找本补丁的最新版。
3. 安装.bat 提示「未能自动定位游戏本体」
   → 把本文件夹放进 GTA4 游戏目录（GTAIV.exe 旁边）再运行；或先用 Steam
     启动过一次游戏让注册表留下路径。仍失败可右键「以管理员身份运行」。
4. 安装.bat 提示 游戏目录缺少 xxx 文件
   → 原补丁不完整，重装原补丁后再试。
5. 游戏里部分中文变成问号 ?
   → 字库文件没装上：重新双击 安装.bat；若装过其它字库类 mod 请先移除。
6. 暂停地图上的区名显示乱码/错字
   → plugins\\mapfix.asi 没装上或被杀毒软件隔离。确认游戏目录
     GTAIV\\plugins\\mapfix.asi 存在，必要时加入杀软白名单后重装。
7. 杀毒软件对 .asi/.bat 报警
   → mapfix.asi 是自研的地图修复插件（开源逻辑：只替换地图区名字符串指针，
     不注入、不联网）；.bat 只做文件复制。请自行判断后加白名单。
8. 开屏卡死/闪退一次
   → 游戏本体偶发 bug（隔离测试证实与本补丁无关），重进一次即可；若持续
     出现，先双击 卸载.bat 回退再排查其它 mod。
9. 某些内容仍是英文
   → 属于有意不翻译的范围（界面菜单词、线上多人内容、制作名单、游戏内
     网站、真实人物/品牌名等），逐条见《未翻译内容清单.tsv》。
10. 警察电脑输入名字的任务（Search and Delete）
   → 需要照抄键入的英文姓名字段特意保留了英文；关键提示句是中英双语
     「莱尔･里瓦斯 (Lyle)」，输入括号里的英文即可通关。
11. 提示「检测到补丁包被解压进了游戏目录本身」
   → 把 zip 重新解压到一个独立文件夹再安装即可（安装.bat 会自动找游戏目录，
     不需要放进游戏目录；解压进去反而装不上、且卸载会把补丁还原掉）。
12. 安装提示「有 N 个文件写入失败，补丁未完整安装」
   → 程序会把失败的文件和系统原始报错打出来。按提示排查：①关闭游戏与 Steam
     后重跑；②游戏目录取消只读（右键属性）；③右键安装.bat「以管理员身份运行」；
     ④杀软拦截就加白名单。全部文件显示 [成功] 才算装好。
13. 想核对某个译名
   → 见《翻译对照表.md》（含人名/区名/地名/二级地名/车名/剧情专名各节）。

【反馈】
邮箱：ghh213014@163.com（附截图与存档位置说明更好）
`;

wtxt(REL + '使用说明（必读）.txt', `========================================================
  GTA4 简中补丁之补丁（含AI翻译）v1.1 — 使用说明
========================================================

【这是什么】
在 GTA4 简中补丁 2026-11-16 版（第十二版；无名汉化组立项、停工后由 GTA4 贴吧
吧友接手完成）之上，把原补丁故意保留英文的
人名/地名/车名等专有名词、以及整句漏译的任务对白/电话/短信/邮件
补成中文。覆盖三章：本体 / 失落与诅咒(TLAD) / 夜生活之曲(TBoGT)。
附带一个独立小插件 mapfix.asi，修复暂停地图区名的乱码问题。

【前置条件（重要）】
1. 游戏：GTA4 完整版 1.2.0.43（三合一）。
2. 必须先安装原汉化补丁 2026-11-16 版（第十二版）。
   安装.bat 会自动检测：①是否存在原补丁（认 GTA4.CHS.asi）；未装会给出原补丁的
   GitHub 链接（https://github.com/ckeleshi/GTA4.CHS，官网
   https://b9348.pages.dev/）并中止。
   ②版本判断（GTA4.CHS.asi 的 MD5）：第十二版（768441b1…）走正常流程；
   不是第十二版也会照常安装，但安装结尾会提示——第十一版及之前版本不可用，
   第十二版以后的新版本不确定，如未生效请把原补丁回退到第十二版或寻找本补丁的最新版。

【安装】
0. 把 zip 解压到一个【独立文件夹】（不要解压进游戏目录、也别把文件合并进去）。
1. 确认游戏没有在运行。
2. 双击 安装.bat —— 会自动定位游戏本体（依次尝试：补丁文件夹相对位置 →
   Rockstar 注册表 → Steam 注册表与 Steam 库列表），**不要求**把本文件夹
   放进游戏目录；当然放进 GTAIV 目录里也可以。
3. 看到「[完成] 全部文件安装成功」即成功；全部提示为中文。
4. 启动游戏。
安装时覆盖 7 个文件（char_table.dat + 三章 fonts.wtd + 三章 american.gxt），
并新增 plugins\\mapfix.asi。覆盖前会把现有文件备份到本文件夹的 _ORIGINAL_*
（文件夹里已附带原版基底，备份不会被覆盖污染）。

【卸载/回退】
双击 卸载.bat：用 _ORIGINAL_* 把 7 个文件还原成原汉化补丁原版（2026-11-16 版），
并删除 mapfix.asi。请勿删除文件夹里的 _ORIGINAL_* 文件。
已装过 v1.0 的用户：装好 2026-11-16 原补丁后直接双击本包 安装.bat 即可。

【本包内容】
  安装.bat / 卸载.bat            安装与回退
  plugins\\GTA4.CHS\\char_table.dat  允许字符名单（3,581 字，含新增的间隔号･与 63 个译名用字）
  plugins\\mapfix.asi             暂停地图区名修复插件
  update\\...\\fonts.wtd ×3       三章字库图（新增字形）
  update\\...\\american.gxt ×3    三章文本字典（专名+整句补译）
  _ORIGINAL_* ×7                 卸载回退基底（=2026-11-16 原汉化补丁原版文件）
  声明.txt / 更新日志.txt        版权与免责声明 / 版本记录
  翻译对照表.md                  全部译名汇总（英中对照）
  未翻译内容清单.tsv             有意不翻译的内容+出处+原因（9,346 行）
  地图区名对照表.md              暂停地图 75 条区名
  源码与技术资料\\               核心源码与工程文档（技术原理/日志/插件源码与脚本）

${FAQ}`);

const oldLog = fs.readFileSync(OLDREL + '更新日志.txt', 'utf8').replace(/^\uFEFF/, '');
const v10part = oldLog.slice(oldLog.indexOf('v1.0（2026-09-19）初版')).replace(/\r\n/g, '\n').trimEnd();
wtxt(REL + '更新日志.txt', `========================================================
  GTA4 简中补丁之补丁（含AI翻译）— 更新日志
========================================================

v1.1（2026-12-16）适配新版原补丁 + 9 项译名修订
  【基线重建：以原汉化补丁 2026-11-16 第十二版为基线】
  - 新版原补丁本体 american.gxt 的 22 条译文更新已整合：我方未改过的 6 条
    （FusionFix 新选项词「仅限图标」「中文」「默认」、神之子石纹西装、© 声明、
    GCCC1AU 病句修正）采纳新版；双方都译过的 16 条"死亡隧道"(DM3AUD) 字幕中
    14 条采纳新版译文（其中 143ecdb5 的「……」字库无此码点，按我方惯例写作
    "..."）；仅 2 条（07b634a4 / 2ee202fb，新版译文与英文原文串位）保留我方
    v7 译文（含人名译法 艾登･奥马利）。
  - 新版原补丁的 GTA4.CHS.asi / FusionFix 5.1.2 等文件一律原样保留、本包不动。
  - 回滚基底 _ORIGINAL_american.gxt 换为 2026-11-16 新版原补丁本体 gxt。
  【9 项译名修订（三章同步；名词表/对照表/mapfix 同步）】
  - 车名 Dukes：公爵区→公爵（只改载具模型名键 2b26f456；地名/对白里"公爵区"不动）
  - Westdyke：韦斯代克→韦斯特代克
  - Star Junction：星汇广场→星光广场
  - 人名 Alex（尼克的女友 Alex Chilton）：亚历克斯→艾莉克斯（本体 82 条；
    DLC 仅 CREDIT 英文制作名单里的 Alex 不受影响、保持英文）
  - Bohan：波汉→伯翰（含 南波汉→南伯翰）
  - Alderney State Correctional Facility：奥尔德尼州立监狱→奥尔德尼州立惩教所
  - 人名 Gracie：格雷西→格蕾西
  - Vice City：罪城→罪恶城
  - Chase Point：追逐角→蔡斯岬
  - 字库 3,580→3,581（新增「岬」U+5CAC），三章 fonts.wtd 整张重编；
    mapfix.asi 随新译名表重编（75 条真值）。
  【安装器加固】
  - 安装.bat 新增原补丁版本判断（只判是否为 2026-11-16 第十二版，GTA4.CHS.asi 的
    MD5 指纹 768441b10bf15a64d8e0550162df6e38）：是 → 正常流程；不是 → 照常安装，
    但安装结尾提示「检测到原补丁不是第十二版：第十一版及之前版本不可用；第十二版
    以后的新版本不确定，可能出现问题；如未生效请回退到第十二版或寻找本补丁最新版」。
  - v1.1 仅适配 2026-11-16 第十二版；旧版原补丁（2024-09-13）请继续用 v1.0。
  - 未翻译内容清单按 v1.1 实值复核（9,346 行）。

${v10part}
`);

/* 3) 对照表 + 未翻译清单 + 地图区名对照表 */
fs.copyFileSync(PROJ + '翻译对照表-最新.md', REL + '翻译对照表.md');
fs.copyFileSync(PROJ + '翻译对照表-最新.md', FIN + '翻译对照表-最新.md');
fs.copyFileSync(FIN + '未翻译内容清单.tsv', REL + '未翻译内容清单.tsv');
try { fs.copyFileSync(FIN + '地图区名对照表.md', REL + '地图区名对照表.md'); } catch (e) { console.log('[警告] 地图区名对照表.md 复制失败：' + e.message); }

/* 4) README.md / 分享链接.txt */
const GH_REPO = 'https://github.com/ghh-6/GTA4-CHS-ProperNouns';
fs.writeFileSync(REL + 'README.md', [
  '# GTA4 简中补丁之补丁（含 AI 翻译）v1.1',
  '',
  '在原版简中补丁（**2026-11-16 第十二版**，无名汉化组立项、GTA4 贴吧吧友接手完成）之上，补完**专有名词**与**整句漏译**的非官方增补包。',
  '',
  '> v1.1 以 2026-11-16 新版原补丁为基线重建，**仅适配 2026-11-16 第十二版**；旧版原补丁（2024-09-13）请使用 v1.0 包。',
  '',
  '## 内容',
  '',
  '- 人名进入中文：字幕/短信/邮件/通讯录/保龄球邀请/警察数据库/制作名单（三章）',
  '- 地名进入中文：对白与短信地名、暂停地图 74 区名（附 `mapfix.asi` 修复原版地图乱码）、HUD 区域名',
  '- 车名 166 条、街名/桥名/二级地名 600+ 条',
  '- 剧情整句补译 1,611 条（任务对白/电话/短信/邮件/指令句）+ 字幕类 946 条',
  '- 字库扩充至 3,581 字（间隔号及 63 个译名字）',
  '- v1.1 译名修订：车名 Dukes→公爵（仅车名）、Westdyke→韦斯特代克、Star Junction→星光广场、Alex（女友）→艾莉克斯、Bohan→伯翰、Alderney State Correctional Facility→奥尔德尼州立惩教所、Gracie→格蕾西、Vice City→罪恶城、Chase Point→蔡斯岬',
  '',
  '## 安装（摘要）',
  '',
  '1. **先装原版简中补丁 2026-11-16 第十二版**（必需）：https://github.com/ckeleshi/GTA4.CHS ／ https://b9348.pages.dev/',
  '2. 把 zip **解压到独立文件夹**，双击 `安装.bat`（自动定位游戏目录，不必放进游戏目录；会检测原补丁存在与版本）。',
  '3. 卸载：双击 `卸载.bat` 还原到原版补丁状态。',
  '',
  '详见 `使用说明（必读）.txt`、`更新日志.txt`、`声明.txt`、`翻译对照表.md`、`未翻译内容清单.tsv`、`地图区名对照表.md`、`分享链接.txt`。',
  '',
  '## 技术资料（源码与原理）',
  '',
  '本包内 `源码与技术资料/` 收录核心源码与工程文档：',
  '',
  '- `技术原理.md` —— 三层架构、GXT 字典与哈希、字库白名单与补字工艺、mapfix 修复原理；',
  '- `项目日志.md` —— 开发历程与问题复盘（含 v1.1）；',
  '- `mapfix/`、`procdiag/` —— 地图修复插件与根因诊断工具的完整 C++ 源码 + 构建脚本；',
  '- `工具脚本/`、`文本引擎/`、`发布链/` —— GXT/字库工具、文本替换引擎（含 build_v11 基线重建）、发布校验脚本。',
  '',
  '详见 `源码与技术资料/README.md`。',
  '',
  '## 声明',
  '',
  '免费发布，仅供交流学习，**禁止任何商业用途**；不含破解、不改动原补丁文件、不提供游戏本体。',
  '本包在原版补丁之上叠加，原补丁的一切著作权归其作者所有；使用后果由使用者自负。',
  '',
].join('\n'), 'utf8');
fs.writeFileSync(REL + '分享链接.txt', '\uFEFF' + [
  '# 分享链接（GTA4 汉化补丁之补丁 · 含AI翻译 v1.1）',
  '',
  '## GitHub',
  '',
  '- 仓库：' + GH_REPO,
  '- 发布页：' + GH_REPO + '/releases',
  '- （v1.1 压缩包上传后，把 Release 下载链接补在这里）',
  '',
  '## 网盘（百度网盘）',
  '',
  '- （v1.1 压缩包上传后，把分享链接与提取码补在这里）',
  '',
  '## 使用前必读',
  '',
  '1. **必须先安装原汉化补丁（2026-11-16 第十二版）**——本补丁是"补丁的补丁"，不含原补丁文件。',
  '   原补丁获取：GitHub https://github.com/ckeleshi/GTA4.CHS ／ 官网 https://b9348.pages.dev/',
  '   旧版原补丁（2024-09-13）请使用 v1.0 包。',
  '2. 把 zip **解压到一个独立文件夹**（不要解压进游戏目录），双击其中的 `安装.bat` ——',
  '   它会自动定位游戏本体，不需要放进游戏目录；并检测原补丁存在与版本。',
  '3. 本补丁免费，仅供交流学习；请勿用于任何商业用途。详见包内 声明.txt。',
  '',
].join('\r\n'), 'utf8');
console.log('README.md + 分享链接.txt 已随包产出');

/* 5) 源码与技术资料（22 文件） */
const SRC_FILES = [
  ['01-逆向草稿/procdiag/mapfix.cpp', 'mapfix/mapfix.cpp'],
  ['01-逆向草稿/procdiag/zone_table.h', 'mapfix/zone_table.h'],
  ['01-逆向草稿/procdiag/build_mapfix.bat', 'mapfix/build_mapfix.bat'],
  ['01-逆向草稿/procdiag/gen_zone_table_v11.js', 'mapfix/gen_zone_table_v11.js'],
  ['01-逆向草稿/procdiag/verify_mapfix.js', 'mapfix/verify_mapfix.js'],
  ['01-逆向草稿/procdiag/procdiag.cpp', 'procdiag/procdiag.cpp'],
  ['01-逆向草稿/procdiag/build_procdiag.bat', 'procdiag/build_procdiag.bat'],
  ['01-逆向草稿/procdiag/check_reloc.js', 'procdiag/check_reloc.js'],
  ['01-逆向草稿/gxt_io.js', '工具脚本/gxt_io.js'],
  ['01-逆向草稿/zone_map.js', '工具脚本/zone_map.js'],
  ['04-字库工程/wtd_font.js', '工具脚本/wtd_font.js'],
  ['04-字库工程/render_glyphs.ps1', '工具脚本/render_glyphs.ps1'],
  ['01-逆向草稿/build_m2_patch.js', '文本引擎/build_m2_patch.js'],
  ['01-逆向草稿/build_m10_gxt.js', '文本引擎/build_m10_gxt.js'],
  ['01-逆向草稿/build_v7.js', '文本引擎/build_v7.js'],
  ['01-逆向草稿/build_v11.js', '文本引擎/build_v11.js'],
  ['01-逆向草稿/gen_release_v11.js', '发布链/gen_release_v11.js'],
  ['01-逆向草稿/verify_release_v11.js', '发布链/verify_release_v11.js'],
  ['01-逆向草稿/verify_v11.js', '发布链/verify_v11.js'],
  ['项目收尾/技术原理.md', '技术原理.md'],
  ['项目收尾/项目日志.md', '项目日志.md'],
];
const SREL = REL + '源码与技术资料/';
for (const [src, dst] of SRC_FILES) {
  fs.mkdirSync(path.dirname(SREL + dst), { recursive: true });
  fs.copyFileSync(PROJ + src, SREL + dst);
}
fs.copyFileSync(FIN + '源码与技术资料-README.md', SREL + 'README.md');
console.log('源码与技术资料 ' + (SRC_FILES.length + 1) + ' 文件 <- 工程目录');
console.log('>>> gen_release_v11 完成：' + REL);
