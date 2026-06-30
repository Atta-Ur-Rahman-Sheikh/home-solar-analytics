import { createHash, createHmac } from "crypto";

/**
 * Implements the SolisCloud Open Platform request-signing scheme:
 *
 *   Authorization: API {KeyId}:{Sign}
 *   Sign = base64(HMAC-SHA1(KeySecret, StringToSign))
 *   StringToSign = VERB + "\n" + Content-MD5 + "\n" + Content-Type + "\n" + Date + "\n" + CanonicalizedResource
 *
 * This must only run on the server: it needs `KeySecret`, which should
 * never reach the browser.
 */

export interface SignedRequestHeaders {
  "Content-MD5": string;
  "Content-Type": string;
  Date: string;
  Authorization: string;
  [key: string]: string;
}

const CONTENT_TYPE = "application/json";

export function gmtDate(date: Date = new Date()): string {
  return date.toUTCString().replace("GMT", "GMT");
}

export function contentMd5(body: string): string {
  return createHash("md5").update(body, "utf-8").digest("base64");
}

export function signRequest(options: {
  verb: "POST" | "GET";
  canonicalizedResource: string;
  body: string;
  keyId: string;
  keySecret: string;
  date?: Date;
}): SignedRequestHeaders {
  const { verb, canonicalizedResource, body, keyId, keySecret } = options;
  const date = gmtDate(options.date);
  const md5 = body.length > 0 ? contentMd5(body) : "";

  const stringToSign = [verb, md5, CONTENT_TYPE, date, canonicalizedResource].join(
    "\n",
  );

  const sign = createHmac("sha1", keySecret)
    .update(stringToSign, "utf-8")
    .digest("base64");

  return {
    "Content-MD5": md5,
    "Content-Type": CONTENT_TYPE,
    Date: date,
    Authorization: `API ${keyId}:${sign}`,
  };
}
