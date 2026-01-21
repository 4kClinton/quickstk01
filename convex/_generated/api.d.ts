/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as apiKeys from "../apiKeys.js";
import type * as disbursements from "../disbursements.js";
import type * as http from "../http.js";
import type * as kyc from "../kyc.js";
import type * as lib_apiAuth from "../lib/apiAuth.js";
import type * as lib_apiErrors from "../lib/apiErrors.js";
import type * as lib_apiValidation from "../lib/apiValidation.js";
import type * as lib_autoPayout from "../lib/autoPayout.js";
import type * as lib_crypto from "../lib/crypto.js";
import type * as lib_currency from "../lib/currency.js";
import type * as lib_feeCalculator from "../lib/feeCalculator.js";
import type * as lib_mpesa from "../lib/mpesa.js";
import type * as lib_rateLimit from "../lib/rateLimit.js";
import type * as lib_validation from "../lib/validation.js";
import type * as payments from "../payments.js";
import type * as payouts from "../payouts.js";
import type * as ratiba from "../ratiba.js";
import type * as splits from "../splits.js";
import type * as transactions from "../transactions.js";
import type * as users from "../users.js";
import type * as webhooks from "../webhooks.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  apiKeys: typeof apiKeys;
  disbursements: typeof disbursements;
  http: typeof http;
  kyc: typeof kyc;
  "lib/apiAuth": typeof lib_apiAuth;
  "lib/apiErrors": typeof lib_apiErrors;
  "lib/apiValidation": typeof lib_apiValidation;
  "lib/autoPayout": typeof lib_autoPayout;
  "lib/crypto": typeof lib_crypto;
  "lib/currency": typeof lib_currency;
  "lib/feeCalculator": typeof lib_feeCalculator;
  "lib/mpesa": typeof lib_mpesa;
  "lib/rateLimit": typeof lib_rateLimit;
  "lib/validation": typeof lib_validation;
  payments: typeof payments;
  payouts: typeof payouts;
  ratiba: typeof ratiba;
  splits: typeof splits;
  transactions: typeof transactions;
  users: typeof users;
  webhooks: typeof webhooks;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
