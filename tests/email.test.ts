import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clearMockEmails,
  confirmationEmail,
  isMockEmail,
  sendEmail,
} from "@/lib/email";
import { isValidEmail, sha256 } from "@/lib/crypto";

afterEach(() => {
  clearMockEmails();
  vi.unstubAllGlobals();
  process.env.EMAIL_MODE = "mock";
  delete process.env.RESEND_API_KEY;
});

describe("email", () => {
  it("defaults to mock mode", () => {
    process.env.EMAIL_MODE = "mock";
    expect(isMockEmail()).toBe(true);
  });

  it("sends via Resend in live mode", async () => {
    process.env.EMAIL_MODE = "live";
    process.env.RESEND_API_KEY = "re_test";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => "",
    });
    vi.stubGlobal("fetch", fetchMock);
    await sendEmail({
      to: "a@b.co",
      subject: "Hi",
      html: "<p>hi</p>",
      text: "hi",
      headers: { "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
    });
    expect(fetchMock).toHaveBeenCalled();
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.from).toBe("updates@send.zk0.bot");
    expect(body.headers["List-Unsubscribe-Post"]).toBe(
      "List-Unsubscribe=One-Click",
    );
  });

  it("throws in live mode without an API key", async () => {
    process.env.EMAIL_MODE = "live";
    await expect(
      sendEmail({ to: "a@b.co", subject: "x", html: "x", text: "x" }),
    ).rejects.toThrow(/RESEND_API_KEY/);
  });

  it("surfaces Resend HTTP errors", async () => {
    process.env.EMAIL_MODE = "live";
    process.env.RESEND_API_KEY = "re_test";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        text: async () => "boom",
      }),
    );
    await expect(
      sendEmail({ to: "a@b.co", subject: "x", html: "x", text: "x" }),
    ).rejects.toThrow(/Resend failed/);
  });

  it("confirmation email includes list-unsubscribe headers", () => {
    const mail = confirmationEmail("a@b.co", "conf", "unsub");
    expect(mail.headers!["List-Unsubscribe"]).toContain("unsub");
    expect(mail.headers!["List-Unsubscribe"]).toMatch(
      /\/api\/newsletter\/unsubscribe\/\?token=/,
    );
    expect(mail.headers!["List-Unsubscribe-Post"]).toBe(
      "List-Unsubscribe=One-Click",
    );
  });

  it("confirmation html and text include confirm URL, unsubscribe URL, headers, and CAN-SPAM postal address", () => {
    const mail = confirmationEmail("a@b.co", "conf-token", "unsub-token");
    const confirmUrl =
      "https://zk0.bot/newsletter/confirm/?token=conf-token";
    const unsubscribeUrl =
      "https://zk0.bot/newsletter/unsubscribe/?token=unsub-token";
    const listUnsubscribeUrl =
      "https://zk0.bot/api/newsletter/unsubscribe/?token=unsub-token";
    const postal =
      "CocoonHive LLC dba zk0 · 2235 E 6th St, Suite 101, Austin, TX 78702";
    expect(mail.html).toContain(confirmUrl);
    expect(mail.text).toContain(confirmUrl);
    expect(mail.html).toContain("/newsletter/unsubscribe/?token=");
    expect(mail.text).toContain("/newsletter/unsubscribe/?token=");
    expect(mail.html).toContain(unsubscribeUrl);
    expect(mail.text).toContain(unsubscribeUrl);
    expect(mail.html).not.toContain("/api/newsletter/unsubscribe/");
    expect(mail.text).not.toContain("/api/newsletter/unsubscribe/");
    expect(mail.html).toContain(postal);
    expect(mail.text).toContain(postal);
    expect(mail.headers!["List-Unsubscribe"]).toContain(
      "/api/newsletter/unsubscribe/?token=",
    );
    expect(mail.headers!["List-Unsubscribe"]).toBe(`<${listUnsubscribeUrl}>`);
    expect(mail.headers!["List-Unsubscribe-Post"]).toBe(
      "List-Unsubscribe=One-Click",
    );
  });
});

describe("crypto", () => {
  it("hashes stably and validates email", () => {
    expect(sha256("abc")).toHaveLength(64);
    expect(isValidEmail("ok@zk0.bot")).toBe(true);
    expect(isValidEmail("bad")).toBe(false);
  });
});
