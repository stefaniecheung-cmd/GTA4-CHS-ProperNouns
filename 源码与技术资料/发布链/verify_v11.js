/* verify_v11.js - independent offline verification of 成品包v8 (= v1.1 payload, rebased to 2026-11-16 base).
   Checks: pack files & hashes / gxt structure & round-trip / ledger traceability / newbase adoption /
   V11 term replacements / charset gate / M4j font / mapfix embedded table / bas & docs / sync. */
const fs = require('fs');
const crypto = require('crypto');
const { parseGxt, buildGxt } = require('./gxt_io.js');
const PROJ = 'E:/SteamLibrary/steamapps/common/Grand Theft Auto IV/汉化补丁工程/';
const B = PROJ + '03-补丁构建/';
const V8 = B + '成品包v8/', V7 = B + '成品包v7/';
const OLD = B + '备份原版/american.gxt';
const NEWB = 'E:/SteamLibrary/steamapps/common/Grand Theft Auto IV/汉化补丁工程/03-补丁构建/备份原版/2026-11-16_原补丁_american.gxt';
const CHAPS = { '本体': 'update/common/text/american.gxt', 'TLAD': 'update/TLAD/common/text/american.gxt', 'TBoGT': 'update/TBoGT/common/text/american.gxt' };
const md5 = p => crypto.createHash('md5').update(fs.readFileSync(p)).digest('hex');
const rd = p => fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '');

let OK = 0, FAIL = 0;
function chk(cond, msg) { if (cond) { OK++; console.log('  [OK]   ' + msg); } else { FAIL++; console.log('  [FAIL] ' + msg); } }

/* ---------- 1. pack files & hashes ---------- */
console.log('=== 1. 包内文件与哈希 ===');
const need = [
  ...Object.values(CHAPS),
  'update/pc/textures/fonts.wtd', 'update/TLAD/pc/textures/fonts.wtd', 'update/TBoGT/pc/textures/fonts.wtd',
  'plugins/GTA4.CHS/char_table.dat', 'plugins/mapfix.asi',
  '_ORIGINAL_american.gxt', '_ORIGINAL_american_tlad.gxt', '_ORIGINAL_american_tbogt.gxt',
  '_ORIGINAL_char_table.dat', '_ORIGINAL_fonts_pc.wtd', '_ORIGINAL_fonts_tlad.wtd', '_ORIGINAL_fonts_tbogt.wtd',
  '安装.bat', '卸载.bat', '说明.txt', '人名对照表.txt', '地名对照表.txt', '车名对照表.txt', '街名对照表.txt', '剧情专名对照表.txt', '地图区名对照表.md',
];
const missingFiles = need.filter(r => !fs.existsSync(V8 + r));
chk(missingFiles.length === 0, '必要文件齐全 (' + (need.length - missingFiles.length) + '/' + need.length + (missingFiles.length ? ' 缺: ' + missingFiles.join(',') : '') + ')');
chk(md5(V8 + 'plugins/GTA4.CHS/char_table.dat') === md5(B + 'M4j字库包/plugins/GTA4.CHS/char_table.dat'), 'char_table.dat == M4j字库包');
chk(['update/pc/textures/fonts.wtd', 'update/TLAD/pc/textures/fonts.wtd', 'update/TBoGT/pc/textures/fonts.wtd'].every(r => md5(V8 + r) === md5(B + 'M4j字库包/' + r)), '三章 fonts.wtd == M4j字库包');
chk(md5(V8 + 'plugins/mapfix.asi') === md5(PROJ + '01-逆向草稿/procdiag/mapfix.asi'), 'mapfix.asi == procdiag 编译产物');
chk(md5(V8 + '_ORIGINAL_american.gxt') === md5(NEWB), '_ORIGINAL_american.gxt == 2026-11-16 新版原补丁本体 gxt');
const PR = B + '备份原版/pristine/';
const prMap = [['_ORIGINAL_char_table.dat', 'char_table.dat'], ['_ORIGINAL_fonts_pc.wtd', 'fonts_pc.wtd'], ['_ORIGINAL_fonts_tlad.wtd', 'fonts_tlad.wtd'], ['_ORIGINAL_fonts_tbogt.wtd', 'fonts_tbogt.wtd']];
chk(prMap.every(([a, b]) => md5(V8 + a) === md5(PR + b)), '其余 _ORIGINAL_* 字库/字表 == pristine');
chk(md5(V8 + '_ORIGINAL_american_tlad.gxt') === md5(B + '备份原版/american_tlad.gxt') && md5(V8 + '_ORIGINAL_american_tbogt.gxt') === md5(B + '备份原版/american_tbogt.gxt'), 'DLC _ORIGINAL gxt == 备份原版（与新版原补丁一致）');

/* ---------- 2. gxt structure & round-trip ---------- */
console.log('=== 2. gxt 结构 / 往返 / 键集 ===');
const g7 = {}, g8 = {};
for (const [tag, rel] of Object.entries(CHAPS)) {
  g7[tag] = parseGxt(V7 + rel); g8[tag] = parseGxt(V8 + rel);
  const a = g7[tag], b = g8[tag];
  chk(a.recs.length === b.recs.length && b.recs.length > 0, tag + ' 组数与 v7 一致 (' + b.recs.length + ')');
  let ka = 0, kb = 0; for (const r of a.recs) ka += r.items.length; for (const r of b.recs) kb += r.items.length;
  chk(ka === kb, tag + ' 条目数一致 (' + kb + ')');
  const keyset = g => { const s = new Set(); for (const r of g.recs) { const n = r.name.replace(/\0.*$/, ''); for (const it of r.items) s.add(n + ':' + (it.hash >>> 0)); } return s; };
  const sa = keyset(a), sb = keyset(b);
  let same = sa.size === sb.size; if (same) for (const k of sa) if (!sb.has(k)) { same = false; break; }
  chk(same, tag + ' 组名+哈希键集合与 v7 完全一致 (' + sb.size + ')');
  const rt = buildGxt(b);
  chk(rt.equals(fs.readFileSync(V8 + rel)), tag + ' 回读重建字节级等于写入文件');
}

/* ---------- 3. ledger traceability ---------- */
console.log('=== 3. V11改动明细 溯源 ===');
const led = rd(B + 'V11改动明细.tsv').split(/\r?\n/).slice(1).filter(x => x.trim()).map(l => l.split('\t'));
const chgRows = led.filter(c => c[3] !== '适配-错位两条保留我方');
let traceBad = 0;
for (const tag of Object.keys(CHAPS)) {
  const a = g7[tag], b = g8[tag];
  const exp = new Map();
  for (const c of chgRows) if (c[0] === tag) exp.set(c[1] + ':' + (parseInt(c[2], 16) >>> 0), [c[4], c[5]]);
  let nChg = 0;
  for (let i = 0; i < a.recs.length; i++) {
    const na = a.recs[i].name.replace(/\0.*$/, '');
    for (let k = 0; k < a.recs[i].items.length; k++) {
      const ia = a.recs[i].items[k], ib = b.recs[i].items[k];
      if ((ia.hash >>> 0) !== (ib.hash >>> 0)) { traceBad++; continue; }
      if (ia.s !== ib.s) {
        nChg++;
        const key = na + ':' + (ia.hash >>> 0);
        const cl = x => String(x == null ? '' : x).replace(/[\t\r\n]+/g, ' ');
        const e = exp.get(key);
        if (!e || e[0] !== cl(ia.s) || e[1] !== cl(ib.s)) traceBad++;
      }
    }
  }
  chk(nChg === exp.size, tag + ' 实际变更条目 ' + nChg + ' == 台账 ' + exp.size);
}
chk(traceBad === 0, '每条变更都能在 V11改动明细 中逐条找到 (不符 ' + traceBad + ')');
chk(led.filter(c => c[3] === '适配-采纳新版').length === 6 && led.filter(c => c[3] === '适配-双方译文取新版').length === 14 && led.filter(c => c[3] === '适配-错位两条保留我方').length === 2, '新版适配台账: 直接采纳 6 + 双方译文取新版 14 + 错位两条保留我方 2');

/* ---------- 4. newbase adoption values ---------- */
console.log('=== 4. 新版适配取值 ===');
{
  const oldM = new Map(), newM = new Map(), v7M = new Map(), v8M = new Map();
  for (const r of parseGxt(OLD).recs) for (const it of r.items) oldM.set(r.name.replace(/\0.*$/, '') + ':' + (it.hash >>> 0), it.s);
  for (const r of parseGxt(NEWB).recs) for (const it of r.items) newM.set(r.name.replace(/\0.*$/, '') + ':' + (it.hash >>> 0), it.s);
  for (const r of g7['本体'].recs) for (const it of r.items) v7M.set(r.name.replace(/\0.*$/, '') + ':' + (it.hash >>> 0), it.s);
  for (const r of g8['本体'].recs) for (const it of r.items) v8M.set(r.name.replace(/\0.*$/, '') + ':' + (it.hash >>> 0), it.s);
  const KEEPO = new Set([0x07b634a4, 0x2ee202fb]);
  let changed = 0, adoptOK = 0, adoptN = 0, confOK = 0, conflictN = 0, bothNewOK = 0, bothNewN = 0;
  for (const [k, nv] of newM) {
    const ov = oldM.get(k); if (ov === undefined || ov === nv) continue; changed++;
    const h = parseInt(k.split(':')[1], 10);
    const v7v = v7M.get(k), v8v = v8M.get(k);
    if (v7v === ov) { adoptN++; if (v8v === nv) adoptOK++; }
    else if (KEEPO.has(h)) { conflictN++; if (v8v === v7v) confOK++; }
    else { bothNewN++; const nvN = nv.replace(/……/g, '...').replace(/…/g, '...'); if (v8v === nvN) bothNewOK++; }
  }
  chk(changed === 22, '新版 vs 旧版差异键 = 22 (got ' + changed + ')');
  chk(adoptN === 6 && adoptOK === 6, '我方未改的 6 条已采纳新版值 (' + adoptOK + '/' + adoptN + ')');
  chk(bothNewN === 14 && bothNewOK === 14, '双方都译过的 16 条里 14 条取新版译文 (' + bothNewOK + '/' + bothNewN + ')');
  chk(conflictN === 2 && confOK === 2, '错位两条 (07b634a4/2ee202fb) 保留我方 v7 值 (' + confOK + '/' + conflictN + ')');
}

/* ---------- 5. V11 terms ---------- */
console.log('=== 5. V11 改译结果 ===');
const OLDT = ['星汇广场', '星光路口', '韦斯代克', '波汉', '追逐角', '格雷西', '亚历克斯', '罪城', '奥尔德尼州立监狱'];
const cntAll = {};
for (const tag of Object.keys(CHAPS)) {
  let big = ''; for (const r of g8[tag].recs) for (const it of r.items) big += it.s + '\n';
  cntAll[tag] = big;
  const left = OLDT.filter(t => big.includes(t));
  chk(left.length === 0, tag + ' 旧译名残留 = 0' + (left.length ? ' (' + left.join(',') + ')' : ''));
}
chk(cntAll['本体'].split('星光广场').length - 1 === 21 && cntAll['TLAD'].split('星光广场').length - 1 === 2 && cntAll['TBoGT'].split('星光广场').length - 1 === 14, '星光广场 计数 本体21/TLAD2/TBoGT14');
chk(cntAll['本体'].split('韦斯特代克').length - 1 === 17, '韦斯特代克 本体 17');
chk(cntAll['本体'].split('蔡斯岬').length - 1 === 13, '蔡斯岬 本体 13');
chk(cntAll['本体'].split('艾莉克斯').length - 1 === 85, '艾莉克斯 本体 85 处（82 条）');
chk(!cntAll['TLAD'].includes('艾莉克斯') && !cntAll['TBoGT'].includes('艾莉克斯'), 'DLC 章无 艾莉克斯（DLC 的 Alex 仅在英文 CREDIT，未动）');
chk(cntAll['本体'].split('罪恶城').length - 1 === 13, '罪恶城 本体 13');
chk(cntAll['本体'].split('伯翰').length - 1 === 109 && cntAll['TLAD'].split('伯翰').length - 1 === 49 && cntAll['TBoGT'].split('伯翰').length - 1 === 18, '伯翰 计数 本体109/TLAD49/TBoGT18');
chk(cntAll['本体'].split('格蕾西').length - 1 === 58 && cntAll['TBoGT'].split('格蕾西').length - 1 === 82, '格蕾西 计数 本体58/TBoGT82');
chk(cntAll['本体'].split('奥尔德尼州立惩教所').length - 1 === 5 && cntAll['TLAD'].split('奥尔德尼州立惩教所').length - 1 === 6, '奥尔德尼州立惩教所 计数 本体5/TLAD6');
{
  const r = g8['本体'].recs.find(r => r.name.replace(/\0.*$/, '') === 'MAIN');
  const it = r.items.find(x => (x.hash >>> 0) === 0x2b26f456);
  chk(!!it && it.s === '公爵', '车名 Dukes (2b26f456) == 公爵');
  chk(cntAll['本体'].split('公爵区').length - 1 > 50, '地名/对白里的 公爵区 仍在 (' + (cntAll['本体'].split('公爵区').length - 1) + ' 处)');
}

/* ---------- 6. charset gate (M4j 3581) ---------- */
console.log('=== 6. 字库硬闸 / M4j ===');
const ctRaw = fs.readFileSync(V8 + 'plugins/GTA4.CHS/char_table.dat');
const nct = ctRaw.readUInt32LE(0); const cps = []; for (let i = 0; i < nct; i++) cps.push(ctRaw.readUInt32LE(4 + i * 4));
const cpSet = new Set(cps);
chk(nct === 3581 && ctRaw.length === 4 + 3581 * 4, 'char_table 3,581 条, 文件 ' + ctRaw.length + ' B');
let asc = true; for (let i = 1; i < nct; i++) if (cps[i] <= cps[i - 1]) asc = false;
chk(asc, 'char_table 严格升序无重复');
chk(cpSet.has(0x5CAC), '含新字 岬 U+5CAC');
{
  const ct7 = fs.readFileSync(V7 + 'plugins/GTA4.CHS/char_table.dat'); const n7 = ct7.readUInt32LE(0);
  const s7 = new Set(); for (let i = 0; i < n7; i++) s7.add(ct7.readUInt32LE(4 + i * 4));
  chk([...s7].every(c => cpSet.has(c)), 'v7 的 3,580 字全部保留 (超集)');
  let bad = 0;
  for (const tag of Object.keys(CHAPS)) {
    const a = g7[tag], b = g8[tag];
    for (let i = 0; i < a.recs.length; i++) for (let k = 0; k < a.recs[i].items.length; k++) {
      const sa = a.recs[i].items[k].s, sb = b.recs[i].items[k].s;
      if (sa !== sb) for (const ch of sb) { const cp = ch.codePointAt(0); if (cp >= 0x80 && !sa.includes(ch) && !cpSet.has(cp)) bad++; }
    }
  }
  chk(bad === 0, '全部变更条目无新增表外字 (' + bad + ')');
}

/* ---------- 7. mapfix / zone_table ---------- */
console.log('=== 7. mapfix / zone_table ===');
{
  const asi = fs.readFileSync(V8 + 'plugins/mapfix.asi');
  const has = s => asi.indexOf(Buffer.from(s, 'utf16le')) >= 0;
  const must = ['星光广场', '韦斯特代克', '蔡斯岬', '伯翰', '南伯翰', '奥尔德尼州立惩教所', '证券交易所', '中央公园', '自由城'];
  const no = ['星汇广场', '韦斯代克', '波汉', '追逐角', '奥尔德尼州立监狱'];
  chk(must.every(has), 'mapfix.asi 内嵌新译名齐全 (' + must.join('/') + ')');
  chk(!no.some(has), 'mapfix.asi 不含旧译名');
  const zh = fs.readFileSync(PROJ + '01-逆向草稿/procdiag/zone_table.h', 'latin1');
  chk(/ZONE_COUNT 75/.test(zh), 'zone_table.h ZONE_COUNT 75');
  const ref = rd(PROJ + '01-逆向草稿/procdiag/zone_table_ref.tsv').split(/\r?\n/).slice(1).filter(Boolean);
  chk(ref.length === 75 && ref.some(l => l.startsWith('16\t') && l.includes('蔡斯岬')), 'zone_table_ref 75 行含 蔡斯岬');
}

/* ---------- 8. bats / docs ---------- */
console.log('=== 8. bat / 说明 / 对照表 ===');
{
  const gbkDec = new TextDecoder('gbk');
  const ib = fs.readFileSync(V8 + '安装.bat'), ub = fs.readFileSync(V8 + '卸载.bat');
  const isAscii = b => { for (const x of b) if (x > 127) return false; return true; };
  chk(!isAscii(ib) && !isAscii(ub), '安装/卸载.bat 为 GBK 中文提示');
  chk(ib.includes(Buffer.from('\r\n')) && ub.includes(Buffer.from('\r\n')), 'bat 为 CRLF');
  chk(ib.toString('latin1').includes('chcp 936'), '安装.bat 含 chcp 936');
  const ti = gbkDec.decode(ib), tu = gbkDec.decode(ub);
  chk(ti.includes('v1.1') && ti.includes('2026-11-16'), '安装.bat 版本/前置版本标注 v1.1 + 2026-11-16');
  chk(tu.includes('v1.1'), '卸载.bat 版本标注 v1.1');
  chk(ti.includes('原汉化补丁') && ti.includes('GTA4.CHS.asi'), '安装.bat 保留原补丁检测');
  chk(ti.includes('768441b10bf15a64d8e0550162df6e38') && ti.includes('VER12') && ti.includes('第十一版及之前版本不可用') && ti.includes('第十二版以后的新版本不确定') && ti.includes('本补丁的最新版') && !ti.includes('ver_old'), '安装.bat 版本判断：只判第十二版指纹；非第十二版照常安装并在结尾提示');
  chk(!ti.includes('2024-09-13'), '安装.bat 全篇 2026-11-16 措辞（无旧版日期）');
  const sm = rd(V8 + '说明.txt');
  const DECL = '本汉化补丁仅供交流学习使用，任何组织或个人不得将此用于任何形式的商业目的，对此产生的一切后果由使用者自负，本组将不对此负任何责任。';
  chk(sm.includes(DECL), '说明.txt 逐字保留原汉化组声明全文');
  chk(sm.includes('v1.1') && sm.includes('2026-11-16') && sm.includes('3,581') && sm.includes('蔡斯岬') && sm.includes('艾莉克斯'), '说明.txt 含 v1.1/新版/3581/新译名');
  chk(sm.includes('无名汉化组') && sm.includes('贴吧吧友'), '说明.txt 保留署名沿革');
  const docFiles = ['人名对照表.txt', '地名对照表.txt', '车名对照表.txt', '街名对照表.txt', '剧情专名对照表.txt', '地图区名对照表.md'];
  let oldLeft = [];
  for (const f of docFiles) { const t = rd(V8 + f); for (const o of OLDT) if (t.includes(o)) oldLeft.push(f + ':' + o); }
  chk(oldLeft.length === 0, '包内 5 对照表 + 地图区名对照表 无旧译名残留' + (oldLeft.length ? ' (' + oldLeft.join(',') + ')' : ''));
  chk(rd(V8 + '地图区名对照表.md').includes('星光广场') && rd(V8 + '地图区名对照表.md').includes('蔡斯岬'), '地图区名对照表.md 含 星光广场/蔡斯岬');
}
{
  const mt = rd(PROJ + '翻译对照表-最新.md');
  const newT = ['星光广场', '韦斯特代克', '伯翰', '蔡斯岬', '格蕾西', '艾莉克斯', '罪恶城', '奥尔德尼州立惩教所'];
  chk(newT.every(t => mt.includes(t)), '翻译对照表-最新.md 含全部 8 个新译名');
  chk(mt === rd(PROJ + '项目收尾/翻译对照表-最新.md'), '翻译对照表-最新.md == 项目收尾 副本');
  const oldMiss = ['格雷西', '亚历克斯'].filter(t => mt.includes(t));
  chk(oldMiss.length === 0, '翻译对照表-最新.md 无旧人名 格雷西/亚历克斯 残留');
}

console.log('');
console.log('================ verify_v11: ' + OK + ' OK / ' + FAIL + ' FAIL ================');
process.exit(FAIL ? 1 : 0);
