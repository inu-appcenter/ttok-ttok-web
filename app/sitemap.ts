import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { getLaboratories } from "@/entities/lab/api";
import { SITE_URL } from "@/shared/config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // 운영 API 주소는 Workers 실행 시점에 주입된다.
  await connection();
  const first = await getLaboratories({ page: 0 });
  const remaining = await Promise.all(
    Array.from({ length: Math.max(0, first.totalPages - 1) }, (_, index) =>
      getLaboratories({ page: index + 1 }),
    ),
  );
  const ids = new Set(
    [first, ...remaining].flatMap(({ content }) => content.map(({ id }) => id)),
  );

  if (ids.size !== first.totalElements) {
    throw new Error("사이트맵의 연구실 수가 전체 조회 결과와 다릅니다.");
  }

  return [
    { url: `${SITE_URL}/` },
    { url: `${SITE_URL}/search` },
    ...Array.from(ids, (id) => ({ url: `${SITE_URL}/labs/${id}` })),
  ];
}
