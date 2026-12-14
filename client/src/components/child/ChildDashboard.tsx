import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Calendar,
  Film,
  Gamepad2,
  Heart,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  Wind,
} from 'lucide-react';
import { SubjectId, TopicDefinition, TopicProgress } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import { localizeText } from '../../i18n/contentHi';
import { t } from '../../i18n/translations';
import { apiRequest, getCachedResponse } from '../../utils/api';
import { MASCOT_INFO, Mascot } from '../common/Mascot';
import { VisualIllustration } from '../common/VisualIllustration';
import { AchievementGallery } from './AchievementGallery';
import { CalmingTherapyHub } from './CalmingTherapyHub';
import { DailyPlanView } from './DailyPlanView';
import { LearningGamesHub } from './LearningGamesHub';
import { LearningLibrary } from './LearningLibrary';
import { ModuleWorkspace } from './ModuleWorkspace';
import { OnboardingTutorial } from './OnboardingTutorial';

interface SubjectCardMeta {
  id: SubjectId;
  name: string;
  subtitle: string;
  color: string;
  accent: string;
  illustration: string;
}

type ChildView =
  | { kind: 'home' }
  | { kind: 'subject'; subjectId: SubjectId }
  | { kind: 'module'; topic: TopicDefinition; mode: 'story' | 'activity' }
  | { kind: 'daily' }
  | { kind: 'games' }
  | { kind: 'therapy' }
  | { kind: 'library'; tab: 'all' | 'favorites' | 'revise' }
  | { kind: 'rewards' };

export const ChildDashboard: React.FC<{ pauseRequested?: boolean; onClearPause?: () => void }> = ({
  pauseRequested,
  onClearPause,
}) => {
  const { activeChild, updateActiveChildLocal } = useAuth();
  const { settings, speak } = useAccessibility();
  const [view, setView] = useState<ChildView>({ kind: 'home' });
  const [subjects, setSubjects] = useState<SubjectCardMeta[]>([]);
  const [topics, setTopics] = useState<TopicDefinition[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, TopicProgress>>({});
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    if (!activeChild) return;
    if (!activeChild.onboardingCompleted) {
      setShowOnboarding(true);
    }
    const url = `/api/learning/curriculum?childId=${activeChild.id}`;
    apiRequest<{
      subjects: SubjectCardMeta[];
      topics: TopicDefinition[];
      progressMap: Record<string, TopicProgress>;
    }>(url)
      .then((res) => {
        setSubjects(res.subjects);
        setTopics(res.topics);
        setProgressMap(res.progressMap);
      })
      .catch(() => {
        const cached = getCachedResponse<{
          subjects: SubjectCardMeta[];
          topics: TopicDefinition[];
          progressMap: Record<string, TopicProgress>;
        }>(url);
        if (cached) {
          setSubjects(cached.subjects);
          setTopics(cached.topics);
          setProgressMap(cached.progressMap);
        }
      });
  }, [activeChild?.id, view.kind]);

  if (!activeChild) return null;

  const completeOnboarding = async () => {
    setShowOnboarding(false);
    updateActiveChildLocal({ onboardingCompleted: true });
    try {
      await apiRequest(`/api/learning/onboarding-complete/${activeChild.id}`, { method: 'POST' });
    } catch {
      // Ignore
    }
  };

  if (pauseRequested) {
    return (
      <CalmingTherapyHub
        onBack={() => {
          onClearPause?.();
          setView({ kind: 'home' });
        }}
      />
    );
  }

  if (view.kind === 'module') {
    return (
      <ModuleWorkspace
        topic={view.topic}
        initialMode={view.mode}
        onBack={() => setView({ kind: 'subject', subjectId: view.topic.subjectId })}
      />
    );
  }

  if (view.kind === 'daily') {
    return (
      <DailyPlanView
        onSelectTopic={(topic) => setView({ kind: 'module', topic, mode: 'story' })}
        onBack={() => setView({ kind: 'home' })}
      />
    );
  }

  if (view.kind === 'games') {
    return <LearningGamesHub onBack={() => setView({ kind: 'home' })} />;
  }

  if (view.kind === 'therapy') {
    return <CalmingTherapyHub onBack={() => setView({ kind: 'home' })} />;
  }

  if (view.kind === 'library') {
    return (
      <LearningLibrary
        initialTab={view.tab}
        onSelectTopic={(topic) => setView({ kind: 'module', topic, mode: 'story' })}
        onBack={() => setView({ kind: 'home' })}
      />
    );
  }

  if (view.kind === 'rewards') {
    return <AchievementGallery onBack={() => setView({ kind: 'home' })} />;
  }

  if (view.kind === 'subject') {
    const meta = subjects.find((s) => s.id === view.subjectId);
    const subjectTopics = topics.filter((tp) => tp.subjectId === view.subjectId);
    const subjectName = meta ? localizeText(meta.name, settings.language) : '';
    const subjectSub = meta ? localizeText(meta.subtitle, settings.language) : '';

    return (
      <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        <button
          type="button"
          onClick={() => setView({ kind: 'home' })}
          className="calm-button bg-white border border-amber-100 text-slate-700"
        >
          ← {t(settings.language, 'backToSubjects')}
        </button>

        <div
          style={{ backgroundColor: meta?.color || '#DFF1FF' }}
          className="rounded-4xl p-6 md:p-8 border-2 border-white shadow-calm flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            <VisualIllustration name={meta?.illustration || 'star'} size={76} />
            <div>
              <h1 className="text-3xl font-extrabold text-slate-800">{subjectName}</h1>
              <p className="text-slate-700 font-semibold text-lg">{subjectSub}</p>
            </div>
          </div>
          <Mascot
            mascotId={activeChild.mascot}
            size="sm"
            message={t(settings.language, 'mascotGreeting')}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          {subjectTopics.map((topic) => {
            const p = progressMap[topic.id];
            const isDue = p?.nextReviewAt && new Date(p.nextReviewAt).getTime() <= Date.now();
            const title = localizeText(topic.title, settings.language);
            const desc = localizeText(topic.shortDescription, settings.language);

            return (
              <div
                key={topic.id}
                className="calm-card p-6 bg-white flex flex-col justify-between gap-4 border-2 border-amber-100/80"
              >
                <div className="flex items-start gap-4">
                  <VisualIllustration name={topic.iconIllustration} size={66} />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full bg-pastel-lavender text-purple-900 text-xs font-extrabold">
                        {localizeText(`Level ${p?.currentLevel || 1}`, settings.language)}
                      </span>
                      {isDue && (
                        <span className="px-2.5 py-0.5 rounded-full bg-pastel-peach text-orange-900 text-xs font-extrabold">
                          {settings.language === 'hi' ? 'दोहराव तैयार' : 'Gentle Review Ready'}
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl font-extrabold text-slate-800">{title}</h2>
                    <p className="text-sm font-semibold text-slate-600 mt-1">{desc}</p>
                  </div>
                </div>

                {/* Mastery Bar */}
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                    <span>{settings.language === 'hi' ? 'आराम और प्रगति' : 'Comfort & Mastery'}</span>
                    <span>{Math.round((p?.masteryScore ?? 0.25) * 100)}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-amber-50 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full"
                      style={{ width: `${Math.round((p?.masteryScore ?? 0.25) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setView({ kind: 'module', topic, mode: 'story' })}
                    className="calm-button bg-pastel-blue hover:bg-sky-200 text-sky-950 text-sm"
                  >
                    <Film className="w-4 h-4" />
                    <span>{t(settings.language, 'watchStory')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setView({ kind: 'module', topic, mode: 'activity' })}
                    className="calm-button bg-pastel-mint hover:bg-emerald-200 text-emerald-950 text-sm"
                  >
                    <Play className="w-4 h-4" />
                    <span>{t(settings.language, 'playActivity')}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Child Home Dashboard
  const dueReviewCount = Object.values(progressMap).filter(
    (p) => p.nextReviewAt && new Date(p.nextReviewAt).getTime() <= Date.now()
  ).length;

  const greetingMsg =
    settings.language === 'hi'
      ? t(settings.language, 'mascotGreeting')
      : MASCOT_INFO[activeChild.mascot].greeting;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-7">
      {showOnboarding && (
        <OnboardingTutorial
          childName={activeChild.name}
          mascotId={activeChild.mascot}
          onDone={completeOnboarding}
        />
      )}

      {/* Warm Welcome Banner & Mascot */}
      <div className="calm-card p-6 md:p-8 bg-gradient-to-r from-white via-pastel-cream to-pastel-peach/45 border-2 border-white flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2.5">
          <h1 className="text-3xl md:text-4xl font-extrabold text-pastel-ink">
            {t(settings.language, 'welcome')}, {activeChild.name}!
          </h1>
          <p className="text-lg text-pastel-muted font-semibold">
            {t(settings.language, 'readyToLearn')}
          </p>
          <div className="pt-1">
            <Mascot mascotId={activeChild.mascot} message={greetingMsg} size="sm" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setView({ kind: 'rewards' })}
            className="bg-pastel-butter hover:bg-amber-100 border-2 border-amber-200 rounded-3xl px-5 py-3.5 flex items-center gap-3 transition shadow-soft"
          >
            <Star className="w-8 h-8 fill-amber-400 text-amber-500" />
            <div className="text-left">
              <div className="text-2xl font-extrabold text-amber-900 leading-none">
                {activeChild.totalStars}
              </div>
              <div className="text-xs font-bold text-amber-800">{t(settings.language, 'myStars')}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setView({ kind: 'rewards' })}
            className="bg-pastel-mint hover:bg-emerald-200 border-2 border-emerald-200 rounded-3xl px-5 py-3.5 flex items-center gap-3 transition shadow-soft"
          >
            <Sparkles className="w-7 h-7 text-emerald-700" />
            <div className="text-left">
              <div className="text-2xl font-extrabold text-emerald-950 leading-none">
                {activeChild.totalPoints}
              </div>
              <div className="text-xs font-bold text-emerald-800">
                {t(settings.language, 'pointsStickers')}
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Main 4 Subject Cards */}
      <div>
        <h2 className="text-xl font-extrabold text-pastel-ink mb-3 px-1">
          {t(settings.language, 'chooseSubject')}
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {subjects.map((sub, i) => {
            const subProgress = Object.values(progressMap).filter((p) => p.subjectId === sub.id);
            const avgLvl =
              subProgress.length > 0
                ? Math.round(subProgress.reduce((s, p) => s + p.currentLevel, 0) / subProgress.length)
                : activeChild.initialLevel;
            const subName = localizeText(sub.name, settings.language);
            const subDesc = localizeText(sub.subtitle, settings.language);

            return (
              <motion.button
                key={sub.id}
                type="button"
                initial={settings.reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={settings.reducedMotion ? undefined : { y: -4 }}
                onClick={() => {
                  speak(subName);
                  setView({ kind: 'subject', subjectId: sub.id });
                }}
                style={{ backgroundColor: sub.color }}
                className="rounded-4xl p-6 border-2 border-white shadow-calm text-left flex flex-col justify-between min-h-[220px] transition"
              >
                <div className="flex items-start justify-between">
                  <VisualIllustration name={sub.illustration} size={76} />
                  <span className="px-3 py-1 rounded-full bg-white/90 text-xs font-extrabold text-slate-700">
                    {localizeText(`Level ${avgLvl}`, settings.language)}
                  </span>
                </div>
                <div className="mt-4">
                  <h3 className="text-2xl font-extrabold text-slate-800">{subName}</h3>
                  <p className="text-sm font-semibold text-slate-700 mt-1">{subDesc}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Highlighted Fun Games + Calming & Therapy Section */}
      <div>
        <h2 className="text-xl font-extrabold text-pastel-ink mb-3 px-1">
          {t(settings.language, 'moreSpaces')}
        </h2>
        <div className="grid md:grid-cols-2 gap-5 mb-4">
          <button
            type="button"
            onClick={() => {
              speak(t(settings.language, 'games'));
              setView({ kind: 'games' });
            }}
            className="calm-card p-6 bg-gradient-to-r from-pastel-pink/80 to-pastel-peach/75 hover:brightness-[0.98] border-2 border-white text-left flex items-center gap-5 transition"
          >
            <div className="w-16 h-16 rounded-3xl bg-white/90 flex items-center justify-center shadow-sm shrink-0">
              <Gamepad2 className="w-9 h-9 text-rose-600" />
            </div>
            <div>
              <h3 className="text-2xl font-extrabold text-slate-800">{t(settings.language, 'games')}</h3>
              <p className="text-sm font-semibold text-slate-700 mt-1">{t(settings.language, 'gamesSub')}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              speak(t(settings.language, 'therapy'));
              setView({ kind: 'therapy' });
            }}
            className="calm-card p-6 bg-gradient-to-r from-pastel-mint/85 to-pastel-blue/75 hover:brightness-[0.98] border-2 border-white text-left flex items-center gap-5 transition"
          >
            <div className="w-16 h-16 rounded-3xl bg-white/90 flex items-center justify-center shadow-sm shrink-0">
              <Wind className="w-9 h-9 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-2xl font-extrabold text-slate-800">{t(settings.language, 'therapy')}</h3>
              <p className="text-sm font-semibold text-slate-700 mt-1">{t(settings.language, 'therapySub')}</p>
            </div>
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <button
            type="button"
            onClick={() => setView({ kind: 'daily' })}
            className="calm-card p-5 bg-pastel-peach/65 hover:bg-pastel-peach border border-white text-left space-y-2 transition"
          >
            <Calendar className="w-7 h-7 text-orange-700" />
            <div className="font-extrabold text-slate-800 text-lg">{t(settings.language, 'dailyPlan')}</div>
            <p className="text-xs font-bold text-slate-600">{t(settings.language, 'dailyPlanSub')}</p>
          </button>

          <button
            type="button"
            onClick={() => setView({ kind: 'library', tab: 'all' })}
            className="calm-card p-5 bg-pastel-blue/55 hover:bg-pastel-blue border border-white text-left space-y-2 transition"
          >
            <Search className="w-7 h-7 text-sky-700" />
            <div className="font-extrabold text-slate-800 text-lg">{t(settings.language, 'library')}</div>
            <p className="text-xs font-bold text-slate-600">{t(settings.language, 'librarySub')}</p>
          </button>

          <button
            type="button"
            onClick={() => setView({ kind: 'library', tab: 'favorites' })}
            className="calm-card p-5 bg-pastel-pink/55 hover:bg-pastel-pink border border-white text-left space-y-2 transition"
          >
            <Heart className="w-7 h-7 text-rose-600" />
            <div className="font-extrabold text-slate-800 text-lg">{t(settings.language, 'favorites')}</div>
            <p className="text-xs font-bold text-slate-600">
              {activeChild.favoriteTopics.length} {t(settings.language, 'favoritesSub')}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setView({ kind: 'library', tab: 'revise' })}
            className="calm-card p-5 bg-pastel-lavender/65 hover:bg-pastel-lavender border border-white text-left space-y-2 transition"
          >
            <RefreshCw className="w-7 h-7 text-purple-700" />
            <div className="font-extrabold text-slate-800 text-lg">{t(settings.language, 'revise')}</div>
            <p className="text-xs font-bold text-slate-600">
              {dueReviewCount > 0 ? `${dueReviewCount} · ` : ''}
              {t(settings.language, 'reviseSub')}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setView({ kind: 'rewards' })}
            className="calm-card p-5 bg-pastel-mint/65 hover:bg-pastel-mint border border-white text-left space-y-2 transition"
          >
            <Award className="w-7 h-7 text-emerald-700" />
            <div className="font-extrabold text-slate-800 text-lg">{t(settings.language, 'rewards')}</div>
            <p className="text-xs font-bold text-slate-600">{t(settings.language, 'rewardsSub')}</p>
          </button>
        </div>
      </div>

      <div className="text-center pt-1">
        <button
          type="button"
          onClick={() => setShowOnboarding(true)}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-pastel-muted hover:text-pastel-ink"
        >
          <BookOpen className="w-4 h-4" />
          <span>{t(settings.language, 'showGuide')}</span>
        </button>
      </div>
    </div>
  );
};
