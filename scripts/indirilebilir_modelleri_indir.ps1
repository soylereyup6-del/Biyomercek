$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$Csv = Join-Path $Root "model_kaynaklari_20.csv"
$Public = Join-Path $Root "public\modeller"
$Rows = Import-Csv -Path $Csv

foreach ($row in $Rows) {
  $url = $row.'Kaynak / indirme URL'
  $license = $row.Lisans
  if ([string]::IsNullOrWhiteSpace($url)) { continue }
  if ($url -notmatch '^https://(cdn\.mint\.gg/owned-artifacts/|leon-made-this\.work/lowpoly-vault/assets/)') { continue }
  if ($license -notin @('CC0 1.0','CC BY 4.0')) { continue }

  $relative = $row.'Hedef dosya yolu' -replace '^/?(modeller/)?',''
  $target = Join-Path $Public $relative
  $dir = Split-Path -Parent $target
  New-Item -ItemType Directory -Force -Path $dir | Out-Null

  Write-Host "Indiriliyor: $($row.Canlı)"
  try {
    Invoke-WebRequest -Uri $url -OutFile $target
    $bytes = (Get-Item $target).Length
    $bas = [System.Text.Encoding]::ASCII.GetString([System.IO.File]::ReadAllBytes($target), 0, [Math]::Min(4, $bytes))
    if ($bytes -lt 10000 -or $bas -ne "glTF") {
      Remove-Item $target -Force
      Write-Warning "Gecerli bir GLB degil; silindi: $($row.Canlı)"
    } else {
      Write-Host "OK: $target ($bytes bytes)"
    }
  } catch {
    Write-Warning "Indirilemedi: $($row.Canlı) - $($_.Exception.Message)"
  }
}
Write-Host "`nBitti. Yalnızca doğrudan GLB URL'si ve yeniden kullanım lisansı doğrulanan dosyalar indirildi."
Write-Host "Eksik ve lisansı belirsiz türler model_kaynaklari_20.csv dosyasında listelenmiştir."
