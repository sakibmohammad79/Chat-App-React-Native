import React, { useEffect } from 'react';
import { AuthNavigator } from './AuthNavigator';
import { AppNavigator } from './AppNavigator';
import { SplashScreen } from '../screens/auth/SplashScreen';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { restoreSession } from '../store/slices/authSlice';

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const { isBootstrapping, isAuthenticated, user } = useAppSelector(
    state => state.auth,
  );

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  if (isBootstrapping) {
    return <SplashScreen />;
  }

  return isAuthenticated && user ? <AppNavigator /> : <AuthNavigator />;
}
