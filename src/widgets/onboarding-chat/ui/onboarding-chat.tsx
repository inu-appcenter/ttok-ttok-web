"use client";

import { EXTERNAL_LINKS } from "@/shared/config";
import { AnalyticsAnchor } from "@/shared/lib/analytics/link";
import { captureAnalytics, setAnalyticsPurpose } from "@/shared/lib/analytics";
import { useRouter } from "next/navigation";

import {
  completeOnboarding,
  OnboardingFlow,
  searchOnboardingLaboratories,
  type OnboardingAnswers,
  type OnboardingReviewOptions,
} from "@/features/onboarding";
import { LabSearchCombobox } from "@/features/search-lab";
import type { CollegeOption } from "@/entities/lab";

import { OnboardingHeader } from "./onboarding-header";
import { FinderResults } from "./finder-results";

type OnboardingChatProps = {
  completionHref?: string;
  colleges?: CollegeOption[];
  collegesError?: string;
  reviewOptions?: OnboardingReviewOptions;
  reviewOptionsError?: string;
};

export function OnboardingChat({
  completionHref = "/",
  colleges,
  collegesError,
  reviewOptions,
  reviewOptionsError,
}: OnboardingChatProps) {
  const router = useRouter();

  async function handleComplete(
    answers: OnboardingAnswers,
    href = completionHref,
    openInNewTab = false,
  ) {
    const labTab = openInNewTab ? window.open("about:blank", "_blank") : null;
    if (labTab) labTab.opener = null;
    try {
      const result = await completeOnboarding(answers, ({ purpose, success, error_code }) => {
        if (success) setAnalyticsPurpose(purpose);
        captureAnalytics("submit_onboarding", { purpose, success, ...(error_code ? { error_code } : {}) });
      });
      if (!result.ok) throw new Error(result.message);

      if (labTab) {
        labTab.location.replace(new URL(href, window.location.origin));
        router.replace("/");
      } else {
        router.replace(href);
      }
      router.refresh();
    } catch (error) {
      labTab?.close();
      throw error;
    }
  }

  return (
    <main className="flex min-h-screen flex-col bg-bg-default max-md:h-dvh max-md:min-h-0 max-md:overflow-hidden">
      <OnboardingHeader />
      <OnboardingFlow
        completionHref={completionHref}
        colleges={colleges}
        collegesError={collegesError}
        onComplete={handleComplete}
        renderFinderResults={(props) => <FinderResults {...props} />}
        renderLabSearch={({
          onClearSelection,
          onSelect,
          selectedLaboratoryId,
        }) => (
          <LabSearchCombobox
            emptyContent={
              <p className="flex flex-wrap items-center gap-1 px-5 py-3.5 text-sm text-text-subtlest">
                검색 결과가 없어요
                <AnalyticsAnchor
                  event="click_report"
                  properties={{ location: "onboarding" }}
                  href={EXTERNAL_LINKS.report}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-sm text-text-subtle underline focus-visible:outline-2 focus-visible:outline-border-primary"
                >
                  제보하기
                </AnalyticsAnchor>
              </p>
            }
            onClearSelection={onClearSelection}
            onSearch={searchOnboardingLaboratories}
            onSelect={onSelect}
            selectedLabId={
              selectedLaboratoryId ? String(selectedLaboratoryId) : undefined
            }
          />
        )}
        reviewOptions={reviewOptions}
        reviewOptionsError={reviewOptionsError}
      />
    </main>
  );
}

export type { OnboardingChatProps };
