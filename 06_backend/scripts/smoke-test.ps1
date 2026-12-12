param(
    [string]$BaseUrl = "http://127.0.0.1:3000",
    [int]$ExpectedTriples = 44185
)

$ErrorActionPreference = "Stop"

function Assert-Equal($Actual, $Expected, $Label) {
    if ($Actual -ne $Expected) {
        throw "${Label}: expected $Expected, got $Actual"
    }
}

function Assert-True($Condition, $Label) {
    if (-not $Condition) {
        throw $Label
    }
}

Write-Host "Smoke test $BaseUrl"

$live = Invoke-RestMethod "$BaseUrl/api/health/live"
Assert-Equal $live.data.status "UP" "liveness"

$ready = Invoke-RestMethod "$BaseUrl/api/health/ready"
Assert-Equal $ready.data.status "UP" "readiness"
Assert-Equal $ready.data.dependencies.fuseki.status "UP" "fuseki readiness"
Assert-Equal $ready.data.dependencies.reasoning.status "UP" "reasoning readiness"

$fuseki = Invoke-RestMethod "$BaseUrl/api/health/fuseki"
Assert-Equal $fuseki.data.totalTriples $ExpectedTriples "triple count"

$plants = Invoke-RestMethod "$BaseUrl/api/plants"
Assert-Equal $plants.data.count 7 "plant count"

$diseases = Invoke-RestMethod "$BaseUrl/api/diseases"
Assert-Equal $diseases.data.count 53 "disease count"

$m2 = Invoke-RestMethod "$BaseUrl/api/modules/identifikasi-patogen?diseaseId=PenyakitBlasPadi"
Assert-Equal $m2.data.meta.pathogenCount 3 "M2 pathogen count"
Assert-Equal $m2.data.pathogens[0].taxon "Jamur" "M2 pathogen taxon"
Assert-True ($m2.data.symptoms.Count -ge 1) "M2 symptoms"
Assert-True ($m2.data.references.Count -ge 1) "M2 references"

$m3Body = @{
    plantId = "Padi"
    diseaseId = "PenyakitTungroPadi"
} | ConvertTo-Json -Depth 5
$m3 = Invoke-RestMethod "$BaseUrl/api/modules/rekomendasi-varietas" `
    -Method Post -ContentType "application/json" -Body $m3Body
Assert-Equal $m3.data.summary.resistant 4 "M3 resistant count"
Assert-Equal $m3.data.summary.total 4 "M3 total varieties"

$environmentOptions = Invoke-RestMethod "$BaseUrl/api/conditions/options"
Assert-True ($environmentOptions.data.count -ge 3) "M3 environment option groups"

$m3EnvironmentBody = @{
    plantId = "Padi"
    conditionIds = @("KondisiCurahHujanTinggi", "KondisiSuhuHangat")
} | ConvertTo-Json -Depth 5
$m3Environment = Invoke-RestMethod "$BaseUrl/api/modules/rekomendasi-varietas" `
    -Method Post -ContentType "application/json" -Body $m3EnvironmentBody
Assert-True ($m3Environment.data.environmentAssessment.Count -ge 1) "M3 environment assessment"
Assert-True ($m3Environment.data.environmentRisk.Count -ge 1) "M3 environment risk"

$m4 = Invoke-RestMethod "$BaseUrl/api/modules/kerentanan-fase?plantId=Padi&phaseId=FaseAnakan"
Assert-Equal $m4.data.selectedPhase.diseaseCount 2 "M4 Padi FaseAnakan"

$m5 = Invoke-RestMethod "$BaseUrl/api/modules/rekomendasi-pengendalian?diseaseId=PenyakitBlasPadi"
Assert-Equal $m5.data.summary.total 13 "M5 Blas control count"

$m5f = Invoke-RestMethod "$BaseUrl/api/modules/rekomendasi-pengendalian?diseaseId=SuperelongasiUbiKayu"
Assert-Equal $m5f.data.summary.total 6 "M5 Superelongasi specific controls"
Assert-Equal $m5f.data.summary.fallbackUsed $false "M5 Superelongasi fallback"
Assert-Equal $m5f.data.summary.generalCount 10 "M5 general controls"

$symptoms = Invoke-RestMethod "$BaseUrl/api/symptoms?plantId=Padi"
Assert-Equal $symptoms.data.count 13 "Padi symptom concept count"

$phases = Invoke-RestMethod "$BaseUrl/api/phases?plantId=Padi"
Assert-Equal $phases.data.count 5 "Padi phase count"

$varieties = Invoke-RestMethod "$BaseUrl/api/varieties?plantId=Padi"
Assert-Equal $varieties.data.count 4 "Padi variety count"

$symptomIds = @(
    $symptoms.data.items |
        Select-Object -First 3 |
        ForEach-Object { $_.id }
)

if ($symptomIds.Count -lt 3) {
    throw "diagnosis: butuh minimal 3 gejala Padi, hanya ditemukan $($symptomIds.Count)"
}

$payload = @{
    plantId = "Padi"
    symptomIds = $symptomIds
    topN = 5
} | ConvertTo-Json -Depth 5

$diagnosis = Invoke-RestMethod "$BaseUrl/api/diagnosis" `
    -Method Post `
    -ContentType "application/json" `
    -Body $payload

if ($diagnosis.data.candidates.Count -lt 1) {
    throw "diagnosis: tidak ada kandidat"
}

$first = $diagnosis.data.candidates[0]
if ($first.score -le 0) {
    throw "diagnosis: skor kandidat pertama tidak valid"
}

if ($diagnosis.data.reasoning.status -ne "UP") {
    throw "diagnosis: reasoning tidak UP"
}

Write-Host "OK: plants=7, diseases=53, padiSymptoms=$($symptoms.data.count), padiPhases=$($phases.data.count), padiVarieties=$($varieties.data.count), candidates=$($diagnosis.data.candidates.Count)"
Write-Host "Top candidate: $($first.label) (score=$($first.score), category=$($first.category))"
