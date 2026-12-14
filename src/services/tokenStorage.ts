import * as Keychain from 'react-native-keychain';

const KEYCHAIN_SERVICE = 'com.chatappclient.auth';
const KEYCHAIN_USERNAME = 'auth_access_token';

let memoryAccessToken: string | null = null;

export function getMemoryAccessToken(): string | null {
  return memoryAccessToken;
}

export function setMemoryAccessToken(token: string | null): void {
  memoryAccessToken = token;
}

export async function saveAccessToken(token: string): Promise<void> {
  memoryAccessToken = token;
  await Keychain.setGenericPassword(KEYCHAIN_USERNAME, token, {
    service: KEYCHAIN_SERVICE,
    accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
  });
}

export async function getStoredAccessToken(): Promise<string | null> {
  if (memoryAccessToken) {
    return memoryAccessToken;
  }

  try {
    const credentials = await Keychain.getGenericPassword({
      service: KEYCHAIN_SERVICE,
    });

    if (!credentials) {
      return null;
    }

    memoryAccessToken = credentials.password;
    return credentials.password;
  } catch {
    return null;
  }
}

export async function clearStoredTokens(): Promise<void> {
  memoryAccessToken = null;
  try {
    await Keychain.resetGenericPassword({ service: KEYCHAIN_SERVICE });
  } catch {
    // Ignore storage reset failures during cleanup
  }
}

