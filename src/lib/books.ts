// BK-2: where a book link goes. Pure. Tags come from the host's settings (AMAZON_IN_TAG, AMAZON_UK_TAG,
// AMAZON_US_TAG), never from the request.
// GL-1 (2026-12-14): the reader goes to their own Amazon store, picked from their country: India to amazon.in, the UK
// to amazon.co.uk, everyone else to amazon.com. A store gets its affiliate tag only when the owner has joined that
// store's Associates programme and set its tag; otherwise the link is plain.
import type { Book } from "@/lib/content/schema";

export type AmazonStore = { host: string; tag: RegExp; env: string };

/** Associates tracking ids: "name-21" for India and the UK, "name-20" for the US. Anything else is ignored. */
export const STORES = {
  IN: { host: "www.amazon.in", tag: /^[a-z0-9][a-z0-9-]{1,40}-21$/i, env: "AMAZON_IN_TAG" },
  GB: { host: "www.amazon.co.uk", tag: /^[a-z0-9][a-z0-9-]{1,40}-21$/i, env: "AMAZON_UK_TAG" },
  US: { host: "www.amazon.com", tag: /^[a-z0-9][a-z0-9-]{1,40}-20$/i, env: "AMAZON_US_TAG" },
} as const satisfies Record<string, AmazonStore>;

/** The store for a visitor's country (from the host's country header). Unknown or other countries go to amazon.com. */
export const storeFor = (country: string | null | undefined): AmazonStore => {
  const c = (country ?? "").toUpperCase();
  return c === "IN" ? STORES.IN : c === "GB" ? STORES.GB : STORES.US;
};

/**
 * The book's Amazon India link (search or product page), moved to the visitor's store and tagged when that store has a
 * valid tag. The path and query carry over: a search ("/s?k=…&i=stripbooks") works the same on every store.
 */
export function amazonLink(url: string, store: AmazonStore = STORES.IN, tag?: string): string {
  const u = new URL(url);
  if (u.hostname !== STORES.IN.host) return url;
  u.hostname = store.host;
  u.searchParams.delete("tag");
  if (tag && store.tag.test(tag)) u.searchParams.set("tag", tag);
  return u.toString();
}

export const bookHref = (b: Pick<Book, "id">) => `/go/book/${b.id}`;
