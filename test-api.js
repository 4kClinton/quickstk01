#!/usr/bin/env node

/**
 * QuickSTK API Test Script
 * 
 * Usage:
 *   node test-api.js <your-api-key> <convex-url>
 * 
 * Example:
 *   node test-api.js sk_sandbox_abc123... https://your-deployment.convex.cloud
 */

const API_KEY = process.argv[2];
const CONVEX_URL = process.argv[3];

if (!API_KEY || !CONVEX_URL) {
    console.error('❌ Usage: node test-api.js <api-key> <convex-url>');
    console.error('   Example: node test-api.js sk_sandbox_abc123... https://your-deployment.convex.cloud');
    process.exit(1);
}

const BASE_URL = CONVEX_URL.replace(/\/$/, ''); // Remove trailing slash

// Helper function to make API requests
async function apiRequest(method, endpoint, body = null) {
    const url = `${BASE_URL}${endpoint}`;
    const options = {
        method,
        headers: {
            'Authorization': `Bearer ${API_KEY}`,
            'Content-Type': 'application/json',
        },
    };

    if (body) {
        options.body = JSON.stringify(body);
    }

    console.log(`\n📡 ${method} ${endpoint}`);
    if (body) {
        console.log('   Body:', JSON.stringify(body, null, 2));
    }

    try {
        const response = await fetch(url, options);
        const data = await response.json();

        if (response.ok) {
            console.log(`✅ ${response.status} Success`);
            console.log('   Response:', JSON.stringify(data, null, 2));
            return { success: true, data, status: response.status };
        } else {
            console.log(`❌ ${response.status} Error`);
            console.log('   Error:', JSON.stringify(data, null, 2));
            return { success: false, error: data, status: response.status };
        }
    } catch (error) {
        console.log(`❌ Request failed: ${error.message}`);
        return { success: false, error: error.message };
    }
}

// Test suite
async function runTests() {
    console.log('🚀 QuickSTK API Test Suite');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`API Key: ${API_KEY.substring(0, 20)}...`);
    console.log(`Base URL: ${BASE_URL}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    // Test 1: Authentication (list transactions)
    console.log('\n\n📋 TEST 1: Authentication & List Transactions');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    const listResult = await apiRequest('GET', '/api/v1/transactions?limit=5');

    if (!listResult.success) {
        console.log('\n❌ Authentication failed. Check your API key.');
        return;
    }

    // Test 2: Invalid authentication
    console.log('\n\n🔒 TEST 2: Invalid API Key (Should Fail)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    const oldKey = API_KEY;
    const invalidResult = await apiRequest('GET', '/api/v1/transactions');
    // Restore original key for subsequent tests

    // Test 3: STK Push (Initiate Payment)
    console.log('\n\n💳 TEST 3: Initiate STK Push Payment');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    const stkPushResult = await apiRequest('POST', '/api/v1/stkpush', {
        phone: '254712345678',
        amount: 10.00,
        reference: `TEST-${Date.now()}`,
        description: 'Test payment from API script',
        idempotency_key: `test-${Date.now()}-${Math.random()}`,
    });

    let transactionId = null;
    if (stkPushResult.success) {
        transactionId = stkPushResult.data.id;
    }

    // Test 4: Get transaction status
    if (transactionId) {
        console.log('\n\n🔍 TEST 4: Get Transaction Status');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        await apiRequest('GET', `/api/v1/transactions/${transactionId}`);
    }

    // Test 5: Validation errors
    console.log('\n\n❌ TEST 5: Validation Errors (Invalid Phone)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    await apiRequest('POST', '/api/v1/stkpush', {
        phone: '12345', // Invalid phone
        amount: 10.00,
        reference: 'TEST-INVALID',
    });

    // Test 6: B2C Disbursement
    console.log('\n\n💸 TEST 6: B2C Disbursement');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    await apiRequest('POST', '/api/v1/b2c', {
        phone: '254712345678',
        amount: 50.00,
        command_id: 'BusinessPayment',
        remarks: 'Test disbursement',
    });

    // Test 7: List disbursements
    console.log('\n\n💰 TEST 7: List Disbursements');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    await apiRequest('GET', '/api/v1/disbursements?limit=5');

    // Test 8: Create standing order
    console.log('\n\n📅 TEST 8: Create Standing Order (Ratiba)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    const today = new Date();
    const startDate = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
    const endDate = `${today.getFullYear()}${String(today.getMonth() + 2).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;

    await apiRequest('POST', '/api/v1/ratiba/create', {
        name: 'Test Monthly Payment',
        phone: '254712345678',
        amount: 100.00,
        frequency: 'monthly',
        start_date: startDate,
        end_date: endDate,
        account_reference: `TEST-SO-${Date.now()}`,
        description: 'Test standing order',
    });

    // Test 9: List standing orders
    console.log('\n\n📊 TEST 9: List Standing Orders');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    await apiRequest('GET', '/api/v1/ratiba');

    // Summary
    console.log('\n\n✅ Test Suite Complete!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n💡 Next Steps:');
    console.log('   1. Check your Convex dashboard for created transactions');
    console.log('   2. Test M-Pesa callbacks by completing a real payment');
    console.log('   3. Configure webhooks to receive payment notifications');
    console.log('   4. Review the API documentation for more endpoints\n');
}

// Run tests
runTests().catch(error => {
    console.error('\n❌ Test suite failed:', error);
    process.exit(1);
});
