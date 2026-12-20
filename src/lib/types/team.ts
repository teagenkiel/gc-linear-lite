export type Team = {
  id: string;
  workspaceId: string;
  name: string;
  key: string;
  nextTaskNumber: number;
  createdAt: Date;
  updatedAt: Date;
};

export type TeamWithMembership = Team & {
  isMember: boolean;
};
