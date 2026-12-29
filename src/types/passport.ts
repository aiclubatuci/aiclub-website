export type PassportMember = {
  name: string;
  email: string;
  imageUrl: string | null;
};

export type PassportStampState = "upcoming" | "attended" | "missed";

export type PassportStamp = {
  id: string;
  title: string;
  startsAt: string;
  endsAt: string;
  location: string | null;
  description: string | null;
  imageUrl: string | null;
  state: PassportStampState;
  checkedInAt: string | null;
};

export type Passport = {
  member: PassportMember;
  termLabel: string;
  stamps: PassportStamp[];
};
