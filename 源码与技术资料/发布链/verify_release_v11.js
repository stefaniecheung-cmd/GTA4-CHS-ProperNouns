/* verify_release_v11.js - v1.1 发布包 + 项目收尾 离线校验。
   断言：载荷/回滚基底/bat 与 成品包v8 逐字节一致；bat GBK+CRLF 且含原补丁检测+版本检测(269824)+防呆；
   声明/使用说明/更新日志 必需文案逐字在位；对照表与未翻译清单同源于工程权威文件；
   源码与技术资料 22 文件；未生成 zip。 */
const fs = require('fs');
const PROJ = 'E:/SteamLibrary/steamapps/common/Grand Theft Auto IV/汉化补丁工程/';
const B = PROJ + '03-补丁构建/';
const V8 = B + '成品包v8/';
const REL = PROJ + 'GTA4汉化补丁之补丁（含AI翻译）v1.1/';
const FIN = PROJ + '项目收尾/';
let OK = 0, FAIL = 0;
function chk(c, m) { if (c) { OK++; console.log('  [OK]   ' + m); } else { FAIL++; console.log('  [FAIL] ' + m); } }
const ex = p => fs.existsSync(p);
const eq = (a, b) => ex(a) && ex(b) && fs.readFileSync(a).equals(fs.readFileSync(b));
const rd = p => ex(p) ? fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '') : '';
const decGbk = p => new TextDecoder('gbk').decode(fs.readFileSync(p));

console.log('=== 1. 载荷 / 回滚基底 / bat == 成品包v8 ===');
const PAY = [
  'plugins/GTA4.CHS/char_table.dat', 'plugins/mapfix.asi',
  'update/pc/textures/fonts.wtd', 'update/TLAD/pc/textures/fonts.wtd', 'update/TBoGT/pc/textures/fonts.wtd',
  'update/common/text/american.gxt', 'update/TLAD/common/text/american.gxt', 'update/TBoGT/common/text/american.gxt',
  '_ORIGINAL_char_table.dat', '_ORIGINAL_fonts_pc.wtd', '_ORIGINAL_fonts_tlad.wtd', '_ORIGINAL_fonts_tbogt.wtd',
  '_ORIGINAL_american.gxt', '_ORIGINAL_american_tlad.gxt', '_ORIGINAL_american_tbogt.gxt',
  '安装.bat', '卸载.bat',
];
let eqN = 0; for (const p of PAY) { if (eq(REL + p, V8 + p)) eqN++; else console.log('    [x] ' + p); }
chk(eqN === PAY.length, '载荷+回滚基底+bat 全等 成品包v8（' + eqN + '/' + PAY.length + '）');

console.log('=== 2. 安装.bat / 卸载.bat ===');
for (const f of ['安装.bat', '卸载.bat']) {
  const raw = fs.readFileSync(REL + f);
  const t = decGbk(REL + f);
  chk(raw.includes(Buffer.from('\r\n')) && !/[^\r]\n/.test(t), f + ' CRLF');
  chk(/^@echo off\r?\nchcp 936 >nul/.test(t), f + ' 首行 chcp 936（GBK 中文提示）');
  chk(t.includes('[错误]') && t.includes('[完成]'), f + ' 中文提示在位');
  chk(!raw.every(x => x < 128), f + ' 非纯 ASCII（确为中文编码）');
  chk(!t.includes('GTA4.CHS-master') && !t.includes('汉化补丁工程'), f + ' 不引用工程/源码目录');
  chk(t.includes(':trygame') && t.includes('GTAIV.exe'), f + ' 自动定位（GTAIV.exe 存在性判定）');
  chk(t.includes('Rockstar Games\\Grand Theft Auto IV') && t.includes('libraryfolders.vdf') && t.includes('Software\\Valve\\Steam'), f + ' 注册表+Steam 库列表探测');
  chk(t.includes('%PKG%..'), f + ' 相对路径探测');
}
const it = decGbk(REL + '安装.bat');
chk(it.includes('if exist "!GAME!\\plugins\\GTA4.CHS.asi" goto orig_ok') && it.includes('if exist "!GAME!\\GTA4.CHS.asi" goto orig_ok'), '原补丁检测：plugins 子目录优先 + 根目录兜底');
chk(it.includes('https://github.com/ckeleshi/GTA4.CHS') && it.includes('https://b9348.pages.dev/'), 'GitHub/官网链接在位');
chk(it.includes('未检测到原汉化补丁') && it.includes('exit /b 1') && it.includes(':orig_ok'), '未检出即中止');
chk(it.includes('768441b10bf15a64d8e0550162df6e38') && it.includes('VER12') && it.includes('第十一版及之前版本不可用') && it.includes('第十二版以后的新版本不确定') && it.includes('本补丁的最新版') && !it.includes('ver_old'), '原补丁版本判断：只判第十二版指纹；非第十二版照常安装并在结尾提示');
chk(it.includes('2026-11-16') && !it.includes('2024-09-13'), '安装.bat 前置/提示统一使用 2026-11-16 措辞');
chk(it.includes('_ORIGINAL_char_table.dat') && it.includes('mapfix.asi'), '安装覆盖 7 文件+mapfix');
chk(it.includes('set "FAILED=0"') && it.includes('attrib -r ') && it.includes('exit /b 1'), '安装失败计数+只读清除+中止');
chk(it.includes('被解压进了游戏目录本身') && it.includes('PKGN') && it.includes('GAMEN'), '防呆：包解压进游戏目录时明确提示并中止');
const ut = decGbk(REL + '卸载.bat');
chk(ut.includes('_ORIGINAL_') && /del \/f \/q "!GAME!\\plugins\\mapfix.asi"/.test(ut), '卸载还原+删 mapfix（绝对路径）');
chk(ut.includes('set "FAILED=0"') && ut.includes('exit /b 1'), '卸载失败计数与中止');
chk(ut.includes('v1.1'), '卸载.bat 版本标注 v1.1');

console.log('=== 3. 声明.txt ===');
const sm = rd(REL + '声明.txt');
chk(sm.includes('本补丁由 Non-ID、华 借助 AI 工具制作'), '制作声明逐字在位');
chk(sm.includes('ghh213014@163.com'), '反馈邮箱在位');
chk(sm.includes('免责声明') && sm.includes('一切后果由使用者自负'), '免责声明在位');
chk(sm.includes('基于 GTA4 简中补丁 2026-11-16 版（第十二版）'), '基于原补丁 2026-11-16 版声明在位');
chk(sm.includes('无名汉化组') && sm.includes('贴吧吧友') && sm.includes('接棒'), '原补丁沿革在位');
chk(sm.includes('本汉化补丁仅供交流学习使用，任何组织或个人不得将此用于任何形式的商业目的，对此产生的一切后果由使用者自负，本组将不对此负任何责任。'), '原汉化补丁声明逐字保留全文');
chk(sm.includes('不收费') && sm.includes('不引入任何破解'), '免费+不引入破解');
chk(!sm.includes('本补丁是官方'), '不自称官方');

console.log('=== 4. 使用说明.txt / 更新日志.txt / README / 分享链接 ===');
const sy = rd(REL + '使用说明（必读）.txt');
for (const k of ['必须先安装原汉化补丁 2026-11-16 版（第十二版）', '安装.bat', '卸载.bat', '未检测到原汉化补丁', '检测到原汉化补丁不是 2026-11-16 第十二版', '768441b10bf15a64d8e0550162df6e38', '回退到', '自动定位游戏本体', 'github.com/ckeleshi/GTA4.CHS', 'mapfix.asi', '问号', '杀毒', '莱尔･里瓦斯 (Lyle)', '未翻译内容清单', '3,581', '源码与技术资料']) chk(sy.includes(k), '使用说明含: ' + k.slice(0, 30));
const ul = rd(REL + '更新日志.txt');
chk(ul.includes('v1.1（2026-12-16）') && ul.includes('v1.0（2026-09-19）初版'), '更新日志含 v1.1 新条目 + v1.0 原文');
chk(ul.includes('2026-11-16') && ul.includes('蔡斯岬') && ul.includes('艾莉克斯') && ul.includes('3,581') && ul.includes('768441b10bf15a64d8e0550162df6e38') && ul.includes('第十一版及之前版本不可用') && ul.includes('1,611') && ul.includes('洛佩兹') && ul.includes('12,372'), '更新日志关键数字/译名在位');
const rm = rd(REL + 'README.md');
chk(rm.includes('v1.1') && rm.includes('2026-11-16') && rm.includes('仅适配 2026-11-16 第十二版') && rm.includes('源码与技术资料'), 'README v1.1 + 新版前置 + 技术资料节');
const sh = rd(REL + '分享链接.txt');
chk(sh.includes('v1.1') && sh.includes('github.com/ghh-6/GTA4-CHS-ProperNouns') && sh.includes('2026-11-16'), '分享链接.txt v1.1 + 仓库 + 新版前置');

console.log('=== 5. 对照表与未翻译清单同源 ===');
chk(eq(REL + '翻译对照表.md', PROJ + '翻译对照表-最新.md'), '发布包 翻译对照表.md == 翻译对照表-最新.md');
chk(eq(REL + '未翻译内容清单.tsv', FIN + '未翻译内容清单.tsv'), '发布包 未翻译内容清单.tsv == 项目收尾版');
chk(eq(FIN + '翻译对照表-最新.md', PROJ + '翻译对照表-最新.md'), '项目收尾 对照表副本一致');
chk(eq(REL + '地图区名对照表.md', FIN + '地图区名对照表.md'), '地图区名对照表.md == 项目收尾版');
const un = rd(FIN + '未翻译内容清单.tsv').split(/\r?\n/);
chk(un[0] === '类别\t原文\t出处\t不翻译原因', '未翻译清单表头正确');
chk(un.length - 2 === 9346, '未翻译清单数据行数 ' + (un.length - 2) + '（应为 9346）');
const bom = fs.readFileSync(FIN + '未翻译内容清单.tsv');
chk(bom[0] === 0xEF && bom[1] === 0xBB && bom[2] === 0xBF, '未翻译清单带 BOM');

console.log('=== 6. 项目收尾四文档 ===');
for (const f of ['翻译对照表-最新.md', '未翻译内容清单.tsv', '项目日志.md', '技术原理.md', '地图区名对照表.md']) chk(ex(FIN + f) && fs.statSync(FIN + f).size > 1000, '项目收尾/' + f);
chk(rd(FIN + '项目日志.md').includes('v1.1：以原汉化 2026-11-16 第十二版为基线重建'), '项目日志含 v1.1 小节');
chk(rd(FIN + '技术原理.md').includes('v1.1 补记'), '技术原理含 v1.1 补记');

console.log('=== 7. 源码与技术资料 ===');
const SRC_REL = REL + '源码与技术资料/';
const SRC = [
  'README.md', '技术原理.md', '项目日志.md',
  'mapfix/mapfix.cpp', 'mapfix/zone_table.h', 'mapfix/build_mapfix.bat', 'mapfix/gen_zone_table_v11.js', 'mapfix/verify_mapfix.js',
  'procdiag/procdiag.cpp', 'procdiag/build_procdiag.bat', 'procdiag/check_reloc.js',
  '工具脚本/gxt_io.js', '工具脚本/zone_map.js', '工具脚本/wtd_font.js', '工具脚本/render_glyphs.ps1',
  '文本引擎/build_m2_patch.js', '文本引擎/build_m10_gxt.js', '文本引擎/build_v7.js', '文本引擎/build_v11.js',
  '发布链/gen_release_v11.js', '发布链/verify_release_v11.js', '发布链/verify_v11.js',
];
let srcN = 0; for (const p of SRC) if (ex(SRC_REL + p)) srcN++;
chk(srcN === SRC.length, '源码与技术资料 22 文件齐备（' + srcN + '/' + SRC.length + '）');
chk(eq(SRC_REL + 'README.md', FIN + '源码与技术资料-README.md'), 'README 导览 == 项目收尾 master');
chk(eq(SRC_REL + '技术原理.md', FIN + '技术原理.md') && eq(SRC_REL + '项目日志.md', FIN + '项目日志.md'), '技术原理/项目日志 == 项目收尾原件');
chk(eq(SRC_REL + 'mapfix/mapfix.cpp', PROJ + '01-逆向草稿/procdiag/mapfix.cpp') && eq(SRC_REL + 'mapfix/zone_table.h', PROJ + '01-逆向草稿/procdiag/zone_table.h'), 'mapfix.cpp/zone_table.h == 工程原件');
chk(eq(SRC_REL + '文本引擎/build_v11.js', PROJ + '01-逆向草稿/build_v11.js') && eq(SRC_REL + '发布链/gen_release_v11.js', PROJ + '01-逆向草稿/gen_release_v11.js') && eq(SRC_REL + '发布链/verify_release_v11.js', PROJ + '01-逆向草稿/verify_release_v11.js') && eq(SRC_REL + '发布链/verify_v11.js', PROJ + '01-逆向草稿/verify_v11.js'), 'v1.1 链脚本自收录 == 工程原件');
const srcAll = [];
(function walkS(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = d + '/' + e.name; if (e.isDirectory()) walkS(p); else srcAll.push(p); } })(SRC_REL);
chk(srcAll.length === 22, '源码与技术资料 实际文件数 = ' + srcAll.length + '（应为 22）');
chk(!srcAll.some(p => /\.(asi|obj|exe|dll|wtd|gxt|dat|log)$/i.test(p)), '不含二进制/日志文件');

console.log('=== 8. 封包状态 ===');
const zips = fs.readdirSync(PROJ).filter(f => /v1\.1.*\.zip$/i.test(f));
chk(zips.length === 0, '未生成 zip（用户自行压缩）' + (zips.length ? ': ' + zips.join(',') : ''));

console.log('');
console.log('================ verify_release_v11: ' + OK + ' OK / ' + FAIL + ' FAIL ================');
process.exit(FAIL ? 1 : 0);
