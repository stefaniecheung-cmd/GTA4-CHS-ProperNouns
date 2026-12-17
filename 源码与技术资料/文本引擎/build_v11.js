/* build_v11.js - v1.1 overlay ON TOP OF 成品包v7 (v1.0 载荷), rebased to the 2026-11-16 原汉化补丁 base.
   Two layers:
   (A) 新版原补丁适配层: new base's american.gxt differs from old base in 22 keys.
       - 我方未改过的 6 条 -> adopt new base value;
       - 双方都译过的 16 条 (15 DM3AUD 字幕 + ... ) -> keep our v7 value (aligned with English source, 含人名译法).
   (B) V11 text rulings (user 2026-12-16): 9 replacements + car-name-only Dukes.
   Charset gate: M4j 3581 (adds 岬 U+5CAC). Output: 成品包v8 (staged from 成品包v7). = v1.1 payload. */
const fs = require('fs');
const { parseGxt, buildGxt } = require('./gxt_io.js');
const PROJ = 'E:/SteamLibrary/steamapps/common/Grand Theft Auto IV/汉化补丁工程/';
const B = PROJ + '03-补丁构建/';
const V7 = B + '成品包v7/';
const V8 = B + '成品包v8/';
const OLD = B + '备份原版/american.gxt';
const NEWB = 'E:/SteamLibrary/steamapps/common/Grand Theft Auto IV/汉化补丁工程/03-补丁构建/备份原版/2026-11-16_原补丁_american.gxt';
const CHAR_TABLE = B + 'M4j字库包/plugins/GTA4.CHS/char_table.dat';
const CHAPS = { '本体': 'update/common/text/american.gxt', 'TLAD': 'update/TLAD/common/text/american.gxt', 'TBoGT': 'update/TBoGT/common/text/american.gxt' };

/* ---- charset gate (M4j 3581) ---- */
const ct = fs.readFileSync(CHAR_TABLE);
const nct = ct.readUInt32LE(0); const allowed = new Set();
for (let i = 0; i < nct; i++) allowed.add(ct.readUInt32LE(4 + i * 4));
const missing = s => [...new Set([...s].filter(ch => ch.codePointAt(0) >= 0x80 && !allowed.has(ch.codePointAt(0))))];
console.log('charset gate: M4j char_table ' + nct + ' codepoints');

/* ---- stage 成品包v8 = copy 成品包v7, then M4j font payload ---- */
fs.rmSync(V8, { recursive: true, force: true });
fs.cpSync(V7, V8, { recursive: true });
const M4J = B + 'M4j字库包/';
fs.copyFileSync(M4J + 'plugins/GTA4.CHS/char_table.dat', V8 + 'plugins/GTA4.CHS/char_table.dat');
for (const rel of ['update/pc/textures/fonts.wtd', 'update/TLAD/pc/textures/fonts.wtd', 'update/TBoGT/pc/textures/fonts.wtd'])
  fs.copyFileSync(M4J + rel, V8 + rel);
console.log('staged 成品包v8 = 成品包v7 + M4j 字库(3581) + v1.1 gxt');

/* ---- V11 rules ---- */
const V11_HASH = {
  /* 1. 车名 Dukes (gtaHash('dukes') 载具模型名键) 公爵区 -> 公爵；地名/对白里的 公爵区 不动 */
  '2b26f456': ['公爵区', '公爵'],
};
const V11_GLOBAL = [
  ['星汇广场', '星光广场'],                 // 3. Star Junction
  ['韦斯代克', '韦斯特代克'],               // 2. Westdyke
  ['波汉', '伯翰'],                         // 5. Bohan
  ['追逐角', '蔡斯岬'],                     // 9. Chase Point
  ['格雷西', '格蕾西'],                     // 7. Gracie
  ['亚历克斯', '艾莉克斯'],                 // 4. Alex (Niko's girlfriend; 本体 only; DLC 无此译名)
  ['罪城', '罪恶城'],                       // 8. Vice City
  ['奥尔德尼州立监狱', '奥尔德尼州立惩教所'], // 6. Alderney State Correctional Facility
];
{
  const bad = [];
  for (const [a, b] of V11_GLOBAL) { const m = missing(b); if (m.length) bad.push(a + '->' + b + ' : ' + m.join('')); }
  for (const [h, [a, b]] of Object.entries(V11_HASH)) { const m = missing(b); if (m.length) bad.push(h + '->' + b + ' : ' + m.join('')); }
  if (bad.length) { console.error('★ 字库硬闸失败:\n  ' + bad.join('\n  ')); process.exit(1); }
}

const det = []; // ledger rows: tag, group, hash, layer, old, new
const stats = { adopt: 0, conflict: 0, gsub: {}, hsub: 0, miss: [] };

/* ---- load all chapters from v7 ---- */
const chaps = {};
for (const [tag, rel] of Object.entries(CHAPS)) chaps[tag] = parseGxt(V7 + rel);

/* ---- (A) new base adoption on 本体 ---- */
{
  const oldG = parseGxt(OLD), newG = parseGxt(NEWB);
  const oldM = new Map(), newM = new Map();
  for (const r of oldG.recs) for (const it of r.items) oldM.set(r.name.replace(/\0.*$/, '') + ':' + (it.hash >>> 0), it.s);
  for (const r of newG.recs) for (const it of r.items) newM.set(r.name.replace(/\0.*$/, '') + ':' + (it.hash >>> 0), it.s);
  const g = chaps['本体'];
  const v7M = new Map();
  for (const r of g.recs) for (const it of r.items) v7M.set(r.name.replace(/\0.*$/, '') + ':' + (it.hash >>> 0), it);
  /* 用户 2026-12-16 拍板：双方都译过的 16 条里，新版有 2 条与英文原文串位（07b634a4 / 2ee202fb）→ 用我方；
     其余 14 条与原文对得上 → 采纳新版译文。 */
  const KEEP_OURS = new Set(['07b634a4', '2ee202fb']);
  for (const [k, nv] of newM) {
    const ov = oldM.get(k); if (ov === undefined || ov === nv) continue;
    const it = v7M.get(k); if (!it) { console.error('★ 新版差异键在 v7 本体找不到: ' + k); process.exit(1); }
    const hk8 = (it.hash >>> 0).toString(16).padStart(8, '0');
    if (it.s === ov || !KEEP_OURS.has(hk8)) {
      /* 新版译文含字库外码点 U+2026「…」→ 按我方字幕惯例归一为 ASCII "..."；其余表外字直接拒绝 */
      let adopt = nv.replace(/……/g, '...').replace(/…/g, '...');
      const bad = missing(adopt).filter(ch => !it.s.includes(ch));
      if (bad.length) { console.error('★ 采纳新版译文含字库外字: ' + hk8 + ' ' + bad.join('') + ' :: ' + adopt.slice(0, 50)); process.exit(1); }
      det.push(['本体', k.split(':')[0], hk8, (it.s === ov ? '适配-采纳新版' : '适配-双方译文取新版'), it.s, adopt]);
      it.s = adopt; stats.adopt++;
    } else {
      det.push(['本体', k.split(':')[0], hk8, '适配-错位两条保留我方', it.s, it.s]);
      stats.conflict++;
    }
  }
  console.log('新版适配: 采纳 ' + stats.adopt + ' / 错位两条保留我方 ' + stats.conflict);
}

/* ---- (B) V11 text rules on all chapters ---- */
for (const tag of Object.keys(CHAPS)) {
  const g = chaps[tag];
  for (const r of g.recs) {
    const gname = r.name.replace(/\0.*$/, '');
    for (const it of r.items) {
      let s = it.s; const before = s;
      const hk = (it.hash >>> 0).toString(16);
      if (tag === '本体' && V11_HASH[hk]) {
        const [a, b] = V11_HASH[hk];
        if (!s.includes(a)) { stats.miss.push('HASH ' + hk + ' 期望含 ' + a + ' 实际: ' + s.slice(0, 40)); }
        else { s = s.split(a).join(b); stats.hsub++; }
      }
      for (const [a, b] of V11_GLOBAL) {
        if (s.includes(a)) { const n = s.split(a).length - 1; s = s.split(a).join(b); stats.gsub[a] = (stats.gsub[a] || 0) + n; }
      }
      if (s !== before) {
        const bad = missing(s).filter(ch => !before.includes(ch)); if (bad.length) { console.error('★ 字库硬闸 ' + tag + '/' + hk + ' 新增表外字 ' + bad.join('') + ' :: ' + s.slice(0, 50)); process.exit(1); }
        det.push([tag, gname, hk, 'v1.1改译', before, s]);
        it.s = s;
      }
    }
  }
}
console.log('V11 改译: hash 规则 ' + stats.hsub + ' 条; 全局替换命中次数: ' + JSON.stringify(stats.gsub));
if (stats.miss.length) { console.error('★ 未命中:\n  ' + stats.miss.join('\n  ')); process.exit(1); }

/* ---- write gxt + ledger ---- */
const hdr = ['tag', 'group', 'hash', 'layer', 'old', 'new'];
fs.writeFileSync(B + 'V11改动明细.tsv', '\uFEFF' + [hdr.join('\t'), ...det.map(r => r.map(x => String(x == null ? '' : x).replace(/[\t\r\n]+/g, ' ')).join('\t'))].join('\n'), 'utf8');
console.log('V11改动明细.tsv: ' + det.length + ' 行');
let totalChg = 0;
for (const [tag, rel] of Object.entries(CHAPS)) {
  const g = chaps[tag];
  const out = buildGxt(g);
  fs.writeFileSync(V8 + rel, out);
  const orig = fs.readFileSync(V7 + rel);
  let n = 0; for (const r of g.recs) for (const it of r.items) { /* count via det */ }
  const dt = det.filter(x => x[0] === tag && x[3] !== '适配-冲突保留我方').length;
  totalChg += dt;
  console.log('  [' + tag + '] ' + orig.length + ' -> ' + out.length + ' B, 改动条目 ' + dt);
}
console.log('>>> build_v11 done: ' + V8 + '  (改动条目合计 ' + totalChg + ')');
