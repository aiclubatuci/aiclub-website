import type { Term } from "@/server/types";

export async function findTermById(_id: string): Promise<Term | null> {
  throw new Error("terms.findTermById is not implemented.");
}

export async function listTerms(): Promise<Term[]> {
  throw new Error("terms.listTerms is not implemented.");
}

/** Term whose [starts_on, ends_on] contains `on`. */
export async function findTermContaining(_on: Date): Promise<Term | null> {
  throw new Error("terms.findTermContaining is not implemented.");
}
