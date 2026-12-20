# Optional. Regenerates the vector lettering used on the building facades on Windows.
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing
$family = [System.Drawing.FontFamily]::new("Noto Serif SC SemiBold")
$chars = "上海市中学龙门楼先棉堂兴大礼逸夫工程念慈甄陶红西图书信息心网球美术体育馆校史陈列音乐剧餐厅国际部办公卧亭羽毛游泳本食罗森欢迎您全文明单位园辦樓興圖書影视传媒戏进口"
$data = [ordered]@{}
$venueSigns = @("Shanghai High School","History Exhibition","Art Center","MUSIC AND DRAMA CENTER","LAWSON")
$gateSigns = @("學", "國", "際", "SHANG HAI ZHONG XUE", "1865", "400", "989", "5")
foreach ($chr in ($chars.ToCharArray() + @("Library & Media centre") + $venueSigns + $gateSigns)) {
    $p = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $p.AddString([string]$chr,$family,0,100,[System.Drawing.PointF]::new(0,0),[System.Drawing.StringFormat]::GenericTypographic)
    $p.Flatten($null,0.42)
    $box = $p.GetBounds()
    $loops = [System.Collections.Generic.List[object]]::new()
    $pathPoints=$p.PathPoints
    $pathTypes=$p.PathTypes
    for ($i=0; $i -lt $p.PointCount; $i++) {
        if (($pathTypes[$i] -band 7) -eq 0) {
            $path = [System.Collections.Generic.List[object]]::new()
            $loops.Add($path)
        }
        $pt=$pathPoints[$i]
        $path.Add(@([int][Math]::Round(4*($pt.X-$box.Left-$box.Width/2)),[int][Math]::Round(4*($pt.Y-$box.Top-$box.Height/2))))
    }
    $data[[string]$chr]=$loops
    $p.Dispose()
}
$family.Dispose()
$outPath = Join-Path $PSScriptRoot "../data/inscriptions.json"
[System.IO.File]::WriteAllText($outPath, ($data | ConvertTo-Json -Depth 8 -Compress),[System.Text.UTF8Encoding]::new($false))
# Preserve the approved outlines on unrelated buildings.
& node (Join-Path $PSScriptRoot 'clean-inscriptions.mjs') @venueSigns @gateSigns '传' '陈' '乐'
if ($LASTEXITCODE -ne 0) { throw 'Could not normalize the inscription contours.' }
