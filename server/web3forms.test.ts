import { afterEach, describe, expect, it, vi } from "vitest";
import * as dotenv from "dotenv";
import { sendToWeb3Forms } from "../client/src/lib/contactForm";
dotenv.config();

describe("Web3Forms integration", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses the configured access key in the Web3Forms submission contract", async () => {
    const accessKey = process.env.WEB3FORMS_ACCESS_KEY;
    expect(accessKey, "WEB3FORMS_ACCESS_KEY must be set").toBeTruthy();

    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    await sendToWeb3Forms({
      name: "Test User",
      phone: "555-0000",
      email: "test@example.com",
      business: "GOTM Test Business",
      service: "Website Platform & Search Readiness",
      message: "Automated contract validation only.",
    }, accessKey!);

    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.web3forms.com/submit",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
      }),
    );

    const request = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(String(request.body))).toMatchObject({
      access_key: accessKey,
      subject: "GOTM inquiry: Test User — Website Platform & Search Readiness",
      business: "GOTM Test Business",
    });
  });
});
