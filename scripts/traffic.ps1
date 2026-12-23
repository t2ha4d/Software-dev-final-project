# Sends ~200 requests to the API: mostly normal, some 404 and 400 errors
param([string]$Base = "http://localhost:3000")
$json = @{ "Content-Type" = "application/json" }

function Send($method, $path, $body = $null) {
  try {
    if ($body) { Invoke-WebRequest -Method $method -Uri "$Base$path" -Headers $json -Body $body -UseBasicParsing | Out-Null }
    else { Invoke-WebRequest -Method $method -Uri "$Base$path" -UseBasicParsing | Out-Null }
  } catch { }   # 4xx/5xx throw in PowerShell; we expect some
}

for ($i = 1; $i -le 200; $i++) {
  switch ($i % 10) {
    { $_ -in 0, 1, 2, 3 } { Send GET "/books" }                       # 40% list
    4 { Send GET "/books/1" }
    5 { Send POST "/books" '{"title":"Book","author":"Author","genre":"Test","available":true}' }
    6 { Send PATCH "/books/1" '{"available":false}' }
    7 { Send GET "/books/999" }                                       # 404
    8 { Send POST "/books" '{}' }                                     # 400
    9 { Send GET "/nothing-here" }                                    # 404
  }
  if ($i % 40 -eq 0) { Send GET "/simulate-error" }                   # 5 real 500s
  Start-Sleep -Milliseconds 50
}
Write-Host "Done: 200 requests sent to $Base"
