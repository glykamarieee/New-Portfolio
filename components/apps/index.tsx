"use client";

import dynamic from "next/dynamic";
import { Component, type ComponentType, type ReactNode } from "react";
import type { AppId } from "@/lib/apps";
import { Button, LinkButton } from "../ui/bits";

/**
 * Each app is its own file and is only downloaded when it is first opened, or
 * just before, when the pointer reaches its icon.
 */
const load = {
  finder: () => import("./finder"),
  safari: () => import("./safari"),
  messages: () => import("./messages"),
  mail: () => import("./mail"),
  contacts: () => import("./contacts"),
  preview: () => import("./preview"),
  photos: () => import("./photos"),
  calendar: () => import("./calendar"),
  notes: () => import("./notes"),
  reminders: () => import("./reminders"),
  wallet: () => import("./wallet"),
  appstore: () => import("./appstore"),
  activity: () => import("./activity"),
  settings: () => import("./settings"),
  findmy: () => import("./findmy"),
  facetime: () => import("./facetime"),
  terminal: () => import("./terminal"),
  vscode: () => import("./vscode"),
  premiere: () => import("./premiere"),
  trash: () => import("./trash"),
  stickies: () => import("./stickies"),
  weather: () => import("./weather"),
  clock: () => import("./clock"),
  calculator: () => import("./calculator"),
  books: () => import("./books"),
  github: () => import("./github"),
  blueprint: () => import("./blueprint"),
  about: () => import("./about"),
  info: () => import("./info"),
} satisfies Record<Exclude<AppId, "launchpad">, () => Promise<{ default: ComponentType }>>;

const Waiting = () => <div className="h-full bg-window" aria-busy="true" />;

const views = Object.fromEntries(
  Object.entries(load).map(([id, get]) => [id, dynamic(get, { loading: Waiting })]),
) as Partial<Record<AppId, ComponentType>>;

export const preload = (id: AppId) => void (load as Partial<Record<AppId, () => Promise<unknown>>>)[id]?.();

/** If one app fails, its window says so and the rest of the desktop carries on. */
class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" data-drag className="grid h-full place-items-center bg-window p-8 text-center">
        <div className="max-w-[340px]">
          <h2 className="text-lg font-semibold">This window could not open</h2>
          <p className="mt-1.5 text-label-2">The connection may have dropped while it was loading. Reloading brings it back.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button look="primary" onClick={() => window.location.reload()}>Reload</Button>
            <LinkButton href="/simple">Everything on one page</LinkButton>
          </div>
        </div>
      </div>
    );
  }
}

export function AppView({ app }: { app: AppId }) {
  const View = views[app];
  return View ? (
    <Guard>
      <View />
    </Guard>
  ) : null;
}
