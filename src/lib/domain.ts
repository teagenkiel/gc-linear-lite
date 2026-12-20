export interface User {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Team {
  id: string;
  workspaceId: string;
  name: string;
  key: string;
  nextTaskNumber: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TeamWithMembership extends Team {
  isMember: boolean;
}

export interface Membership {
  id: string;
  userId: string;
  teamId: string;
  createdAt: Date;
}
