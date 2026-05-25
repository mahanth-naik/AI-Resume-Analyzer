$ErrorActionPreference='Stop'

try {
  $reg = Invoke-RestMethod -Uri http://localhost:3001/auth/register -Method Post -ContentType 'application/json' -Body (ConvertTo-Json @{name='TesterFlow'; email='testerflow@example.com'; password='password'})
  Write-Host 'REGISTER:' ($reg | ConvertTo-Json -Compress)
} catch {
  Write-Host 'Register failed; attempting login'
  $reg = Invoke-RestMethod -Uri http://localhost:3001/auth/login -Method Post -ContentType 'application/json' -Body (ConvertTo-Json @{email='testerflow@example.com'; password='password'})
  Write-Host 'LOGIN:' ($reg | ConvertTo-Json -Compress)
}

$token = $reg.access_token
Write-Host "TOKEN: $token"

Write-Host 'Uploading sample.pdf...'
$upload = Invoke-RestMethod -Uri http://localhost:3001/resume/upload -Method Post -Headers @{Authorization="Bearer $token"} -Form @{resume=Get-Item .\sample.pdf}
Write-Host 'UPLOAD:' ($upload | ConvertTo-Json -Compress)

Write-Host 'Running analysis...'
$analysis = Invoke-RestMethod -Uri http://localhost:3001/analysis/run -Method Post -Headers @{Authorization="Bearer $token"; 'Content-Type'='application/json'} -Body (ConvertTo-Json @{resumeId=$upload.resume.id; jobDescription='JavaScript Python Node.js'})
Write-Host 'ANALYSIS:' ($analysis | ConvertTo-Json -Compress)
