export const savedViewKeys = {
  all: ["savedViews"] as const,
  lists: () => [...savedViewKeys.all, "list"] as const,
  list: (teamId: string) => [...savedViewKeys.lists(), teamId] as const,
};
