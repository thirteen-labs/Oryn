import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { ProfileRepository } from '@/data';

const profileRepository = new ProfileRepository();

type ProfilePresenceValue = {
  /** null while the first read is in flight. */
  hasProfile: boolean | null;
  setProfilePresence: (present: boolean) => void;
};

const ProfilePresenceContext = createContext<ProfilePresenceValue | null>(null);

type ProfilePresenceProviderProps = {
  children: ReactNode;
};

/** Reads the local profile once at launch and shares its presence with the root gate. */
export function ProfilePresenceProvider({ children }: ProfilePresenceProviderProps) {
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);

  const setProfilePresence = useCallback((present: boolean) => {
    setHasProfile(present);
  }, []);

  useEffect(() => {
    let active = true;
    profileRepository.getProfile().then(
      (profile) => {
        if (active) setHasProfile(profile !== null);
      },
      () => {
        // Fall back to onboarding so the user sees a real screen and its error.
        if (active) setHasProfile(false);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(
    () => ({ hasProfile, setProfilePresence }),
    [hasProfile, setProfilePresence]
  );

  return (
    <ProfilePresenceContext.Provider value={value}>
      {children}
    </ProfilePresenceContext.Provider>
  );
}

export function useProfilePresence(): ProfilePresenceValue {
  const value = useContext(ProfilePresenceContext);
  if (!value) {
    throw new Error('ProfilePresenceProvider is missing');
  }
  return value;
}
