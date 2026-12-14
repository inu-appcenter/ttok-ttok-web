import type { Metadata } from "next";
import { AnalyticsView } from "@/shared/lib/analytics/view";
import { Suspense } from "react";

import {
  HomePage,
  HomeDepartmentDirectory,
  HomeDepartmentSection,
} from "@/_pages/home";
import { getHomeLabs, getResearchCategories, getCollegeOptions } from "@/entities/lab/api";

export const metadata: Metadata = {
  title: "똑똑 | 인천대학교 연구실 찾기",
  description: "인천대학교 연구실을 학과와 연구 분야별로 찾아보고 교수진, 연구과제, 논문 정보를 확인하세요.",
  alternates: { canonical: "/" },
};

export default async function Page() {
  const [labsResult, categoriesResult, collegesResult] = await Promise.all([
    getHomeLabs().then(
      (labs) => ({ labs, labsError: undefined }),
      () => ({ labs: [], labsError: "연구실 정보를 불러오지 못했습니다." }),
    ),
    getResearchCategories().then(
      (categories) => ({ categories, categoriesError: undefined }),
      () => ({
        categories: [],
        categoriesError:
          "분야 목록을 불러오지 못했습니다. 검색어로 검색해주세요. ",
      }),
    ),
    getCollegeOptions().then(
      (colleges) => ({ colleges, collegesError: undefined }),
      () => ({ colleges: [], collegesError: "학과 목록을 불러오지 못했어요." }),
    ),
  ]);

  return (
    <>
      <AnalyticsView event="view_home" />
      <HomePage
        {...labsResult}
        {...categoriesResult}
        {...collegesResult}
        departmentSection={
          <Suspense fallback={<HomeDepartmentDirectory status="loading" />}>
            <HomeDepartmentSection />
          </Suspense>
        }
      />
    </>
  );
}
