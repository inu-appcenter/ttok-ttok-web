"use client";
import { useState } from "react";
import { captureAnalytics } from "@/shared/lib/analytics";
import { LoginRequiredLink } from "@/shared/lib/auth/login-required";
import { useBookmarks, type BookmarkActions } from "../model/use-bookmarks";

export function BookmarkToggle({
  laboratoryId,
  isAuthenticated,
  ...props
}: BookmarkActions & { laboratoryId: number; isAuthenticated: boolean }) {
  if (!isAuthenticated)
    return (
      <LoginRequiredLink
        href="/login"
        isAuthenticated={false}
        className="inline-flex shrink-0 cursor-pointer whitespace-nowrap rounded-lg border border-border-primary px-3 py-1.5 text-sm text-text-primary focus-visible:outline-2 focus-visible:outline-border-primary"
      >
        관심 연구실
      </LoginRequiredLink>
    );
  return <AuthenticatedBookmarkToggle laboratoryId={laboratoryId} {...props} />;
}

function AuthenticatedBookmarkToggle({
  laboratoryId,
  ...props
}: BookmarkActions & { laboratoryId: number }) {
  const state = useBookmarks(props);
  const [optimisticSelection, setOptimisticSelection] = useState<boolean | null>(null);
  const selected = optimisticSelection ?? state.bookmarks.some(
    (item) => item.laboratory.laboratoryId === laboratoryId,
  );
  return (
    <div className="shrink-0">
      <button
        type="button"
        aria-pressed={selected}
        aria-busy={optimisticSelection !== null}
        disabled={state.pending || !state.loaded || state.needsRefresh}
        onClick={() => {
          captureAnalytics("click_lab_page_bookmark", { lab_id: laboratoryId, action: selected ? "remove" : "add" });
          setOptimisticSelection(!selected);
          void state.toggle(laboratoryId).finally(() => setOptimisticSelection(null));
        }}
        className={`cursor-pointer whitespace-nowrap rounded-lg border border-border-primary px-3 py-1.5 text-sm text-text-primary disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-border-primary ${selected ? "bg-bg-primary-subtle" : "bg-bg-default"}`}
      >
        {selected ? "관심 연구실 ✓" : "관심 연구실"}
      </button>
      {state.error ? (
        <p role="alert" className="mt-2 text-xs text-text-error">
          {state.error}{" "}
          <button
            type="button"
            className="underline"
            aria-busy={optimisticSelection !== null}
        disabled={state.pending}
            onClick={() => void state.refresh()}
          >
            다시 불러오기
          </button>
        </p>
      ) : null}
    </div>
  );
}
