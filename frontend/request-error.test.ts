import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError, chatRequestError, isAbortError } from "./src/lib/request-error.ts";

test("chatRequestError maps transport and HTTP failures for the banner", () => {
  assert.deepEqual(chatRequestError(new ApiError("network", "offline")), {
    copy: "Cannot reach the server.",
    retry: true,
    signOut: false,
    refreshThreads: false,
  });
  assert.deepEqual(chatRequestError(new ApiError("http", "denied", 401)), {
    copy: "Your session ended. Sign in again.",
    retry: false,
    signOut: true,
    refreshThreads: false,
  });
  assert.deepEqual(chatRequestError(new ApiError("http", "forbidden", 403)), {
    copy: "You do not have access to this chat or workspace.",
    retry: false,
    signOut: false,
    refreshThreads: false,
  });
  assert.deepEqual(chatRequestError(new ApiError("http", "gone", 404)), {
    copy: "That chat no longer exists.",
    retry: false,
    signOut: false,
    refreshThreads: true,
  });
  assert.deepEqual(chatRequestError(new ApiError("http", "invalid", 422)), {
    copy: "That question could not be sent. Shorten or rephrase it.",
    retry: false,
    signOut: false,
    refreshThreads: false,
  });
  assert.deepEqual(chatRequestError(new ApiError("http", "upstream", 502)), {
    copy: "The answer service failed. Nothing was saved. Try again.",
    retry: true,
    signOut: false,
    refreshThreads: false,
  });
  assert.deepEqual(chatRequestError(new Error("custom")), {
    copy: "custom",
    retry: false,
    signOut: false,
    refreshThreads: false,
  });
  assert.deepEqual(chatRequestError("nope"), {
    copy: "The request failed.",
    retry: false,
    signOut: false,
    refreshThreads: false,
  });
});

test("isAbortError is only a DOM abort", () => {
  assert.equal(isAbortError(new DOMException("stopped", "AbortError")), true);
  assert.equal(isAbortError(new DOMException("other", "NotFoundError")), false);
  assert.equal(isAbortError(new Error("AbortError")), false);
});
