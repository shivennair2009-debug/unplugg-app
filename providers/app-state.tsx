import type { ComponentProps, ReactNode } from 'react';
import { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

type UsageSession = {
  appId: string;
  startedAt: string;
  durationMinutes: number;
};

type CatalogApp = {
  id: string;
  name: string;
  icon: IconName;
  accent: string;
  category: string;
  dailyLimitMinutes: number;
};

export type TrackedApp = CatalogApp & {
  blocked: boolean;
  todayMinutes: number;
  lastOpenedAt: string | null;
  hoursAway: number;
  bonusMinutes: number;
  effectiveLimitMinutes: number;
  remainingMinutes: number;
  overByMinutes: number;
};

type WeeklyPoint = {
  day: string;
  minutes: number;
};

type ActiveShield = {
  startedAt: string;
  durationMinutes: number;
  isZenMode: boolean;
};

type AppStateValue = {
  appCatalog: CatalogApp[];
  trackedApps: TrackedApp[];
  blockedApps: TrackedApp[];
  onboardingComplete: boolean;
  blockedAppIds: string[];
  focusGoalMinutes: number;
  activeShield: ActiveShield | null;
  todayTotalMinutes: number;
  blockedMinutes: number;
  rewardMinutes: number;
  focusMinutesSaved: number;
  unlockedApps: Record<string, string>; // appId -> ISO timestamp of expiration
  focusSessionsCompleted: number;
  weeklyTrend: WeeklyPoint[];
  yesterdayTotalMinutes: number;
  gardenState: {
    trees: number;
    rivers: number;
    gardens: number;
    mountains: number;
    temples: number;
    pollution: number;
  };
  futureSelfLetter: string;
  relapsePattern: { hour: number; spike: number }[];
  potentialHoursLost: number;
  actualHoursSaved: number;
  aiInsights: {
    dopamineModeTime: string;
    triggerSource: string;
    attentionScore: number;
    brainState: 'Calm' | 'High-Dopamine' | 'Focus';
    analysisSummary: string;
  };
  youtubeFilterMode: 'AI-Strict' | 'Standard';
  toggleBlockedApp: (appId: string) => void;
  setFocusGoalMinutes: (minutes: number) => void;
  setFutureSelfLetter: (letter: string) => void;
  toggleYoutubeFilter: () => void;
  toggleShield: (zenMode?: boolean) => void;
  completeOnboarding: () => void;
  exchangeFocusForReward: (appId: string, choiceMinutes?: number) => void;
  unlockDelay: number | null;
  pendingUnlockId: string | null;
};

const AppStateContext = createContext<AppStateValue | null>(null);

const APP_CATALOG: CatalogApp[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    icon: 'instagram',
    accent: '#FF6B6B',
    category: 'Social',
    dailyLimitMinutes: 45,
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    icon: 'music-note-eighth',
    accent: '#FFB547',
    category: 'Entertainment',
    dailyLimitMinutes: 35,
  },
  {
    id: 'youtube',
    name: 'YouTube',
    icon: 'youtube',
    accent: '#FFB547',
    category: 'Entertainment',
    dailyLimitMinutes: 40,
  },
  {
    id: 'x',
    name: 'X',
    icon: 'alpha-x-circle',
    accent: '#FF6B6B',
    category: 'Social',
    dailyLimitMinutes: 30,
  },
  {
    id: 'discord',
    name: 'Discord',
    icon: 'message-text-fast-outline',
    accent: '#C7C7CC',
    category: 'Other',
    dailyLimitMinutes: 40,
  },
  {
    id: 'spotify',
    name: 'Spotify',
    icon: 'spotify',
    accent: '#FFB547',
    category: 'Entertainment',
    dailyLimitMinutes: 120,
  },
  {
    id: 'safari',
    name: 'Safari',
    icon: 'compass-outline',
    accent: '#34C759',
    category: 'Productivity',
    dailyLimitMinutes: 60,
  },
  {
    id: 'slack',
    name: 'Slack',
    icon: 'slack',
    accent: '#34C759',
    category: 'Productivity',
    dailyLimitMinutes: 70,
  },
];

function hoursAgo(hours: number, minutes = 0) {
  return new Date(Date.now() - (hours * 60 + minutes) * 60 * 1000).toISOString();
}

const SEEDED_SESSIONS: UsageSession[] = [
  { appId: 'instagram', startedAt: hoursAgo(2, 10), durationMinutes: 44 },
  { appId: 'instagram', startedAt: hoursAgo(5, 30), durationMinutes: 36 },
  { appId: 'tiktok', startedAt: hoursAgo(1, 15), durationMinutes: 31 },
  { appId: 'tiktok', startedAt: hoursAgo(6, 30), durationMinutes: 17 },
  { appId: 'youtube', startedAt: hoursAgo(3, 50), durationMinutes: 36 },
  { appId: 'youtube', startedAt: hoursAgo(8, 5), durationMinutes: 25 },
  { appId: 'x', startedAt: hoursAgo(5, 20), durationMinutes: 14 },
  { appId: 'x', startedAt: hoursAgo(9, 40), durationMinutes: 7 },
  { appId: 'spotify', startedAt: hoursAgo(0, 55), durationMinutes: 42 },
  { appId: 'safari', startedAt: hoursAgo(2, 45), durationMinutes: 20 },
];

function buildTrackedApps(blockedAppIds: string[]) {
  return APP_CATALOG.map((app) => {
    const sessions = SEEDED_SESSIONS.filter((session) => session.appId === app.id);
    const todayMinutes = sessions.reduce((total, session) => total + session.durationMinutes, 0);
    const lastOpenedAt = sessions
      .map((session) => new Date(session.startedAt))
      .sort((left, right) => right.getTime() - left.getTime())[0];
    const hoursAway = lastOpenedAt
      ? Math.max(0, (Date.now() - lastOpenedAt.getTime()) / (60 * 60 * 1000))
      : 0;
    const blocked = blockedAppIds.includes(app.id);
    const bonusMinutes = blocked ? Math.min(60, Math.floor(hoursAway) * 10) : 0;
    const effectiveLimitMinutes = app.dailyLimitMinutes + bonusMinutes;
    const remainingMinutes = Math.max(0, effectiveLimitMinutes - todayMinutes);
    const overByMinutes = Math.max(0, todayMinutes - effectiveLimitMinutes);

    return {
      ...app,
      blocked,
      todayMinutes,
      lastOpenedAt: lastOpenedAt ? lastOpenedAt.toISOString() : null,
      hoursAway,
      bonusMinutes,
      effectiveLimitMinutes,
      remainingMinutes,
      overByMinutes,
    };
  });
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [blockedAppIds, setBlockedAppIds] = useState(['instagram', 'tiktok', 'youtube', 'x']);
  const [focusGoalMinutes, setFocusGoalMinutes] = useState(45);
  const [activeShield, setActiveShield] = useState<ActiveShield | null>(null);
  const [focusMinutesSaved, setFocusMinutesSaved] = useState(0);
  const [unlockedApps, setUnlockedApps] = useState<Record<string, string>>({});
  const [focusSessionsCompleted, setFocusSessionsCompleted] = useState(0);
  const [futureSelfLetter, setFutureSelfLetter] = useState(
    'Dear Future Me, I want to reclaim my focus because I tired of feeling like a slave to infinite scrolls. I want to build things, read more, and be present with the people I love.'
  );

  const [youtubeFilterMode, setYoutubeFilterMode] = useState<'AI-Strict' | 'Standard'>('AI-Strict');

  const [gardenState, setGardenState] = useState({
    trees: 14,
    rivers: 2,
    gardens: 1,
    mountains: 0,
    temples: 0,
    pollution: 12, // 12% pollution from distractions
  });

  const [isLoaded, setIsLoaded] = useState(false);
  const [unlockDelay, setUnlockDelay] = useState<number | null>(null);
  const [pendingUnlockId, setPendingUnlockId] = useState<string | null>(null);

  useEffect(() => {
    const loadState = async () => {
      try {
        const storedGarden = await AsyncStorage.getItem('gardenState');
        const storedSessions = await AsyncStorage.getItem('focusSessionsCompleted');
        const storedMinutes = await AsyncStorage.getItem('focusMinutesSaved');
        const storedUnlocked = await AsyncStorage.getItem('unlockedApps');
        const storedLetter = await AsyncStorage.getItem('futureSelfLetter');
        const storedFilter = await AsyncStorage.getItem('youtubeFilterMode');
        const storedOnboarding = await AsyncStorage.getItem('onboardingComplete');
        
        if (storedGarden) setGardenState(JSON.parse(storedGarden));
        if (storedSessions) setFocusSessionsCompleted(parseInt(storedSessions));
        if (storedMinutes) setFocusMinutesSaved(parseInt(storedMinutes));
        if (storedUnlocked) setUnlockedApps(JSON.parse(storedUnlocked));
        if (storedLetter) setFutureSelfLetter(storedLetter);
        if (storedFilter) setYoutubeFilterMode(storedFilter as any);
        if (storedOnboarding) setOnboardingComplete(storedOnboarding === 'true');
      } catch (e) {
        console.error('Failed to load state', e);
      } finally {
        setIsLoaded(true);
      }
    };
    loadState();
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    AsyncStorage.setItem('gardenState', JSON.stringify(gardenState));
    AsyncStorage.setItem('focusSessionsCompleted', focusSessionsCompleted.toString());
    AsyncStorage.setItem('focusMinutesSaved', focusMinutesSaved.toString());
    AsyncStorage.setItem('unlockedApps', JSON.stringify(unlockedApps));
    AsyncStorage.setItem('futureSelfLetter', futureSelfLetter);
    AsyncStorage.setItem('youtubeFilterMode', youtubeFilterMode);
    AsyncStorage.setItem('onboardingComplete', onboardingComplete.toString());
  }, [gardenState, focusSessionsCompleted, focusMinutesSaved, futureSelfLetter, youtubeFilterMode, onboardingComplete, isLoaded]);

  const relapsePattern = [
    { hour: 0, spike: 0.8 },
    { hour: 1, spike: 0.9 },
    { hour: 2, spike: 0.4 },
    { hour: 3, spike: 0.1 },
    { hour: 4, spike: 0 },
    { hour: 21, spike: 0.3 },
    { hour: 22, spike: 0.6 },
    { hour: 23, spike: 0.75 },
  ];

  const potentialHoursLost = 4.5;
  const actualHoursSaved = 320 / 60;

  const aiInsights = {
    dopamineModeTime: '10:45 PM',
    triggerSource: 'boredom after tuition',
    attentionScore: 74,
    brainState: 'Focus' as const,
    analysisSummary: 'Your brain enters high-dopamine mode late night. Switching frequency peaks after 9 PM.'
  };

  const trackedApps = buildTrackedApps(blockedAppIds);
  const blockedApps = trackedApps.filter((app) => app.blocked);
  const todayTotalMinutes = trackedApps.reduce((total, app) => total + app.todayMinutes, 0);
  const yesterdayTotalMinutes = 231;
  const blockedMinutes = blockedApps.reduce((total, app) => total + app.todayMinutes, 0);
  const rewardMinutes = blockedApps.reduce((total, app) => total + app.bonusMinutes, 0);
  const weeklyTrend = [
    { day: 'Mon', minutes: 246 },
    { day: 'Tue', minutes: 238 },
    { day: 'Wed', minutes: yesterdayTotalMinutes },
    { day: 'Thu', minutes: todayTotalMinutes },
    { day: 'Fri', minutes: 224 },
    { day: 'Sat', minutes: 208 },
    { day: 'Sun', minutes: 194 },
  ];

  function toggleBlockedApp(appId: string) {
    setBlockedAppIds((current) =>
      current.includes(appId) ? current.filter((id) => id !== appId) : [...current, appId]
    );
  }

  function toggleYoutubeFilter() {
    setYoutubeFilterMode(current => current === 'AI-Strict' ? 'Standard' : 'AI-Strict');
  }

  function toggleShield(zenMode = false) {
    if (activeShield) {
      setActiveShield(null);
    } else {
      setActiveShield({
        startedAt: new Date().toISOString(),
        durationMinutes: focusGoalMinutes,
        isZenMode: zenMode,
      });
      setFocusMinutesSaved((current) => current + focusGoalMinutes);
      setFocusSessionsCompleted((current) => current + 1);
      setGardenState(current => ({
        ...current,
        trees: current.trees + 1,
        pollution: Math.max(0, current.pollution - 2)
      }));
    }
  }

  function exchangeFocusForReward(appId: string, choiceMinutes?: number) {
    if (focusMinutesSaved >= 60) {
      if (!choiceMinutes) {
        // Start 10s breathe
        setPendingUnlockId(appId);
        setUnlockDelay(10);
        
        const interval = setInterval(() => {
          setUnlockDelay(prev => {
            if (prev === null || prev <= 1) {
              clearInterval(interval);
              return 0; // Show choice UI
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        // User picked 2, 5, or 10 mins
        setFocusMinutesSaved(current => Math.max(0, current - 60));
        setPendingUnlockId(null);
        setUnlockDelay(null);
        
        const expiry = new Date();
        expiry.setMinutes(expiry.getMinutes() + choiceMinutes);
        setUnlockedApps(prev => ({
          ...prev,
          [appId]: expiry.toISOString()
        }));
      }
    }
  }

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setUnlockedApps(prev => {
        let changed = false;
        const next = { ...prev };
        for (const [appId, expiry] of Object.entries(prev)) {
          if (new Date(expiry) <= now) {
            delete next[appId];
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 10000); // Check every 10s
    return () => clearInterval(interval);
  }, []);

  function completeOnboarding() {
    setOnboardingComplete(true);
  }

  return (
    <AppStateContext.Provider
      value={{
        appCatalog: APP_CATALOG,
        trackedApps,
        blockedApps,
        onboardingComplete,
        blockedAppIds,
        focusGoalMinutes,
        activeShield,
        todayTotalMinutes,
        blockedMinutes,
        rewardMinutes,
        focusMinutesSaved,
        focusSessionsCompleted,
        weeklyTrend,
        yesterdayTotalMinutes,
        gardenState,
        futureSelfLetter,
        relapsePattern,
        potentialHoursLost,
        actualHoursSaved,
        aiInsights,
        youtubeFilterMode,
        toggleBlockedApp,
        setFocusGoalMinutes,
        setFutureSelfLetter,
        toggleYoutubeFilter,
        toggleShield,
        completeOnboarding,
        exchangeFocusForReward,
        unlockedApps,
        unlockDelay,
        pendingUnlockId,
      }}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);

  if (!context) {
    throw new Error('useAppState must be used within AppStateProvider');
  }

  return context;
}
