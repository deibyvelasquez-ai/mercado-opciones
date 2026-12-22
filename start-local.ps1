# Zero-dependency local HTTP server using .NET TcpListener (works without admin rights)
param(
  [int]$Port = 8080
)

$Root = $PSScriptRoot
$Endpoint = [System.Net.IPEndPoint]::new([System.Net.IPAddress]::Loopback, $Port)
$Listener = [System.Net.Sockets.TcpListener]::new($Endpoint)
$Listener.Start()

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".webmanifest" = "application/manifest+json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".ico"  = "image/x-icon"
}

Write-Host "Options Academy running at http://127.0.0.1:$Port/" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop." -ForegroundColor Yellow

try {
  while ($true) {
    if (-not $Listener.Pending()) {
      Start-Sleep -Milliseconds 50
      continue
    }
    $Client = $Listener.AcceptTcpClient()
    try {
      $Stream = $Client.GetStream()
      $Reader = [System.IO.StreamReader]::new($Stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
      $RequestLine = $Reader.ReadLine()
      if ([string]::IsNullOrWhiteSpace($RequestLine)) { continue }
      while (($Line = $Reader.ReadLine()) -ne $null -and $Line -ne "") {}

      $Parts = $RequestLine.Split(" ")
      $RawUrl = if ($Parts.Length -ge 2) { $Parts[1] } else { "/" }
      $CleanPath = ($RawUrl.Split("?")[0]).TrimStart("/")
      if ([string]::IsNullOrWhiteSpace($CleanPath)) { $CleanPath = "index.html" }

      $FullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $CleanPath))
      if (-not $FullPath.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path $FullPath -PathType Leaf)) {
        $Body = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
        $Header = [System.Text.Encoding]::ASCII.GetBytes("HTTP/1.1 404 Not Found`r`nContent-Length: $($Body.Length)`r`nConnection: close`r`n`r`n")
        $Stream.Write($Header, 0, $Header.Length)
        $Stream.Write($Body, 0, $Body.Length)
        continue
      }

      $Ext = [System.IO.Path]::GetExtension($FullPath).ToLowerInvariant()
      $ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
      $FileBytes = [System.IO.File]::ReadAllBytes($FullPath)
      $HeaderText = "HTTP/1.1 200 OK`r`nContent-Type: $ContentType`r`nContent-Length: $($FileBytes.Length)`r`nConnection: close`r`n`r`n"
      $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($HeaderText)
      $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
      $Stream.Write($FileBytes, 0, $FileBytes.Length)
    } finally {
      $Client.Close()
    }
  }
} finally {
  $Listener.Stop()
}
