import React from 'react';
import { CallOverlay } from './components/calls/CallOverlay';
import { ConfirmDialog } from './components/common/ConfirmDialog';
import { ToastStack } from './components/common/ToastStack';
import { MainLayout } from './components/home/MainLayout';
import {
  ForgotPasswordScreen,
  LoginScreen,
  RegisterScreen,
  VerifyEmailScreen,
} from './components/onboarding/AuthScreens';
import { ProfileSetupScreen } from './components/onboarding/ProfileSetupScreen';
import { SplashScreen } from './components/onboarding/SplashScreen';
import { WelcomeScreen } from './components/onboarding/WelcomeScreen';
import { StatusViewer } from './components/updates/StatusViewer';
import { ConnectaProvider, useConnecta } from './context/ConnectaContext';

function ConnectaRouter() {
  const { screen } = useConnecta();

  return (
    <>
      {screen === 'splash' && <SplashScreen />}
      {screen === 'welcome' && <WelcomeScreen />}
      {screen === 'login' && <LoginScreen />}
      {screen === 'register' && <RegisterScreen />}
      {screen === 'forgot-password' && <ForgotPasswordScreen />}
      {screen === 'verify-email' && <VerifyEmailScreen />}
      {screen === 'profile-setup' && <ProfileSetupScreen />}
      {screen === 'home' && <MainLayout />}

      {/* Global Overlays */}
      <StatusViewer />
      <CallOverlay />
      <ConfirmDialog />
      <ToastStack />
    </>
  );
}

export default function App() {
  return (
    <ConnectaProvider>
      <ConnectaRouter />
    </ConnectaProvider>
  );
}
