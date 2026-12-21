import { Bug, Sparkles, Wrench } from "lucide-react";
import type React from "react";

import { TaskType } from "@/lib/types/task";
import { cn } from "@/lib/utils";

type TaskTypeIconProps = {
  type: TaskType;
  className?: string;
};

export const TaskTypeIcon: React.FC<TaskTypeIconProps> = ({
  type,
  className,
}) => {
  const iconClassName = cn("text-text-secondary h-4 w-4 shrink-0", className);

  switch (type) {
    case TaskType.Feature:
      return <Sparkles aria-hidden="true" className={iconClassName} />;
    case TaskType.Bug:
      return <Bug aria-hidden="true" className={iconClassName} />;
    case TaskType.Chore:
      return <Wrench aria-hidden="true" className={iconClassName} />;
  }
};
