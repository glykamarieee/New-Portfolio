import type { Metadata } from "next";
import Link from "next/link";
import { Notice, noticeButton, noticePrimary } from "@/components/ui/notice";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Notice
      title="There is no page at this address"
      actions={
        <>
          <Link href="/" prefetch={false} className={noticePrimary}>Go to the desktop</Link>
          <Link href="/simple" className={noticeButton}>Everything on one page</Link>
        </>
      }
    >
      The link may be old or mistyped. Everything on this site is one step from here.
    </Notice>
  );
}
