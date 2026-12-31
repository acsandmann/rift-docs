import { describe, expect, test } from "bun:test";
import { acquisition } from "../src/acquisition";
import { beforeSend } from "../src/umami.mjs";

const site = new URL("https://rift.software/");

describe("acquisition", () => {
  test.each([
    ["", "direct", "direct"],
    ["https://rift.software/blog/", "internal", "internal"],
    ["https://gemini.google.com/", "ai", "gemini"],
    ["https://www.google.co.uk/", "search", "google"],
    ["https://old.reddit.com/r/macapps", "community", "reddit"],
    ["https://github.com/acsandmann/rift", "developer", "github"],
    ["https://notchatgpt.com/", "referral", "referral"],
    ["https://chatgpt.com.example.org/", "referral", "referral"],
  ])("%s", (ref, channel, ref_source) => {
    expect(acquisition(site, ref)).toMatchObject({ channel, ref_source });
  });

  test("explicit campaign overrides the referrer without passing unknown labels to session data", () => {
    const tagged = new URL("?utm_source=chatgpt.com", site);
    expect(acquisition(tagged, "https://github.com/").ref_source).toBe("chatgpt");
    tagged.searchParams.set("utm_source", "someone@example.org");
    expect(acquisition(tagged, "").ref_source).toBe("campaign");
  });
});

describe("Umami payloads", () => {
  // Execute the same standalone function that Astro emits in the document head.
  const hook = (gpc = false) => Function("location", "navigator", "return " + beforeSend.toString())(site, { globalPrivacyControl: gpc });
  test("preserves campaign slugs and removes private parameters and external paths", () => {
    const payload = hook()("performance", {
      url: "/?q=private&utm_source=github&utm_campaign=v1&utm_content=a@b.com#private",
      referrer: "https://github.com/private?query=private",
    });
    expect(payload.url).toBe("https://rift.software/?utm_source=github&utm_campaign=v1");
    expect(payload.referrer).toBe("https://github.com");
  });
  test("drops third-party errors and keeps only bundle coordinates for Rift errors", () => {
    const send = hook();
    expect(send("error", { stack: "https://other.example/_astro/app.js:1:2" })).toBe(false);
    for (const base of ["", "latest/"]) {
      const result = send("error", { name: "TypeError", message: "private", tags: { note: "private" },
        stack: "private\n at https://rift.software/" + base + "_astro/app.js:1:2" });
      expect(result.fingerprint).toEqual(["TypeError", "app.js:1:2"]);
      expect(JSON.stringify(result)).not.toContain("private");
    }
  });
  test("global privacy control suppresses every request type", () => {
    for (const type of ["event", "identify", "performance", "error"]) expect(hook(true)(type, {})).toBe(false);
  });
});
