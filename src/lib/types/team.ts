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

export type TeamMember = {
  id: string;
  name: string;
  avatarUrl: string | null;
};
