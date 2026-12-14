import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { AppStackParamList } from './types';
import { ChatsScreen } from '../screens/app/ChatsScreen';
import { HomeScreen } from '../screens/app/HomeScreen';
import { UserSearchScreen } from '../screens/app/UserSearchScreen';
import { EditProfileScreen } from '../screens/app/EditProfileScreen';
import { UserProfileScreen } from '../screens/app/UserProfileScreen';
import { CreateGroupScreen } from '../screens/app/CreateGroupScreen';
import { ConversationDetailScreen } from '../screens/app/ConversationDetailScreen';
import { GroupInfoScreen } from '../screens/app/GroupInfoScreen';
import { colors } from '../theme/tokens';

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Chats"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.background },
      }}>
      <Stack.Screen name="Chats" component={ChatsScreen} />
      <Stack.Screen name="Profile" component={HomeScreen} />
      <Stack.Screen name="UserSearch" component={UserSearchScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="UserProfile" component={UserProfileScreen} />
      <Stack.Screen name="CreateGroup" component={CreateGroupScreen} />
      <Stack.Screen
        name="ConversationDetail"
        component={ConversationDetailScreen}
      />
      <Stack.Screen name="GroupInfo" component={GroupInfoScreen} />
    </Stack.Navigator>
  );
}
