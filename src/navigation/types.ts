import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthUser } from '../types/auth.types';

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  SignUp: undefined;
};

export type AppStackParamList = {
  Chats: undefined;
  Profile: undefined;
  UserSearch: undefined;
  EditProfile: undefined;
  UserProfile: { user: AuthUser };
  CreateGroup: undefined;
  ConversationDetail: { conversationId: string };
  GroupInfo: { conversationId: string };
};

export type AuthScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type AppScreenProps<T extends keyof AppStackParamList> =
  NativeStackScreenProps<AppStackParamList, T>;
