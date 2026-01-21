/**
 * M-Pesa Daraja API Integration for QuickSTK
 * Supports STK Push, B2C, B2Pochi, B2B, Query, and Ratiba APIs
 */

import { validateAndNormalizeMSISDN } from './validation';

// M-Pesa API endpoints
const SANDBOX_BASE_URL = 'https://sandbox.safaricom.co.ke';
const PRODUCTION_BASE_URL = 'https://api.safaricom.co.ke';

// M-Pesa API types
export type MpesaEnvironment = 'sandbox' | 'live';

export interface MpesaCredentials {
    consumerKey: string;
    consumerSecret: string;
    shortcode: string;
    passkey: string;
    initiatorName?: string;
    securityCredential?: string;
}

export interface STKPushRequest {
    phoneNumber: string;
    amount: number; // In KES, will be validated as whole number
    accountReference: string;
    transactionDesc: string;
    callbackURL: string;
    customDisplayName?: string; // High-value branding feature
}

export interface STKPushResponse {
    MerchantRequestID: string;
    CheckoutRequestID: string;
    ResponseCode: string;
    ResponseDescription: string;
    CustomerMessage: string;
}

export interface STKQueryRequest {
    checkoutRequestID: string;
}

export interface B2CRequest {
    phoneNumber: string;
    amount: number; // In KES
    commandID: 'SalaryPayment' | 'BusinessPayment' | 'PromotionPayment';
    remarks: string;
    occasion?: string;
    resultURL: string;
    queueTimeOutURL: string;
    originatorConversationID: string;
}

export interface B2PochiRequest extends Omit<B2CRequest, 'commandID'> {
    commandID: 'BusinessPayToPochi';
}

export interface B2BRequest {
    primaryShortCode: string; // Till number (debit party)
    receiverShortCode: string; // Paybill (credit party)
    amount: number;
    paymentRef: string;
    partnerName: string;
    callbackURL: string;
    requestRefID: string;
}

export interface RatibaRequest {
    standingOrderName: string;
    startDate: string; // YYYYMMDD
    endDate: string; // YYYYMMDD
    amount: number;
    phoneNumber: string;
    accountReference: string;
    transactionDesc: string;
    frequency: '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8';
    callbackURL: string;
}

/**
 * M-Pesa API Client
 */
export class MpesaClient {
    private credentials: MpesaCredentials;
    private environment: MpesaEnvironment;
    private baseURL: string;
    private accessToken: string | null = null;
    private tokenExpiry: number = 0;

    constructor(credentials: MpesaCredentials, environment: MpesaEnvironment) {
        this.credentials = credentials;
        this.environment = environment;
        this.baseURL = environment === 'sandbox' ? SANDBOX_BASE_URL : PRODUCTION_BASE_URL;
    }

    /**
     * Get OAuth access token
     * Tokens are cached and auto-refreshed
     */
    private async getAccessToken(): Promise<string> {
        // Return cached token if still valid (with 5 minute buffer)
        if (this.accessToken && this.tokenExpiry > Date.now() + 300000) {
            return this.accessToken;
        }

        const auth = btoa(`${this.credentials.consumerKey}:${this.credentials.consumerSecret}`);

        const response = await fetch(`${this.baseURL}/oauth/v1/generate?grant_type=client_credentials`, {
            method: 'GET',
            headers: {
                'Authorization': `Basic ${auth}`,
            },
        });

        if (!response.ok) {
            throw new Error(`Failed to get access token: ${response.statusText}`);
        }

        const data = await response.json();
        this.accessToken = data.access_token;

        if (!this.accessToken) {
            throw new Error('Failed to receive access token from M-Pesa');
        }

        // Tokens expire in 3599 seconds (almost 1 hour)
        this.tokenExpiry = Date.now() + (data.expires_in * 1000);

        return this.accessToken;
    }

    /**
     * Generate password for STK Push
     * Base64(Shortcode + Passkey + Timestamp)
     */
    private generatePassword(timestamp: string): string {
        const str = this.credentials.shortcode + this.credentials.passkey + timestamp;
        return btoa(str);
    }

    /**
     * Get current timestamp in M-Pesa format
     * Format: YYYYMMDDHHmmss
     */
    private getTimestamp(): string {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');

        return `${year}${month}${day}${hours}${minutes}${seconds}`;
    }

    /**
     * Initiate STK Push (M-Pesa Express)
     * Supports custom branding via customDisplayName
     */
    async stkPush(request: STKPushRequest): Promise<STKPushResponse> {
        const token = await this.getAccessToken();
        const timestamp = this.getTimestamp();
        const password = this.generatePassword(timestamp);
        const phoneNumber = validateAndNormalizeMSISDN(request.phoneNumber);

        // Validate amount is whole number
        if (!Number.isInteger(request.amount)) {
            throw new Error('Amount must be a whole number (no decimals)');
        }

        const payload: any = {
            BusinessShortCode: this.credentials.shortcode,
            Password: password,
            Timestamp: timestamp,
            TransactionType: 'CustomerPayBillOnline',
            Amount: request.amount,
            PartyA: phoneNumber,
            PartyB: this.credentials.shortcode,
            PhoneNumber: phoneNumber,
            CallBackURL: request.callbackURL,
            AccountReference: request.accountReference,
            TransactionDesc: request.transactionDesc,
        };

        // Add custom branding if provided
        if (request.customDisplayName) {
            payload.customDisplayName = request.customDisplayName;
        }

        const response = await fetch(`${this.baseURL}/mpesa/stkpush/v1/processrequest`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(`STK Push failed: ${error}`);
        }

        return await response.json();
    }

    /**
     * Query STK Push status
     */
    async stkQuery(request: STKQueryRequest): Promise<any> {
        const token = await this.getAccessToken();
        const timestamp = this.getTimestamp();
        const password = this.generatePassword(timestamp);

        const payload = {
            BusinessShortCode: this.credentials.shortcode,
            Password: password,
            Timestamp: timestamp,
            CheckoutRequestID: request.checkoutRequestID,
        };

        const response = await fetch(`${this.baseURL}/mpesa/stkpushquery/v1/query`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(`STK Query failed: ${error}`);
        }

        return await response.json();
    }

    /**
     * Initiate B2C payment
     */
    async b2cPayment(request: B2CRequest): Promise<any> {
        const token = await this.getAccessToken();
        const phoneNumber = validateAndNormalizeMSISDN(request.phoneNumber);

        if (!this.credentials.initiatorName || !this.credentials.securityCredential) {
            throw new Error('Initiator name and security credential required for B2C');
        }

        const payload = {
            OriginatorConversationID: request.originatorConversationID,
            InitiatorName: this.credentials.initiatorName,
            SecurityCredential: this.credentials.securityCredential,
            CommandID: request.commandID,
            Amount: request.amount,
            PartyA: this.credentials.shortcode,
            PartyB: phoneNumber,
            Remarks: request.remarks,
            QueueTimeOutURL: request.queueTimeOutURL,
            ResultURL: request.resultURL,
            Occassion: request.occasion || '',
        };

        const response = await fetch(`${this.baseURL}/mpesa/b2c/v3/paymentrequest`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(`B2C Payment failed: ${error}`);
        }

        return await response.json();
    }

    /**
     * Initiate B2Pochi payment
     */
    async b2PochiPayment(request: B2PochiRequest): Promise<any> {
        const token = await this.getAccessToken();
        const phoneNumber = validateAndNormalizeMSISDN(request.phoneNumber);

        if (!this.credentials.initiatorName || !this.credentials.securityCredential) {
            throw new Error('Initiator name and security credential required for B2Pochi');
        }

        const payload = {
            OriginatorConversationID: request.originatorConversationID,
            InitiatorName: this.credentials.initiatorName,
            SecurityCredential: this.credentials.securityCredential,
            CommandID: 'BusinessPayToPochi',
            Amount: request.amount,
            PartyA: this.credentials.shortcode,
            PartyB: phoneNumber,
            Remarks: request.remarks,
            QueueTimeOutURL: request.queueTimeOutURL,
            ResultURL: request.resultURL,
            Occassion: request.occasion || '',
        };

        const response = await fetch(`${this.baseURL}/mpesa/b2pochi/v1/paymentrequest`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(`B2Pochi Payment failed: ${error}`);
        }

        return await response.json();
    }

    /**
     * Initiate B2B Express Checkout
     */
    async b2bExpressCheckout(request: B2BRequest): Promise<any> {
        const token = await this.getAccessToken();

        const payload = {
            primaryShortCode: request.primaryShortCode,
            receiverShortCode: request.receiverShortCode,
            amount: request.amount.toString(),
            paymentRef: request.paymentRef,
            callbackUrl: request.callbackURL,
            partnerName: request.partnerName,
            RequestRefID: request.requestRefID,
        };

        const response = await fetch(`${this.baseURL}/v1/ussdpush/get-msisdn`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(`B2B Express Checkout failed: ${error}`);
        }

        return await response.json();
    }

    /**
     * Create Standing Order (M-Pesa Ratiba)
     */
    async createStandingOrder(request: RatibaRequest): Promise<any> {
        const token = await this.getAccessToken();
        const phoneNumber = validateAndNormalizeMSISDN(request.phoneNumber);

        const payload = {
            StandingOrderName: request.standingOrderName,
            StartDate: request.startDate,
            EndDate: request.endDate,
            BusinessShortCode: this.credentials.shortcode,
            TransactionType: 'Standing Order Customer Pay Bill',
            ReceiverPartyIdentifierType: '4', // 4 for PayBill
            Amount: request.amount.toString(),
            PartyA: phoneNumber,
            CallBackURL: request.callbackURL,
            AccountReference: request.accountReference,
            TransactionDesc: request.transactionDesc,
            Frequency: request.frequency,
        };

        const response = await fetch(`${this.baseURL}/standingorder/v1/createStandingOrderExternal`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(`Create Standing Order failed: ${error}`);
        }

        return await response.json();
    }
}

/**
 * Create M-Pesa client instance
 */
export function createMpesaClient(
    environment: MpesaEnvironment,
    credentials: MpesaCredentials
): MpesaClient {
    return new MpesaClient(credentials, environment);
}
