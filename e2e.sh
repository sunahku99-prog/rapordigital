#!/bin/bash
# E2E Tests using curl
# Run with: bash e2e.sh
# Requires dev server: npm run dev

BASE_URL="${BASE_URL:-http://localhost:3000}"
PASSED=0
FAILED=0

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m' # No Color

test_endpoint() {
  local name="$1"
  local method="$2"
  local path="$3"
  local data="$4"
  local expected_status="${5:-200}"

  echo -n "Testing $name... "

  if [ -z "$data" ]; then
    response=$(curl -s -w "\n%{http_code}" -X "$method" "$BASE_URL$path" \
      -H "content-type: application/json")
  else
    response=$(curl -s -w "\n%{http_code}" -X "$method" "$BASE_URL$path" \
      -H "content-type: application/json" \
      -d "$data")
  fi

  status=$(echo "$response" | tail -n 1)
  body=$(echo "$response" | head -n -1)

  if [ "$status" = "$expected_status" ]; then
    echo -e "${GREEN}✓${NC} ($status)"
    ((PASSED++))
  else
    echo -e "${RED}✗${NC} (got $status, expected $expected_status)"
    echo "Response: $body"
    ((FAILED++))
  fi
}

echo "🧪 E2E Tests for Rapor Digital"
echo "Base URL: $BASE_URL"
echo ""

# Test health
test_endpoint "Health Check" "GET" "/api/health" "" "200"

# Test settings
test_endpoint "List Settings" "GET" "/api/admin/settings" "" "200"
test_endpoint "Get Default Weights" "GET" "/api/admin/settings/gradingWeights_default" "" "200"

# Test create setting
test_endpoint "Create Setting" "POST" "/api/admin/settings" \
  '{"key":"test_'$(date +%s)'","value":{"a":1}}' "201"

# Test students
test_endpoint "Import Students" "POST" "/api/admin/students/import" \
  '{"rows":[{"NISN":"0123456789","NAMA SISWA":"Test","KELAS":"VII-A"}]}' "200"
test_endpoint "Export Students" "GET" "/api/admin/students/export" "" "200"

# Test classes & subjects
test_endpoint "Get Classes" "GET" "/api/admin/classes" "" "200"
test_endpoint "Get Subjects" "GET" "/api/admin/subjects/list" "" "200"

# Test templates
test_endpoint "Template: Nilai Harian" "GET" "/api/templates/nilai-harian" "" "200"
test_endpoint "Template: Rapor" "GET" "/api/templates/rapor" "" "200"
test_endpoint "Template: Siswa" "GET" "/api/templates/siswa" "" "200"

# Test grades import
test_endpoint "Import Grades" "POST" "/api/admin/grades/import" \
  '{"rows":[{"NISN":"0123456789","SUBJECT CODE":"MATH","H1":85,"NILAI HARIAN DAN TUGAS":82}],"subjectCode":"MATH","academicYear":"2025/2026","semester":1,"className":"VII-A"}' "200"

# Test leger
test_endpoint "Export Leger" "GET" "/api/admin/leger/export?className=VII-A&academicYear=2025%2F2026&semester=1" "" "200"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "${GREEN}Passed: $PASSED${NC}"
echo -e "${RED}Failed: $FAILED${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ $FAILED -eq 0 ]; then
  echo -e "${GREEN}✓ All tests passed!${NC}"
  exit 0
else
  echo -e "${RED}✗ Some tests failed${NC}"
  exit 1
fi
