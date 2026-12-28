export type PassportMember = {
  name: string;
  email: string;
  imageUrl: string | null;
};

export type PassportStamp = {
  id: string;
  title: string;
  startsAt: string;
  imageUrl: string | null;
};

export type Passport = {
  member: PassportMember;
  termLabel: string;
  stamps: PassportStamp[];
};
