$envContent = Get-Content -Path ".env.database" -Raw
$VercelArgs = @("env", "add", "DATABASE_URL", "production")
$process = Start-Process -FilePath "vercel" -ArgumentList $VercelArgs -NoNewWindow -Wait -PassThru -RedirectStandardInput ([System.IO.Path]::GetTempFileName())