"use client";

import CodeEditor from "@/components/algo/CodeEditor";
import { SqlHighlight } from "./SqlHighlight";

interface Props {
  value: string;
  onChange: (value: string) => void;
  onRun?: () => void;
  onRunAlt?: () => void;
  minHeight?: string;
  label?: string;
}

const paint = (code: string) => <SqlHighlight code={code} />;

/** The shared code editor with SQL colours and two-space indent. */
export default function SqlEditor({ label = "SQL 편집기", ...rest }: Props) {
  return <CodeEditor {...rest} label={label} highlight={paint} indent="  " />;
}
