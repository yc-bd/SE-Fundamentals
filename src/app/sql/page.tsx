import type { Metadata } from "next";
import SqlPathView from "@/components/sql/SqlPathView";

export const metadata: Metadata = {
  title: "SQL 수련 — SE Fundamentals",
  description: "SW마에스트로 코딩테스트 대비 SQL: SELECT부터 JOIN, 서브쿼리, 윈도 함수까지 브라우저 안의 MySQL 호환 엔진이나 PostgreSQL로 채점하며 연습해요.",
};

export default function SqlPage() {
  return <SqlPathView />;
}
