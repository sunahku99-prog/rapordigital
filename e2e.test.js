/**
 * E2E Tests for Rapor Digital
 * Run with: npm test (requires dev server running)
 * Base URL: http://localhost:3000
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

async function request(method, path, body = null) {
  const opts = {
    method,
    headers: { 'content-type': 'application/json' },
  };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${path}`, opts);
  const data = await res.json();
  return { status: res.status, data };
}

// Test utilities
function assert(condition, message) {
  if (!condition) throw new Error(`❌ ${message}`);
  console.log(`✓ ${message}`);
}

async function test(name, fn) {
  try {
    await fn();
    console.log(`\n✅ ${name}\n`);
  } catch (err) {
    console.error(`\n❌ ${name}\n`, err.message, '\n');
    process.exitCode = 1;
  }
}

// Tests
async function runTests() {
  console.log('🧪 Starting E2E Tests for Rapor Digital\n');

  // Test 1: Health check
  await test('Health Check', async () => {
    const { status, data } = await request('GET', '/api/health');
    assert(status === 200, 'GET /api/health returns 200');
    assert(data.status, 'Response has status field');
    assert(data.counts, 'Response has counts field');
  });

  // Test 2: Get settings
  await test('List All Settings', async () => {
    const { status, data } = await request('GET', '/api/admin/settings');
    assert(status === 200, 'GET /api/admin/settings returns 200');
    assert(Array.isArray(data), 'Response is array');
    console.log(`  Found ${data.length} settings`);
  });

  // Test 3: Get default grading weights
  await test('Get Default Grading Weights', async () => {
    const { status, data } = await request('GET', '/api/admin/settings/gradingWeights_default');
    assert(status === 200, 'Found default weights');
    assert(data.key === 'gradingWeights_default', 'Key matches');
    assert(data.value, 'Value exists');
  });

  // Test 4: Create/update a custom setting
  await test('Create/Update Custom Setting', async () => {
    const customKey = `gradingWeights_test_${Date.now()}`;
    const value = { harian: 0.25, tugas: 0.25, uts: 0.25, uas: 0.25 };

    const { status, data } = await request('POST', '/api/admin/settings', { key: customKey, value });
    assert(status === 201, 'POST returns 201');
    assert(data.key === customKey, 'Key was saved');

    // Verify it exists
    const { status: getStatus } = await request('GET', `/api/admin/settings/${customKey}`);
    assert(getStatus === 200, 'Setting can be retrieved');

    // Delete it
    const { status: delStatus } = await request('DELETE', `/api/admin/settings/${customKey}`);
    assert(delStatus === 200, 'DELETE returns 200');
  });

  // Test 5: Import students (JSON)
  await test('Import Students (JSON)', async () => {
    const rows = [
      { NISN: '0123456789', 'NAMA SISWA': 'Budi Santoso', KELAS: 'VII-A', 'NAMA ORANG TUA': 'Bapak Budi' },
      { NISN: '0987654321', 'NAMA SISWA': 'Siti Nurhaliza', KELAS: 'VII-A', 'NAMA ORANG TUA': 'Ibu Siti' },
    ];

    const { status, data } = await request('POST', '/api/admin/students/import', { rows });
    assert(status === 200, 'POST returns 200');
    assert(data.count >= 0, 'Response has count field');
    console.log(`  Imported/updated ${data.count} students`);
  });

  // Test 6: Get classes
  await test('Get Classes List', async () => {
    const { status, data } = await request('GET', '/api/admin/classes');
    assert(status === 200, 'GET /api/admin/classes returns 200');
    assert(data.classes, 'Response has classes array');
    console.log(`  Found ${data.classes.length} classes`);
  });

  // Test 7: Get subjects
  await test('Get Subjects List', async () => {
    const { status, data } = await request('GET', '/api/admin/subjects/list');
    assert(status === 200, 'GET /api/admin/subjects/list returns 200');
    assert(data.subjects, 'Response has subjects array');
    console.log(`  Found ${data.subjects.length} subjects`);
  });

  // Test 8: Import grades (values upsert)
  await test('Import Grades (Upsert)', async () => {
    const rows = [
      {
        NISN: '0123456789',
        'SUBJECT CODE': 'MATH',
        'ACADEMIC YEAR': '2025/2026',
        SEMESTER: 1,
        'NILAI HARIAN DAN TUGAS': 85,
        'NILAI STS': 88,
        'NILAI SAS': 90,
      },
    ];

    const { status, data } = await request('POST', '/api/admin/grades/import', {
      rows,
      subjectCode: 'MATH',
      academicYear: '2025/2026',
      semester: 1,
      className: 'VII-A',
    });

    assert(status === 200, 'POST returns 200');
    assert(data.ok || data.message, 'Response indicates success');
    console.log(`  ${data.message}`);
  });

  // Test 9: Download student template
  await test('Download Student Template (Excel)', async () => {
    const res = await fetch(`${BASE_URL}/api/templates/siswa`);
    assert(res.status === 200, 'GET /api/templates/siswa returns 200');
    assert(res.headers.get('content-type')?.includes('spreadsheet'), 'Returns Excel file');
  });

  // Test 10: Download grades template
  await test('Download Grades Template (Excel)', async () => {
    const res = await fetch(`${BASE_URL}/api/templates/nilai-harian`);
    assert(res.status === 200, 'GET /api/templates/nilai-harian returns 200');
    assert(res.headers.get('content-type')?.includes('spreadsheet'), 'Returns Excel file');
  });

  // Test 11: Download report card template
  await test('Download Report Card Template (Excel)', async () => {
    const res = await fetch(`${BASE_URL}/api/templates/rapor`);
    assert(res.status === 200, 'GET /api/templates/rapor returns 200');
    assert(res.headers.get('content-type')?.includes('spreadsheet'), 'Returns Excel file');
  });

  // Test 12: Export leger (class report)
  await test('Export Leger (Class Report Excel)', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/leger/export?className=VII-A&academicYear=2025%2F2026&semester=1`);
    assert(res.status === 200, 'GET /api/admin/leger/export returns 200');
    assert(res.headers.get('content-type')?.includes('spreadsheet'), 'Returns Excel file');
  });

  // Test 13: Export students (XLSX)
  await test('Export Students (Excel)', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/students/export`);
    assert(res.status === 200, 'GET /api/admin/students/export returns 200');
    assert(res.headers.get('content-type')?.includes('spreadsheet'), 'Returns Excel file');
  });

  console.log('\n🎉 All tests passed!\n');
}

runTests().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
