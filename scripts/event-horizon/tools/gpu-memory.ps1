# Sample just the isolated browser's GPU process. This includes the compositor,
# the driver allocations visible to Windows and the page's WebGL resources.
param([Parameter(Mandatory)][string]$Folder, [int]$Duration = 745)
$Folder = (Resolve-Path -LiteralPath $Folder).Path
$gpuPid = [int](Get-Content -LiteralPath (Join-Path $Folder 'gpu.pid') -Raw)
$path = Join-Path $Folder 'memory.csv'
$target = Get-Process -Id $gpuPid -ErrorAction Stop
if ($target.Name -notin @('chrome','msedge','chromium')) { throw "Unexpected process $gpuPid" }
$counter = "\GPU Process Memory(pid_${gpuPid}_*)"
$paths = @("$counter\Dedicated Usage","$counter\Shared Usage","$counter\Total Committed")
'utcMs,dedicated,shared,committed,workingSet' | Set-Content -Encoding ascii -LiteralPath $path
Get-Counter -Counter $paths -SampleInterval 2 -MaxSamples ([math]::Ceiling($Duration/2)) -ErrorAction SilentlyContinue | ForEach-Object {
    $target.Refresh()
    if ($target.HasExited) { exit 0 }
    $samples = $_.CounterSamples
    $dat = @([datetimeoffset]::Now.ToUnixTimeMilliseconds())
    foreach ($channel in @('dedicated usage','shared usage','total committed')) {
        $value = $samples | Where-Object { $_.Path.EndsWith($channel) } | Measure-Object -Property CookedValue -Sum
        $dat += [long]$value.Sum
    }
    $dat += $target.WorkingSet64
    ($dat -join ',') | Add-Content -LiteralPath $path -Encoding ascii
    if (Test-Path -LiteralPath (Join-Path $Folder 'run.json')) { exit 0 }
}
