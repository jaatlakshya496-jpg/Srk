import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { CANONICAL_70_HAIRCUTS } from '../data/haircutsCatalog';
import {
  DEFAULT_FAQS,
  DEFAULT_SERVICES,
  DEFAULT_STUDIO_CONFIG,
  DEFAULT_STUDIO_CONTENT,
} from '../data/defaults';
import { auth, db, googleAuthProvider } from '../lib/firebase';
import {
  fetchFaqs,
  fetchHaircuts,
  fetchReviews,
  fetchServices,
  fetchStudioConfig,
  fetchStudioContent,
} from '../lib/studioApi';
import {
  FaqEntry,
  HaircutDesign,
  ReviewEntry,
  ServiceItem,
  StudioConfig,
  StudioContent,
} from '../types/studio';

interface StudioContextValue {
  haircuts: HaircutDesign[];
  services: ServiceItem[];
  config: StudioConfig;
  content: StudioContent;
  faqs: FaqEntry[];
  reviews: ReviewEntry[];
  loading: boolean;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  refreshPublicData: () => Promise<void>;
  signInAdmin: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
}

const StudioContext = createContext<StudioContextValue | undefined>(undefined);

export const StudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [haircuts, setHaircuts] = useState<HaircutDesign[]>(CANONICAL_70_HAIRCUTS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [config, setConfig] = useState<StudioConfig>(DEFAULT_STUDIO_CONFIG);
  const [content, setContent] = useState<StudioContent>(DEFAULT_STUDIO_CONTENT);
  const [faqs, setFaqs] = useState<FaqEntry[]>(DEFAULT_FAQS);
  const [reviews, setReviews] = useState<ReviewEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const refreshPublicData = useCallback(async () => {
    try {
      const results = await Promise.allSettled([
        fetchHaircuts(),
        fetchServices(),
        fetchStudioConfig(),
        fetchStudioContent(),
        fetchFaqs(),
        fetchReviews(false),
      ]);
      if (results[0].status === 'fulfilled') setHaircuts(results[0].value);
      if (results[1].status === 'fulfilled') setServices(results[1].value);
      if (results[2].status === 'fulfilled') setConfig(results[2].value);
      if (results[3].status === 'fulfilled') setContent(results[3].value);
      if (results[4].status === 'fulfilled') setFaqs(results[4].value);
      if (results[5].status === 'fulfilled') setReviews(results[5].value);
      const rejected = results.filter((r): r is PromiseRejectedResult => r.status === 'rejected');
      if (rejected.length > 0) {
        console.error('Some studio collections failed to load:', rejected.map((r) => r.reason));
      }
    } catch (err) {
      console.error('Failed loading studio data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.emailVerified) {
        if (currentUser.email?.toLowerCase() === 'maliklakshya30@gmail.com') {
          setIsAdmin(true);
        } else {
          try {
            const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
            setIsAdmin(adminDoc.exists());
          } catch {
            setIsAdmin(false);
          }
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const signInAdmin = useCallback(async () => {
    googleAuthProvider.setCustomParameters({ prompt: 'select_account' });
    await signInWithPopup(auth, googleAuthProvider);
  }, []);

  const signOutAdmin = useCallback(async () => {
    await signOut(auth);
  }, []);

  return (
    <StudioContext.Provider
      value={{
        haircuts,
        services,
        config,
        content,
        faqs,
        reviews,
        loading,
        user,
        authReady,
        isAdmin,
        refreshPublicData,
        signInAdmin,
        signOutAdmin,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
};

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used inside StudioProvider');
  return ctx;
}
