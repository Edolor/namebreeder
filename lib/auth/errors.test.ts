import { describe, expect, it } from "vitest";
import { friendlyAuthError } from "./errors";

describe("friendlyAuthError", () => {
  it("explains a wrong email or password without saying which", () => {
    expect(friendlyAuthError("Invalid login credentials")).toBe("That email and password don't match. Check both and try again.");
  });

  it("points an existing account to log in", () => {
    expect(friendlyAuthError("User already registered")).toBe("There's already an account with this email. Log in instead.");
  });

  it("explains a short or weak password", () => {
    expect(friendlyAuthError("Password should be at least 6 characters.")).toBe("Use a password of at least 6 characters.");
  });

  it("explains a badly typed email", () => {
    expect(friendlyAuthError("Unable to validate email address: invalid format")).toBe("That doesn't look like an email address. Check it for typos.");
  });

  it("asks to wait when there are too many attempts", () => {
    expect(friendlyAuthError("email rate limit exceeded")).toBe("Too many tries in a short time. Wait a minute, then try again.");
    expect(friendlyAuthError("Request rate limit reached")).toBe("Too many tries in a short time. Wait a minute, then try again.");
  });

  it("blames the connection, not the person, when the request never landed", () => {
    expect(friendlyAuthError("Failed to fetch")).toBe("We couldn't reach the server. Check your connection and try again.");
  });

  it("never shows setup errors such as a bad key to the person", () => {
    expect(friendlyAuthError("Invalid API key")).toBe("Sign-in isn't working on our side right now. Try again in a few minutes.");
  });

  it("falls back to a calm general message for anything unknown", () => {
    expect(friendlyAuthError("weird internal thing")).toBe("Something went wrong. Try again in a moment.");
    expect(friendlyAuthError(undefined)).toBe("Something went wrong. Try again in a moment.");
  });
});
