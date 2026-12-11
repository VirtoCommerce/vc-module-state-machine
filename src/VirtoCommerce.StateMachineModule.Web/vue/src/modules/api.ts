import { SecurityClient } from "@vc-shell/framework";
import { StateMachineClient } from "../api_client/virtocommerce.statemachine";

// The generated clients are plain fetch wrappers (same-origin cookie auth), so one instance each is enough.
export const api = {
  stateMachine: new StateMachineClient(),
  security: new SecurityClient(),
};

/** Small JSON fetch for platform endpoints the generated clients don't cover. */
export async function http<T = unknown>(method: string, url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : {},
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`${method} ${url}: ${res.status} ${await res.text()}`);
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** Page size for searchAll: the platform rejects searches whose skip + take exceeds Crud:MaxResultWindow. */
const SEARCH_ALL_PAGE_SIZE = 100;

/** Reads every page of a search. */
export async function searchAll<T>(
  search: (skip: number, take: number) => Promise<{ results?: T[]; totalCount?: number }>,
): Promise<T[]> {
  const items: T[] = [];
  for (let skip = 0; ; skip += SEARCH_ALL_PAGE_SIZE) {
    const page = await search(skip, SEARCH_ALL_PAGE_SIZE);
    const results = page.results ?? [];
    items.push(...results);
    if (results.length < SEARCH_ALL_PAGE_SIZE || items.length >= (page.totalCount ?? 0)) return items;
  }
}

/** Deep copy that also works on reactive proxies (structuredClone rejects proxies). */
export const clone = <T>(x: T): T => (x === undefined ? x : JSON.parse(JSON.stringify(x)));

/** Message of a failed call, for showError. */
export const errorText = (e: unknown) => String((e as Error)?.message ?? e);
