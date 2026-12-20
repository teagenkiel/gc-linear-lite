export const taskKeys = {
  all: ["tasks"] as const,
  lists: () => [...taskKeys.all, "list"] as const,
  list: (teamId: string) => [...taskKeys.lists(), teamId] as const,
};
