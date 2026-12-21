import { ArrowUp } from "lucide-react";
import type React from "react";

export const RaptureMark: React.FC = () => {
  return (
    <span
      aria-hidden="true"
      className="bg-primary text-on-primary inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
    >
      <ArrowUp className="h-4 w-4" strokeWidth={2.25} />
    </span>
  );
};
