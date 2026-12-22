"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { AppId } from "@/lib/apps";

/**
 * Each app is its own file and is only downloaded when it is first opened, or
 * just before, when the pointer reaches its icon.
 */
const load = {
  finder: () => import("./finder"),
  safari: () => import("./safari"),
  mail: () => import("./mail"),
  contacts: () => import("./contacts"),
  preview: () => import("./preview"),
  about: () => import("./about"),
  info: () => import("./info"),
} satisfies Partial<Record<AppId, () => Promise<{ default: ComponentType }>>>;

const Waiting = () => <div className="h-full bg-window" aria-busy="true" />;

const views = Object.fromEntries(
  Object.entries(load).map(([id, get]) => [id, dynamic(get, { loading: Waiting })]),
) as Partial<Record<AppId, ComponentType>>;

export const preload = (id: AppId) => void (load as Partial<Record<AppId, () => Promise<unknown>>>)[id]?.();

export function AppView({ app }: { app: AppId }) {
  const View = views[app];
  return View ? <View /> : <div data-drag className="grid h-full place-items-center bg-window text-label-2">Not built yet</div>;
}
