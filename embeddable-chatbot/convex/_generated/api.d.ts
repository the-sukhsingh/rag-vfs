/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as apiKeys from "../apiKeys.js";
import type * as auth from "../auth.js";
import type * as credits from "../credits.js";
import type * as crons from "../crons.js";
import type * as deepVfs from "../deepVfs.js";
import type * as documents from "../documents.js";
import type * as embeddings from "../embeddings.js";
import type * as groups from "../groups.js";
import type * as lib_chatModel from "../lib/chatModel.js";
import type * as lib_citations from "../lib/citations.js";
import type * as lib_deepAgent from "../lib/deepAgent.js";
import type * as lib_deepVfs from "../lib/deepVfs.js";
import type * as lib_lexical from "../lib/lexical.js";
import type * as lib_ownership from "../lib/ownership.js";
import type * as lib_promptPlaceholder from "../lib/promptPlaceholder.js";
import type * as lib_rateLimits from "../lib/rateLimits.js";
import type * as lib_serverAuth from "../lib/serverAuth.js";
import type * as lib_tier from "../lib/tier.js";
import type * as queryLogs from "../queryLogs.js";
import type * as seed from "../seed.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  apiKeys: typeof apiKeys;
  auth: typeof auth;
  credits: typeof credits;
  crons: typeof crons;
  deepVfs: typeof deepVfs;
  documents: typeof documents;
  embeddings: typeof embeddings;
  groups: typeof groups;
  "lib/chatModel": typeof lib_chatModel;
  "lib/citations": typeof lib_citations;
  "lib/deepAgent": typeof lib_deepAgent;
  "lib/deepVfs": typeof lib_deepVfs;
  "lib/lexical": typeof lib_lexical;
  "lib/ownership": typeof lib_ownership;
  "lib/promptPlaceholder": typeof lib_promptPlaceholder;
  "lib/rateLimits": typeof lib_rateLimits;
  "lib/serverAuth": typeof lib_serverAuth;
  "lib/tier": typeof lib_tier;
  queryLogs: typeof queryLogs;
  seed: typeof seed;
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

export declare const components: {
  rateLimiter: import("@convex-dev/rate-limiter/_generated/component.js").ComponentApi<"rateLimiter">;
};
