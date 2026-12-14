/**
 * Identity lives in neon_auth."user"; app tables reference that uuid.
 */

export type CheckInMethod = "self" | "officer";

export type StampState = "upcoming" | "attended" | "missed";

/** public.terms */
export type Term = {
  id: string;
  label: string;
  startsOn: Date;
  endsOn: Date;
};

/** public.profiles — 1:1 with neon_auth."user" */
export type Profile = {
  userId: string;
  ucinetid: string | null;
  createdAt: Date;
};

/**
 * Signed-in person for request handlers.
 * Email/name come from neon_auth."user"; officer status from public.officers.
 */
export type SessionUser = {
  id: string;
  email: string;
  name: string | null;
  imageUrl: string | null;
  ucinetid: string | null;
  isOfficer: boolean;
};

/** public.meetings */
export type Meeting = {
  id: string;
  termId: string;
  title: string;
  tag: string | null;
  startsAt: Date;
  endsAt: Date;
  location: string | null;
  description: string | null;
  flyerUrl: string | null;
  stampImageUrl: string | null;
  onPassport: boolean;
  createdBy: string | null;
  createdAt: Date;
  updatedAt: Date;
};

/** public.check_ins */
export type CheckIn = {
  id: string;
  userId: string;
  meetingId: string;
  checkedInAt: Date;
  method: CheckInMethod;
  recordedBy: string | null;
};

export type PassportSlot = {
  meeting: Meeting;
  state: StampState;
  checkIn: CheckIn | null;
};
