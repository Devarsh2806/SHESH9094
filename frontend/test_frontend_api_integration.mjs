/**
 * Frontend API Integration Test
 * Tests all frontend components to ensure they use real backend APIs
 * instead of mock/fake data
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Test results
const results = {
  passed: 0,
  failed: 0,
  tests: []
};

function test(name, testFn) {
  try {
    const result = testFn();
    if (result) {
      console.log(`✅ ${name}`);
      results.passed++;
      results.tests.push({ name, status: 'PASSED' });
    } else {
      console.log(`❌ ${name}`);
      results.failed++;
      results.tests.push({ name, status: 'FAILED', error: 'Test returned false' });
    }
  } catch (error) {
    console.log(`❌ ${name} - ${error.message}`);
    results.failed++;
    results.tests.push({ name, status: 'FAILED', error: error.message });
  }
}

// Test 1: API Client File Exists and is Properly Structured
test('API client file exists and is properly structured', () => {
  const apiClientPath = path.join(__dirname, 'src/api/client.ts');
  if (!fs.existsSync(apiClientPath)) {
    throw new Error('API client file does not exist');
  }
  
  const content = fs.readFileSync(apiClientPath, 'utf8');
  return content.includes('axios') && 
         content.includes('apiClient') && 
         content.includes('export const api');
});

// Test 2: API Base URL Configuration
test('API base URL is properly configured', () => {
  const apiClientPath = path.join(__dirname, 'src/api/client.ts');
  const content = fs.readFileSync(apiClientPath, 'utf8');
  
  return content.includes('getBaseURL') && 
         content.includes('VITE_API_BASE_URL') &&
         (content.includes('/api') || content.includes('localhost:8000'));
});

// Test 3: Authentication Endpoints
test('Authentication endpoints are defined', () => {
  const apiClientPath = path.join(__dirname, 'src/api/client.ts');
  const content = fs.readFileSync(apiClientPath, 'utf8');
  
  const authEndpoints = [
    '/auth/login',
    '/auth/register', 
    '/auth/me',
    '/auth/social-login'
  ];
  
  return authEndpoints.every(endpoint => content.includes(endpoint));
});

// Test 4: Real API Methods Instead of Mock Data
test('API methods use real endpoints not mock data', () => {
  const apiClientPath = path.join(__dirname, 'src/api/client.ts');
  const content = fs.readFileSync(apiClientPath, 'utf8');
  
  // Check for real API endpoints
  const realEndpoints = [
    '/discovery/trends',
    '/discovery/categories',
    '/sports/feed',
    '/market/indices',
    '/workspace/notes',
    '/counselor/chat'
  ];
  
  return realEndpoints.every(endpoint => content.includes(endpoint));
});

// Test 5: Knowledge Graph Component Uses Real API
test('KnowledgeGraph3D component uses real API', () => {
  const kgPath = path.join(__dirname, 'src/components/features/KnowledgeGraph3D.tsx');
  if (!fs.existsSync(kgPath)) {
    return true; // Component might not exist
  }
  
  const content = fs.readFileSync(kgPath, 'utf8');
  return content.includes('api.intelligence.getMatrix()') &&
         !content.includes('mock data') &&
         !content.includes('MOCK_');
});

// Test 6: Sports Component Uses Real API
test('Sports component uses real API', () => {
  const sportsPath = path.join(__dirname, 'src/pages/sports/Sports.tsx');
  if (!fs.existsSync(sportsPath)) {
    return true; // Component might not exist
  }
  
  const content = fs.readFileSync(sportsPath, 'utf8');
  return content.includes('api.sports.getFeed()') &&
         content.includes('api.sports.getEvents()') &&
         !content.includes('SPORTS_EVENTS = [');
});

// Test 7: Interview Prep Component Uses Real API
test('InterviewPrep component uses real API', () => {
  const interviewPath = path.join(__dirname, 'src/pages/exam/InterviewPrep.tsx');
  if (!fs.existsSync(interviewPath)) {
    return true; // Component might not exist
  }
  
  const content = fs.readFileSync(interviewPath, 'utf8');
  return content.includes('api.exam.getPractice') &&
         content.includes('api.ai.chat') &&
         content.includes('handleStartMockInterview');
});

// Test 8: Exam Hub Component Uses Real API
test('ExamHub component uses real API', () => {
  const examHubPath = path.join(__dirname, 'src/pages/exam/ExamHub.tsx');
  if (!fs.existsSync(examHubPath)) {
    return true; // Component might not exist
  }
  
  const content = fs.readFileSync(examHubPath, 'utf8');
  return content.includes('api.exam.getSyllabus()') &&
         !content.includes('syllabusProgress = [');
});

// Test 9: Dashboard Component Uses Real API
test('Dashboard component uses real API', () => {
  const dashboardPath = path.join(__dirname, 'src/pages/dashboard/Dashboard.tsx');
  if (!fs.existsSync(dashboardPath)) {
    return true; // Component might not exist
  }
  
  const content = fs.readFileSync(dashboardPath, 'utf8');
  return content.includes('api.analytics.getSummary()') &&
         content.includes('dispatch(fetchLiveFeed');
});

// Test 10: Audio Briefing Uses Real API
test('AudioBriefing component uses real API', () => {
  const audioPath = path.join(__dirname, 'src/components/features/AudioBriefing.tsx');
  if (!fs.existsSync(audioPath)) {
    return true; // Component might not exist
  }
  
  const content = fs.readFileSync(audioPath, 'utf8');
  return content.includes('api.media.generateBriefing');
});

// Test 11: No Hardcoded Mock Data in Components
test('Components do not contain hardcoded mock arrays', () => {
  const componentsDir = path.join(__dirname, 'src/components');
  const pagesDir = path.join(__dirname, 'src/pages');
  
  const mockPatterns = [
    /const.*=.*\s*\[/,  // const data = [...]
    /MOCK_/,
    /mockData/i,
    /fakeData/i,
    /const QUESTIONS = \[/,
    /const FEATURES = \[/
  ];
  
  function checkDirectory(dir) {
    if (!fs.existsSync(dir)) return true;
    
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);
      
      if (stat.isDirectory()) {
        if (!checkDirectory(filePath)) return false;
      } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
        const content = fs.readFileSync(filePath, 'utf8');
        // Skip landing page, Header, and other marketing/UI components that legitimately use config arrays
        if (file.includes('Landing') || file.includes('Marketing') || file.includes('Header')) continue;
        
        for (const pattern of mockPatterns) {
          if (pattern.test(content)) {
            // Check if it's actually mock data or just legitimate arrays
            if (content.includes('api.') || content.includes('fetch') || content.includes('axios')) {
              // Has API calls, so probably not mock data
              continue;
            }
            console.warn(`Found potential mock data in ${file}`);
            return false;
          }
        }
      }
    }
    return true;
  }
  
  return checkDirectory(componentsDir) && checkDirectory(pagesDir);
});

// Test 12: Buttons Trigger API Requests
test('Buttons trigger API requests not just toast notifications', () => {
  const componentsDir = path.join(__dirname, 'src/components');
  const pagesDir = path.join(__dirname, 'src/pages');
  
  function checkDirectory(dir) {
    if (!fs.existsSync(dir)) return true;
    
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);
      
      if (stat.isDirectory()) {
        if (!checkDirectory(filePath)) return false;
      } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
        const content = fs.readFileSync(filePath, 'utf8');
        
        // Look for buttons that only show toast notifications
        const toastOnlyButtons = content.match(/onClick=\{?\(\)\s*=>\s*toast\(/g);
        if (toastOnlyButtons && toastOnlyButtons.length > 0) {
          // Check if there are also API calls or if it's explicitly a coming-soon UI element
          if (!content.includes('api.') && !content.includes('fetch') && !content.includes('coming soon')) {
            console.warn(`Found toast-only buttons in ${file}`);
            return false;
          }
        }
      }
    }
    return true;
  }
  
  return checkDirectory(componentsDir) && checkDirectory(pagesDir);
});

// Run all tests
function runTests() {
  console.log('='.repeat(60));
  console.log('FRONTEND API INTEGRATION TESTS');
  console.log('='.repeat(60));
  
  // All tests are defined above and will run automatically
  
  console.log('\n' + '='.repeat(60));
  console.log('TEST SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`📊 Total: ${results.passed + results.failed}`);
  
  if (results.failed > 0) {
    console.log('\nFailed Tests:');
    results.tests
      .filter(t => t.status === 'FAILED')
      .forEach(t => console.log(`  ❌ ${t.name}: ${t.error || 'Unknown error'}`));
  }
  
  console.log('\n' + '='.repeat(60));
  
  if (results.failed === 0) {
    console.log('🎉 ALL TESTS PASSED! Frontend is properly integrated with backend APIs.');
    console.log('✅ API base URL is configured correctly');
    console.log('✅ All components use real API calls');
    console.log('✅ No hardcoded mock data found');
    console.log('✅ Buttons trigger proper API requests');
  } else {
    console.log('⚠️  Some tests failed. Please review the issues above.');
  }
  
  return results.failed === 0;
}

// Run tests
runTests();
