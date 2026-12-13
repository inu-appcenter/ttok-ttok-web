import assert from "node:assert/strict";
import test from "node:test";
import {
  getDepartmentAnalyticsProperties,
  getSearchAnalyticsProperties,
} from "../src/features/search-lab/model/search-analytics.ts";

test("학과 선택과 검색 결과에서 표시 이름과 코드를 동일한 코드로 집계한다", () => {
  const colleges = [{
    college: "ENG", collegeName: "공과대학",
    departments: [{ department: "ME", departmentName: "기계공학과" }],
  }];
  const codes = { college: "ENG", department: "ME" };
  const names = { college: "공과대학", department: "기계공학과" };
  assert.deepEqual(getDepartmentAnalyticsProperties(names, colleges), codes);
  const conditions = { query: "", category: "", page: 0 };
  assert.deepEqual(
    getSearchAnalyticsProperties({ ...conditions, ...names }, [], colleges),
    getSearchAnalyticsProperties({ ...conditions, ...codes }, [], colleges),
  );
  assert.deepEqual(getDepartmentAnalyticsProperties({ college: "공과대학" }, colleges),
    { college: "ENG", department: null });
  assert.deepEqual(getDepartmentAnalyticsProperties({ department: "미등록" }, colleges),
    { college: null, department: null });
});
