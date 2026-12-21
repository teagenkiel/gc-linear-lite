import type {
  TaskPriority,
  TaskStatus,
  TaskType,
} from "../../src/server/generated/prisma/client";

export const SEED_USER_KEYS = {
  // Product (Teagen Kiel is also the sole member of Spectral App)
  Teagen: "teagen",
  Caleb: "caleb",
  Hannah: "hannah",
  Lucas: "lucas",
  Maya: "maya",
  Sofia: "sofia",

  // Applied AI
  Priya: "priya",
  Daniel: "daniel",
  Nadia: "nadia",
  Owen: "owen",
  MeiLing: "mei-ling",

  // Platform
  Marcus: "marcus",
  Elena: "elena",
} as const;

export type SeedUserKey = (typeof SEED_USER_KEYS)[keyof typeof SEED_USER_KEYS];

export type SeedUserInput = {
  key: SeedUserKey;
  name: string;
  avatarUrl: string;
};

export type SeedTaskInput<TMemberKey extends SeedUserKey = SeedUserKey> = {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  type: TaskType;
  points: 1 | 2 | 3 | 5 | 8 | null;
  assignee: TMemberKey | null;
  creator: TMemberKey;
};

export type SeedTeamInput<TMemberKey extends SeedUserKey = SeedUserKey> = {
  name: string;
  key: string;
  focus: string;
  memberKeys: ReadonlyArray<TMemberKey>;
  tasks: ReadonlyArray<SeedTaskInput<NoInfer<TMemberKey>>>;
};

export function defineSeedTeam<const TMemberKey extends SeedUserKey>(
  team: SeedTeamInput<TMemberKey>,
): SeedTeamInput<TMemberKey> {
  return team;
}

export const SEED_USERS: ReadonlyArray<SeedUserInput> = [
  {
    key: SEED_USER_KEYS.Teagen,
    name: "Teagen Kiel",
    avatarUrl: "/avatars/teagen-kiel.jpg",
  },
  {
    key: SEED_USER_KEYS.Caleb,
    name: "Caleb Mercer",
    avatarUrl: "/avatars/caleb-mercer.jpg",
  },
  {
    key: SEED_USER_KEYS.Hannah,
    name: "Hannah Okafor",
    avatarUrl: "/avatars/hannah-okafor.jpg",
  },
  {
    key: SEED_USER_KEYS.Lucas,
    name: "Lucas Lindqvist",
    avatarUrl: "/avatars/lucas-lindqvist.jpg",
  },
  {
    key: SEED_USER_KEYS.Maya,
    name: "Maya Patel",
    avatarUrl: "/avatars/maya-patel.jpg",
  },
  {
    key: SEED_USER_KEYS.Sofia,
    name: "Sofia Alvarez",
    avatarUrl: "/avatars/sofia-alvarez.jpg",
  },
  {
    key: SEED_USER_KEYS.Priya,
    name: "Priya Nair",
    avatarUrl: "/avatars/priya-nair.jpg",
  },
  {
    key: SEED_USER_KEYS.Daniel,
    name: "Daniel Cho",
    avatarUrl: "/avatars/daniel-cho.jpg",
  },
  {
    key: SEED_USER_KEYS.Nadia,
    name: "Nadia Benali",
    avatarUrl: "/avatars/nadia-benali.jpg",
  },
  {
    key: SEED_USER_KEYS.Owen,
    name: "Owen Gallagher",
    avatarUrl: "/avatars/owen-gallagher.jpg",
  },
  {
    key: SEED_USER_KEYS.MeiLing,
    name: "Mei-Ling Zhou",
    avatarUrl: "/avatars/mei-ling-zhou.jpg",
  },
  {
    key: SEED_USER_KEYS.Marcus,
    name: "Marcus Vance",
    avatarUrl: "/avatars/marcus-vance.jpg",
  },
  {
    key: SEED_USER_KEYS.Elena,
    name: "Elena Kovacs",
    avatarUrl: "/avatars/elena-kovacs.jpg",
  },
];
