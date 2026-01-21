/**
 * API Error Handling for QuickSTK
 * Standardized error responses and error codes
 */

export type ApiErrorCode =
    | "authentication_error"
    | "validation_error"
    | "rate_limit_exceeded"
    | "insufficient_funds"
    | "mpesa_error"
    | "resource_not_found"
    | "duplicate_request"
    | "server_error";

export type ApiErrorType =
    | "authentication_error"
    | "validation_error"
    | "api_error"
    | "mpesa_error";

export interface ApiError {
    error: {
        code: ApiErrorCode;
        message: string;
        type: ApiErrorType;
        details?: any;
    };
}

export class QuickSTKApiError extends Error {
    constructor(
        public code: ApiErrorCode,
        public message: string,
        public type: ApiErrorType,
        public statusCode: number,
        public details?: any
    ) {
        super(message);
        this.name = "QuickSTKApiError";
    }

    toJSON(): ApiError {
        return {
            error: {
                code: this.code,
                message: this.message,
                type: this.type,
                details: this.details,
            },
        };
    }
}

/**
 * Create authentication error
 */
export function authenticationError(message: string = "Invalid API key"): QuickSTKApiError {
    return new QuickSTKApiError(
        "authentication_error",
        message,
        "authentication_error",
        401
    );
}

/**
 * Create validation error
 */
export function validationError(message: string, details?: any): QuickSTKApiError {
    return new QuickSTKApiError(
        "validation_error",
        message,
        "validation_error",
        400,
        details
    );
}

/**
 * Create rate limit error
 */
export function rateLimitError(message: string = "Rate limit exceeded"): QuickSTKApiError {
    return new QuickSTKApiError(
        "rate_limit_exceeded",
        message,
        "api_error",
        429
    );
}

/**
 * Create resource not found error
 */
export function notFoundError(resource: string): QuickSTKApiError {
    return new QuickSTKApiError(
        "resource_not_found",
        `${resource} not found`,
        "api_error",
        404
    );
}

/**
 * Create M-Pesa error
 */
export function mpesaError(message: string, details?: any): QuickSTKApiError {
    return new QuickSTKApiError(
        "mpesa_error",
        message,
        "mpesa_error",
        500,
        details
    );
}

/**
 * Create duplicate request error
 */
export function duplicateRequestError(message: string = "Duplicate request"): QuickSTKApiError {
    return new QuickSTKApiError(
        "duplicate_request",
        message,
        "api_error",
        409
    );
}

/**
 * Create server error
 */
export function serverError(message: string = "Internal server error"): QuickSTKApiError {
    return new QuickSTKApiError(
        "server_error",
        message,
        "api_error",
        500
    );
}

/**
 * Convert error to HTTP response
 */
export function errorToResponse(error: QuickSTKApiError | Error): Response {
    if (error instanceof QuickSTKApiError) {
        return new Response(JSON.stringify(error.toJSON()), {
            status: error.statusCode,
            headers: {
                "Content-Type": "application/json",
            },
        });
    }

    // Unknown error - don't expose internals
    const serverErr = serverError();
    return new Response(JSON.stringify(serverErr.toJSON()), {
        status: 500,
        headers: {
            "Content-Type": "application/json",
        },
    });
}
