"use client";

import { useEffect } from "react";
import { Notice, noticeButton, noticePrimary } from "@/components/ui/notice";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <Notice
      title="The desktop stopped working"
      actions={
        <>
          <button type="button" onClick={retry} className={noticePrimary}>Start it again</button>
          {/* A full page load, in case the script that failed is the one that changes pages. */}
          <a href="/simple" className={noticeButton}>Everything on one page</a>
        </>
      }
    >
      Something in the page failed. The simple view has the same content and does not depend on it.
    </Notice>
  );
}
