# Recipe API Testing Script
# This script tests all the API endpoints to verify functionality

Write-Host "🧪 Recipe API Testing Script" -ForegroundColor Cyan
Write-Host "=============================" -ForegroundColor Cyan
Write-Host ""

# Base URL for the API
$baseUrl = "http://localhost:3001"

# Function to make API requests and display results
function Test-Endpoint {
    param(
        [string]$Name,
        [string]$Url,
        [string]$Description
    )
    
    Write-Host "🔍 Testing: $Name" -ForegroundColor Green
    Write-Host "   URL: $Url" -ForegroundColor Gray
    Write-Host "   Description: $Description" -ForegroundColor Gray
    
    try {
        $response = Invoke-WebRequest -Uri $Url -Method GET -TimeoutSec 10
        $content = $response.Content | ConvertFrom-Json
        
        Write-Host "   ✅ Status: $($response.StatusCode)" -ForegroundColor Green
        
        # Display relevant information based on endpoint
        if ($content.data) {
            Write-Host "   📊 Results: $($content.data.Count) items (Total: $($content.total))" -ForegroundColor Yellow
            if ($content.data.Count -gt 0) {
                Write-Host "   📝 Sample: $($content.data[0].title)" -ForegroundColor Gray
            }
        } elseif ($content.title) {
            Write-Host "   📝 Recipe: $($content.title)" -ForegroundColor Yellow
        } elseif ($content.status) {
            Write-Host "   💚 Status: $($content.status) - $($content.message)" -ForegroundColor Yellow
        }
        
    } catch {
        Write-Host "   ❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    Write-Host ""
    Start-Sleep -Seconds 1
}

Write-Host "Starting API tests..." -ForegroundColor Yellow
Write-Host ""

# Test 1: Health Check
Test-Endpoint -Name "Health Check" -Url "$baseUrl/health" -Description "Verify the API server is running"

# Test 2: API Info
Test-Endpoint -Name "API Information" -Url "$baseUrl/" -Description "Get API documentation and endpoint information"

# Test 3: Get All Recipes (Default pagination)
Test-Endpoint -Name "All Recipes (Default)" -Url "$baseUrl/api/recipes" -Description "Get all recipes with default pagination"

# Test 4: Get All Recipes (Custom pagination)
Test-Endpoint -Name "All Recipes (Page 1, Limit 3)" -Url "$baseUrl/api/recipes?page=1&limit=3" -Description "Get recipes with custom pagination"

# Test 5: Search by Title
Test-Endpoint -Name "Search by Title" -Url "$baseUrl/api/recipes/search?title=pie" -Description "Search recipes containing 'pie' in title"

# Test 6: Search by Cuisine
Test-Endpoint -Name "Search by Cuisine" -Url "$baseUrl/api/recipes/search?cuisine=Southern" -Description "Search recipes with 'Southern' cuisine"

# Test 7: Search by Rating
Test-Endpoint -Name "Search by Rating" -Url "$baseUrl/api/recipes/search?rating=>=4.8" -Description "Search recipes with rating >= 4.8"

# Test 8: Search by Total Time
Test-Endpoint -Name "Search by Total Time" -Url "$baseUrl/api/recipes/search?total_time=<=60" -Description "Search recipes with total time <= 60 minutes"

# Test 9: Search by Calories
Test-Endpoint -Name "Search by Calories" -Url "$baseUrl/api/recipes/search?calories=<=400" -Description "Search recipes with calories <= 400"

# Test 10: Complex Search
Test-Endpoint -Name "Complex Search" -Url "$baseUrl/api/recipes/search?cuisine=Southern&rating=>=4.7&limit=2" -Description "Search Southern recipes with rating >= 4.7"

# Test 11: Get Recipe by ID
Test-Endpoint -Name "Get Recipe by ID" -Url "$baseUrl/api/recipes/1" -Description "Get specific recipe by ID"

# Test 12: Get Recipe by ID (Different ID)
Test-Endpoint -Name "Get Recipe by ID (ID: 3)" -Url "$baseUrl/api/recipes/3" -Description "Get another specific recipe by ID"

# Test 13: Invalid Recipe ID
Test-Endpoint -Name "Invalid Recipe ID" -Url "$baseUrl/api/recipes/999" -Description "Test error handling for non-existent recipe"

# Test 14: Invalid Endpoint
Test-Endpoint -Name "Invalid Endpoint" -Url "$baseUrl/api/invalid" -Description "Test 404 error handling"

Write-Host "🎉 API testing completed!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Summary:" -ForegroundColor Cyan
Write-Host "   • All endpoints have been tested" -ForegroundColor Gray
Write-Host "   • Frontend is available at: http://localhost:3000" -ForegroundColor Gray
Write-Host "   • Backend is available at: http://localhost:3001" -ForegroundColor Gray
Write-Host "   • API documentation: http://localhost:3001/" -ForegroundColor Gray
Write-Host ""
