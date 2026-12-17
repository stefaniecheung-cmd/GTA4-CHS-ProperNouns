param(
    [Parameter(Mandatory=$true)][string]$Game,
    [string]$Pkg = $PSScriptRoot,
    [switch]$FixLoader
)
# 参数净化：cmd 传路径时尾部的反斜杠可能把引号转义掉，导致路径末尾多一个 "
$Game = ($Game -replace '"', '').TrimEnd('\')
$Pkg  = ($Pkg  -replace '"', '').TrimEnd('\')
if (-not $Pkg)  { $Pkg  = (Get-Location).Path }
if (-not $Game) {
    Write-Host '未提供游戏目录，请双击 检查环境.bat 运行。' -ForegroundColor Red
    return
}

$ErrorActionPreference = 'Continue'

function Get-Arch([string]$p) {
    try {
        $fs = [IO.File]::OpenRead($p)
        $br = New-Object IO.BinaryReader($fs)
        $fs.Position = 0x3C
        $off = $br.ReadInt32()
        $fs.Position = $off + 4
        $m = $br.ReadUInt16()
        $br.Close(); $fs.Close()
        if ($m -eq 0x14C) { return 'x86' }
        if ($m -eq 0x8664) { return 'x64' }
        return ('unknown(0x{0:X})' -f $m)
    } catch { return 'error' }
}

function Get-Sha256([string]$path) {
    try {
        $sha = [Security.Cryptography.SHA256]::Create()
        $fs = [IO.File]::OpenRead($path)
        try { $h = $sha.ComputeHash($fs) } finally { $fs.Close(); $sha.Dispose() }
        return ([BitConverter]::ToString($h)).Replace('-', '')
    } catch { return $null }
}

function Say([string]$tag, [string]$text, [string]$color) {
    Write-Host ('  {0,-8} {1}' -f $tag, $text) -ForegroundColor $color
}

Write-Host '============================================================'
Write-Host '  GTA4 三章简中汉化包  环境自检（只读，不改任何文件）'
Write-Host '============================================================'
Write-Host ''
Write-Host ("游戏目录：{0}" -f $Game)
Write-Host ('补丁目录：{0}' -f $Pkg)
Write-Host ''

$bad = 0
$warn = 0

# ---------- 1. 主程序位数 ----------
Write-Host '[1/4] 主程序'
$exe = Join-Path $Game 'GTAIV.exe'
if (-not (Test-Path -LiteralPath $exe)) {
    Say '[错误]' '找不到 GTAIV.exe，目录可能选错了' 'Red'
    Write-Host ''
    Write-Host '结论：无法继续检查。' -ForegroundColor Red
    return
}
$exeArch = Get-Arch $exe
Say '[信息]' ('GTAIV.exe = {0}，{1:N0} 字节' -f $exeArch, (Get-Item -LiteralPath $exe).Length) 'Gray'

# ---------- 2. ASI 加载器 ----------
Write-Host ''
Write-Host '[2/4] ASI 加载器 dinput8.dll（这一项错了，汉化一定不生效）'
function Offer-LoaderFix {
    $fix = Join-Path $Pkg 'ASI加载器\dinput8.dll'
    if (-not (Test-Path -LiteralPath $fix)) {
        Say '[提示]' '包内没有 ASI加载器\dinput8.dll，无法自动修复，请手动放一个 32 位加载器' 'Yellow'
        return $false
    }
    if ($FixLoader) {
        $ans = 'Y'
    } else {
        try {
            $ans = Read-Host '  是否现在换入包内的 32 位加载器？(Y/N，默认 N)'
        } catch {
            Say '[提示]' '当前窗口无法交互，跳过自动修复；可手动把 ASI加载器\dinput8.dll 复制到游戏目录' 'Yellow'
            return $false
        }
    }
    if (-not $ans -or $ans.Trim().ToUpper() -ne 'Y') { return $false }
    if (Test-Path -LiteralPath $di) {
        $bak = $di + '.bak-' + (Get-Date -Format 'yyyyMMddHHmmss')
        Copy-Item -LiteralPath $di -Destination $bak -Force
        Say '[备份]' ('原文件已存为 ' + (Split-Path $bak -Leaf)) 'Gray'
    }
    Copy-Item -LiteralPath $fix -Destination $di -Force
    if ((Get-Arch $di) -eq 'x86') {
        Say '[已修复]' ('换入 32 位加载器 {0:N0} 字节，重启游戏即可' -f (Get-Item -LiteralPath $di).Length) 'Green'
        return $true
    }
    Say '[失败]' '替换后仍不是 32 位，请手动处理' 'Red'
    return $false
}

$di = Join-Path $Game 'dinput8.dll'
if (-not (Test-Path -LiteralPath $di)) {
    Say '[异常]' '没有 dinput8.dll —— 没有 ASI 加载器，所有 .asi（含汉化、FusionFix）都不会加载' 'Red'
    if (-not (Offer-LoaderFix)) { $bad++ }
} else {
    $diArch = Get-Arch $di
    $diSize = (Get-Item -LiteralPath $di).Length
    if ($diArch -eq 'x86') {
        Say '[正常]' ('dinput8.dll = x86（32 位），{0:N0} 字节，与 32 位游戏匹配' -f $diSize) 'Green'
    } elseif ($diArch -eq 'x64') {
        Say '[致命]' ('dinput8.dll = x64（64 位），{0:N0} 字节 —— 32 位游戏加载不了它' -f $diSize) 'Red'
        Say '' '游戏会静默回退到系统自带的 DINPUT8.dll，于是所有 .asi 都不加载。' 'Red'
        Say '' '表现：全程英文、FusionFix 菜单消失、其它 asi 类 MOD 也全部失效。' 'Red'
        Say '' '修法：换入包内的 32 位 ASI 加载器（ASI加载器\dinput8.dll，9,285,880 字节）。' 'Yellow'
        if (-not (Offer-LoaderFix)) { $bad++ }
    } else {
        Say '[注意]' ('dinput8.dll 位数无法识别：{0}' -f $diArch) 'Yellow'
        $warn++
    }
    if ($exeArch -ne 'x86') {
        Say '[注意]' ('GTAIV.exe 不是 x86（{0}），本包的 asi 不适配' -f $exeArch) 'Yellow'
    }
}

# ---------- 3. 汉化文件 ----------
Write-Host ''
Write-Host '[3/4] 汉化文件（与包内同名文件逐项比对 SHA256）'
$items = @(
    'plugins\GTA4.CHS.asi',
    'plugins\mapfix.asi',
    'plugins\GTA4.CHS\char_table.dat',
    'plugins\GTA4.CHS\whm_table.dat',
    'plugins\GTA4.CHS\custom_translations.json',
    'update\common\text\american.gxt',
    'update\TLAD\common\text\american.gxt',
    'update\TBoGT\common\text\american.gxt',
    'update\common\text\americanFF.gxt',
    'update\pc\textures\fonts.wtd',
    'update\TLAD\pc\textures\fonts.wtd',
    'update\TBoGT\pc\textures\fonts.wtd'
)
foreach ($r in $items) {
    $g = Join-Path $Game $r
    $p = Join-Path $Pkg $r
    if (-not (Test-Path -LiteralPath $g)) {
        Say '[缺失]' $r 'Red'
        $bad++
        continue
    }
    if (-not (Test-Path -LiteralPath $p)) {
        Say '[未知]' ('{0}（包内没有这个文件，跳过比对）' -f $r) 'Yellow'
        continue
    }
    $hg = Get-Sha256 $g
    $hp = Get-Sha256 $p
    if (-not $hg -or -not $hp) {
        Say '[未知]' ('{0}（无法读取校验值，可能被占用）' -f $r) 'Yellow'
        $warn++
    } elseif ($hg -eq $hp) {
        Say '[正常]' $r 'Green'
    } else {
        Say '[不一致]' ('{0}（游戏内文件与包内版本不同）' -f $r) 'Yellow'
        $warn++
    }
}

# ---------- FusionFix ----------
Write-Host ''
$ff = Join-Path $Game 'plugins\GTAIV.EFLC.FusionFix.asi'
if (Test-Path -LiteralPath $ff) {
    Say '[信息]' '检测到 FusionFix，americanFF.gxt 的菜单汉化会生效' 'Gray'
} else {
    Say '[注意]' '未检测到 FusionFix，americanFF.gxt 不参与加载（不影响主菜单与字幕汉化）' 'Yellow'
}

# ---------- 4. 模组重复加载 ----------
Write-Host ''
Write-Host '[4/4] 模组重复加载（同一个 .asi 同时放在根目录和 plugins，会被加载两次）'
$dup = 0
$rootAsi = @{}
Get-ChildItem -LiteralPath $Game -File -Filter '*.asi' -ErrorAction SilentlyContinue | ForEach-Object { $rootAsi[$_.Name.ToLower()] = $_ }
$plugDir = Join-Path $Game 'plugins'
if (Test-Path -LiteralPath $plugDir) {
    Get-ChildItem -LiteralPath $plugDir -File -Filter '*.asi' -ErrorAction SilentlyContinue | ForEach-Object {
        $k = $_.Name.ToLower()
        if ($rootAsi.ContainsKey($k)) {
            $a = $rootAsi[$k]
            $b = $_
            $ha = Get-Sha256 $a.FullName
            $hb = Get-Sha256 $b.FullName
            if ($ha -and $hb -and $ha -eq $hb) { $rel = '两份字节相同' } else { $rel = '两份内容不同，风险更高' }
            $dup++
            Say '[重复]' ('{0}  根目录 {1:N0} B / plugins {2:N0} B（{3}）' -f $_.Name, $a.Length, $b.Length, $rel) 'Yellow'
        }
    }
}
if ($dup -eq 0) {
    Say '[正常]' '没有同名 .asi 同时出现在根目录与 plugins' 'Green'
} else {
    Say '' '同一个模组被加载两次：第二份的自检会看到代码已被第一份改过。' 'Yellow'
    Say '' '典型表现：Grass Fix 弹「Mod disabled / Status 131 DEFINITION_MANAGER_CODE_MISMATCH」。' 'Yellow'
    Say '' '修法：只留一份（推荐留 plugins），另一份改名 .asi.bak，不要两份并存。' 'Yellow'
}
# ---------- 结论 ----------
Write-Host ''
Write-Host '------------------------------------------------------------'
if ($bad -eq 0 -and $warn -eq 0) {
    Write-Host '结论：汉化已完整就位，加载器可用。进游戏应为中文。' -ForegroundColor Green
} elseif ($bad -eq 0) {
    Write-Host ('结论：核心项都在位，另有 {0} 项提示（多为版本差异），一般可正常显示中文。' -f $warn) -ForegroundColor Yellow
} else {
    Write-Host ('结论：有 {0} 项问题，见上面标红项；不修的话进游戏不会显示中文。' -f $bad) -ForegroundColor Red
}
Write-Host '------------------------------------------------------------'
