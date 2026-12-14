import React, { useEffect } from 'react';
import { AppState } from 'react-native';
import { AuthNavigator } from './AuthNavigator';
import { AppNavigator } from './AppNavigator';
import { SplashScreen } from '../screens/auth/SplashScreen';
import { connectSocket, disconnectSocket } from '../services/socketService';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { restoreSession } from '../store/slices/authSlice';

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const { isBootstrapping, isAuthenticated, user, accessToken } =
    useAppSelector(state => state.auth);

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user && accessToken) {
      connectSocket(accessToken);
    } else {
      disconnectSocket();
    }
  }, [accessToken, isAuthenticated, user]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextState => {
      if (
        nextState === 'active' &&
        isAuthenticated &&
        user &&
        accessToken
      ) {
        connectSocket(accessToken);
      }
    });

    return () => subscription.remove();
  }, [accessToken, isAuthenticated, user]);

  if (isBootstrapping) {
    return <SplashScreen />;
  }

  return isAuthenticated && user ? <AppNavigator /> : <AuthNavigator />;
}
