import type { Metadata } from "next";
import SqlCheatsheetView from "@/components/sql/SqlCheatsheetView";
import { SQL_CHEATSHEET_TITLE } from "@/games/sql/cheatsheet";

export const metadata: Metadata = {
  title: `${SQL_CHEATSHEET_TITLE} — SQL 수련`,
  description: "SQL 작성 순서와 실행 순서, 레벨별 문법과 팁, MySQL · PostgreSQL 함수 사전과 차이를 한 장에.",
};

export default function SqlCheatsheetPage() {
  return <SqlCheatsheetView />;
}
