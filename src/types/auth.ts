export type AccountType = "CUSTOMER" | "SHOP_OWNER";
export type SocialProvider = "KAKAO" | "GOOGLE";

export type PhoneVerificationResponse = { existingProvider: SocialProvider | null };

export type AuthUser = {
  userId: number;
  name: string;
  email: string | null;
  accountType: AccountType | null;
  onboardingComplete: boolean;
};

export type AuthSession = {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
  user: AuthUser;
};

export type SignupTerm = {
  termId: number;
  version: string;
  content: string;
  required: boolean;
};

export type PreferredTagsRequest = { tagNames: string[] };

export type CompleteSignupRequest = {
  accountType: AccountType;
  name: string;
  phone: string;
  agreements: { termId: number; agreed: boolean }[];
};
