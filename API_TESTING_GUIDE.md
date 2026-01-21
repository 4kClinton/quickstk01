# QuickSTK API Testing Guide

## Prerequisites

1. **Convex Deployment Running**
   ```bash
   npx convex dev --typecheck=disable
   ```

2. **API Keys Generated**
   - Go to your QuickSTK dashboard
   - Navigate to Settings → API Keys
   - Generate a sandbox API key
   - Copy the secret key (shown once!)

## Running the Test Script

### Basic Usage

```bash
node test-api.js <your-api-key> <convex-url>
```

### Example

```bash
node test-api.js sk_sandbox_abc123xyz456... https://decisive-fox-123.convex.cloud
```

### Finding Your Convex URL

Your Convex URL is shown when running `npx convex dev`. Look for:
```
Deployment URL: https://decisive-fox-123.convex.cloud
```

## What the Test Script Does

The script tests all major API endpoints:

### ✅ Tests Included

1. **Authentication** - Verifies API key works
2. **List Transactions** - GET `/api/v1/transactions`
3. **Invalid API Key** - Tests error handling
4. **STK Push Payment** - POST `/api/v1/stkpush`
5. **Get Transaction** - GET `/api/v1/transactions/:id`
6. **Validation Errors** - Tests input validation
7. **B2C Disbursement** - POST `/api/v1/b2c`
8. **List Disbursements** - GET `/api/v1/disbursements`
9. **Create Standing Order** - POST `/api/v1/ratiba/create`
10. **List Standing Orders** - GET `/api/v1/ratiba`

## Expected Output

```
🚀 QuickSTK API Test Suite
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
API Key: sk_sandbox_abc123...
Base URL: https://decisive-fox-123.convex.cloud
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━


📋 TEST 1: Authentication & List Transactions
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📡 GET /api/v1/transactions?limit=5
✅ 200 Success
   Response: {
     "data": [],
     "has_more": false
   }
...
```

## Manual Testing with cURL

### 1. Test Authentication

```bash
curl https://your-deployment.convex.cloud/api/v1/transactions \
  -H "Authorization: Bearer sk_sandbox_YOUR_KEY"
```

### 2. Initiate STK Push

```bash
curl -X POST https://your-deployment.convex.cloud/api/v1/stkpush \
  -H "Authorization: Bearer sk_sandbox_YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "254712345678",
    "amount": 10.00,
    "reference": "TEST-001",
    "description": "Test payment"
  }'
```

### 3. Get Transaction Status

```bash
curl https://your-deployment.convex.cloud/api/v1/transactions/TRANSACTION_ID \
  -H "Authorization: Bearer sk_sandbox_YOUR_KEY"
```

### 4. B2C Disbursement

```bash
curl -X POST https://your-deployment.convex.cloud/api/v1/b2c \
  -H "Authorization: Bearer sk_sandbox_YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "254712345678",
    "amount": 50.00,
    "command_id": "BusinessPayment",
    "remarks": "Test disbursement"
  }'
```

## Testing with Postman

### Import Collection

Create a new Postman collection with these requests:

**Environment Variables:**
- `base_url`: Your Convex deployment URL
- `api_key`: Your API secret key

**Requests:**

1. **List Transactions**
   - Method: GET
   - URL: `{{base_url}}/api/v1/transactions`
   - Headers: `Authorization: Bearer {{api_key}}`

2. **Create STK Push**
   - Method: POST
   - URL: `{{base_url}}/api/v1/stkpush`
   - Headers: `Authorization: Bearer {{api_key}}`, `Content-Type: application/json`
   - Body (JSON):
     ```json
     {
       "phone": "254712345678",
       "amount": 10.00,
       "reference": "TEST-{{$timestamp}}",
       "description": "Test payment"
     }
     ```

3. **Get Transaction**
   - Method: GET
   - URL: `{{base_url}}/api/v1/transactions/{{transaction_id}}`
   - Headers: `Authorization: Bearer {{api_key}}`

## Troubleshooting

### Error: "Invalid API key"

- **Check format**: Key should start with `sk_sandbox_` or `sk_live_`
- **Verify active**: Check dashboard that key is active
- **Copy carefully**: Secret key is shown only once

### Error: "Module not found"

Make sure you're running Node.js v18+ with native `fetch` support:
```bash
node --version  # Should be >= 18.0.0
```

### Error: "Cannot connect"

- **Convex running?** Check `npx convex dev` is active
- **Correct URL?** Use the deployment URL from Convex console
- **Network?** Check internet connection

### Error: "Validation error"

Check request body matches the API specification:
- Phone: Must be `254XXXXXXXXX` format
- Amount: Must be positive number
- Reference: Alphanumeric, max 50 characters

## Next Steps

After successful testing:

1. **Integrate into your app** using the tested endpoints
2. **Set up webhooks** to receive M-Pesa callback notifications
3. **Test with real M-Pesa** in sandbox environment
4. **Monitor API usage** in your dashboard
5. **Generate production keys** when ready to go live

## Support

If you encounter issues:
1. Check the walkthrough document for detailed API specification
2. Review Convex logs for backend errors
3. Verify M-Pesa credentials are configured correctly
4. Check that required environment variables are set
