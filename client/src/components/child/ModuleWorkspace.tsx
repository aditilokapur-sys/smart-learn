import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Film, Gamepad2, Heart, HelpCircle, Sparkles, Volume2 } from 'lucide-react';
import {
  AdaptiveDecision,
  AttemptResult,
  TopicDefinition,
  TopicProgress,
} from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import { localizeActivity, localizeText, localizeTopic } from '../../i18n/contentHi';
import { t } from '../../i18n/translations';
import { apiRequest, queueOfflineAttempt } from '../../utils/api';
import { AlphabetPhonicsActivity } from '../activities/AlphabetPhonicsActivity';
import { AnimatedStoryPlayer } from '../activities/AnimatedStoryPlayer';
import { CountingActivity } from '../activities/CountingActivity';
import { DragDropMatchActivity } from '../activities/DragDropMatchActivity';
import { MemoryPairsActivity } from '../activities/MemoryPairsActivity';
import { PlantPartsActivity } from '../activities/PlantPartsActivity';
import { VisualQuizActivity } from '../activities/VisualQuizActivity';
import { GentleCelebration } from '../common/GentleCelebration';
import { Mascot } from '../common/Mascot';

const LEVEL_NAMES: Record<number, string> = {
  1: 'Level 1: Beginner',
  2: 'Level 2: Foundation',
  3: 'Level 3: Developing',
  4: 'Level 4: Intermediate',
  5: 'Level 5: Advanced',
};

interface ModuleWorkspaceProps {
  topic: TopicDefinition;
  initialMode?: 'story' | 'activity';
  onBack: () => void;
}

export const ModuleWorkspace: React.FC<ModuleWorkspaceProps> = ({
  topic,
  initialMode = 'story',
  onBack,
}) => {
  const { activeChild, updateActiveChildLocal } = useAuth();
  const { settings, speak, preload, stopAudio } = useAccessibility();
  const localizedTopic = localizeTopic(topic, settings.language);

  const [tab, setTab] = useState<'story' | 'activity'>(initialMode);
  const [decision, setDecision] = useState<AdaptiveDecision | null>(null);
  const [progress, setProgress] = useState<TopicProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [hintVisible, setHintVisible] = useState(false);
  const [celebration, setCelebration] = useState<AttemptResult | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const submittingRef = useRef<boolean>(false);

  const isFavorite = activeChild?.favoriteTopics.includes(topic.id) || false;

  const loadAdaptiveActivity = async (excludeId?: string) => {
    if (!activeChild) return;
    setLoading(true);
    setHintVisible(false);
    try {
      const qs = excludeId ? `?exclude=${encodeURIComponent(excludeId)}` : '';
      const data = await apiRequest<{
        topic: TopicDefinition;
        progress: TopicProgress;
        decision: AdaptiveDecision;
      }>(`/api/learning/adaptive-next/${activeChild.id}/${topic.id}${qs}`);
      setProgress(data.progress);
      setDecision(data.decision);
      startTimeRef.current = Date.now();
      const locAct = localizeActivity(data.decision.activity, settings.language);
      preload([locAct.instructionAudio, locAct.hintText, locAct.encouragementText]);
      if (tab === 'activity') {
        speak(locAct.instructionAudio);
      }
    } catch {
      // Offline fallback to first topic activity
      const fallbackAct = topic.activities[0];
      setDecision({
        recommendedAction: 'practice_same_different_activity',
        targetLevel: fallbackAct.level,
        recommendedModality: fallbackAct.modality,
        activity: fallbackAct,
        reasonForParent: 'Offline practice mode',
        gentleMessageForChild: `Let's practice ${topic.title} together!`,
        needsReviewBadge: false,
        rewardSignal: 0.5,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdaptiveActivity();
    return () => stopAudio();
  }, [topic.id, activeChild?.id]);

  const handleToggleFavorite = async () => {
    if (!activeChild) return;
    try {
      const res = await apiRequest<{ favoriteTopics: string[] }>(
        `/api/learning/favorite/${activeChild.id}/${topic.id}`,
        { method: 'POST' }
      );
      updateActiveChildLocal({ favoriteTopics: res.favoriteTopics });
    } catch {
      // Ignore offline
    }
  };

  const handleActivityComplete = async (res: {
    isCorrect: boolean;
    attemptsUsed: number;
    hintUsed: boolean;
  }) => {
    if (!activeChild || !decision || submittingRef.current) return;
    submittingRef.current = true;
    const timeTakenMs = Math.max(1200, Date.now() - startTimeRef.current);
    const payload = {
      childId: activeChild.id,
      topicId: topic.id,
      subjectId: topic.subjectId,
      activityId: decision.activity.id,
      activityType: decision.activity.type,
      modality: decision.activity.modality,
      level: decision.activity.level,
      isCorrect: res.isCorrect,
      attemptsUsed: res.attemptsUsed,
      timeTakenMs,
      hintUsed: res.hintUsed,
      completed: true,
    };

    try {
      const result = await apiRequest<AttemptResult>('/api/learning/attempt', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setProgress(result.updatedProgress);
      updateActiveChildLocal({
        totalStars: activeChild.totalStars + result.starsEarned,
        totalPoints: activeChild.totalPoints + result.pointsEarned,
      });
      setCelebration(result);
    } catch {
      queueOfflineAttempt(payload);
      setCelebration({
        updatedProgress: progress!,
        starsEarned: 2,
        pointsEarned: 15,
        newBadges: [],
        newSticker: null,
        newCertificate: null,
        levelChanged: 'same',
        encouragingMessage: 'Great job! Saved offline to sync later!',
        nextAdaptiveDecision: decision,
      });
    } finally {
      submittingRef.current = false;
    }
  };

  const activity = decision?.activity ? localizeActivity(decision.activity, settings.language) : undefined;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
      {/* Top Module Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopAudio();
            onBack();
          }}
          className="calm-button bg-white hover:bg-pastel-cream border border-amber-100 text-slate-700"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>{t(settings.language, 'backToTopics')}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {progress && (
            <span className="px-4 py-2 rounded-full bg-pastel-lavender text-purple-900 font-extrabold text-sm">
              {localizeText(LEVEL_NAMES[progress.currentLevel] || `Level ${progress.currentLevel}`, settings.language)}
            </span>
          )}
          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-pressed={isFavorite}
            className={`px-4 py-2 rounded-full border font-bold text-sm flex items-center gap-1.5 ${
              isFavorite ? 'bg-pastel-pink border-rose-300 text-rose-900' : 'bg-white border-amber-100 text-slate-600'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span>
              {isFavorite ? t(settings.language, 'saved') : t(settings.language, 'favorite')}
            </span>
          </button>
        </div>
      </div>

      {/* Mode Switcher: Animated Video Story vs Interactive Activity */}
      <div className="calm-card p-6 bg-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800">{localizedTopic.title}</h1>
            <p className="text-slate-600 font-semibold">{localizedTopic.shortDescription}</p>
          </div>

          <div className="flex bg-pastel-cream p-1.5 rounded-2xl border border-amber-100 shrink-0">
            <button
              type="button"
              onClick={() => {
                stopAudio();
                setTab('story');
              }}
              className={`px-4 py-2.5 rounded-xl font-extrabold text-sm flex items-center gap-2 transition ${
                tab === 'story' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-600'
              }`}
            >
              <Film className="w-4 h-4" />
              <span>{t(settings.language, 'animatedVideo')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopAudio();
                setTab('activity');
                if (activity) speak(activity.instructionAudio);
              }}
              className={`px-4 py-2.5 rounded-xl font-extrabold text-sm flex items-center gap-2 transition ${
                tab === 'activity' ? 'bg-white shadow-sm text-emerald-700' : 'text-slate-600'
              }`}
            >
              <Gamepad2 className="w-4 h-4" />
              <span>{t(settings.language, 'interactiveActivity')}</span>
            </button>
          </div>
        </div>

        {tab === 'story' ? (
          <AnimatedStoryPlayer
            steps={localizedTopic.storySteps}
            topicTitle={localizedTopic.title}
            onFinishStory={() => {
              setTab('activity');
              if (activity) speak(activity.instructionAudio);
            }}
          />
        ) : loading || !activity ? (
          <div className="py-16 text-center text-slate-500 font-bold text-lg">
            {t(settings.language, 'preparingActivity')}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pastel-mint text-emerald-900 text-xs font-extrabold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t(settings.language, 'syncedBadge')}</span>
            </div>

            {/* Mascot Instruction & Adaptive Banner */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-pastel-blue/40 rounded-3xl p-4 border border-sky-100">
              <Mascot
                mascotId={activeChild?.mascot || 'pip'}
                size="sm"
                message={activity.instructionAudio}
              />

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => speak(activity.instructionAudio)}
                  className="calm-button bg-white hover:bg-pastel-blue border border-sky-200 text-sky-900 text-sm px-4 py-2 min-h-[44px]"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{t(settings.language, 'repeatAudio')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHintVisible((v) => !v);
                    speak(activity.hintText);
                  }}
                  className="calm-button bg-pastel-peach hover:bg-orange-200 text-orange-950 text-sm px-4 py-2 min-h-[44px]"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>{t(settings.language, 'hint')}</span>
                </button>
              </div>
            </div>

            {decision?.needsReviewBadge && (
              <div className="bg-pastel-lavender/70 border border-purple-200 rounded-2xl px-4 py-2.5 text-sm font-bold text-purple-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span>
                  {t(settings.language, 'gentleSpacedReview')}:{' '}
                  {localizeText(decision.gentleMessageForChild, settings.language)}
                </span>
              </div>
            )}

            {hintVisible && (
              <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 text-amber-950 font-bold text-center">
                💡 {t(settings.language, 'helpfulHint')}: {activity.hintText}
              </div>
            )}

            {/* Activity Renderer */}
            <div className="pt-2">
              {(activity.type === 'counting' ||
                activity.type === 'visual_addition' ||
                activity.type === 'visual_subtraction') && (
                <CountingActivity
                  activity={activity}
                  onComplete={handleActivityComplete}
                  onShowHint={() => setHintVisible(true)}
                  hintVisible={hintVisible}
                />
              )}

              {(activity.type === 'drag_sort' ||
                activity.type === 'match_pairs' ||
                activity.type === 'sentence_builder') && (
                <DragDropMatchActivity
                  activity={activity}
                  onComplete={handleActivityComplete}
                  onShowHint={() => setHintVisible(true)}
                  hintVisible={hintVisible}
                />
              )}

              {activity.type === 'alphabet_card' && (
                <AlphabetPhonicsActivity
                  activity={activity}
                  onComplete={handleActivityComplete}
                  onShowHint={() => setHintVisible(true)}
                  hintVisible={hintVisible}
                />
              )}

              {activity.type === 'plant_parts' && (
                <PlantPartsActivity
                  activity={activity}
                  onComplete={handleActivityComplete}
                  onShowHint={() => setHintVisible(true)}
                  hintVisible={hintVisible}
                />
              )}

              {activity.type === 'memory_game' && (
                <MemoryPairsActivity
                  activity={activity}
                  onComplete={handleActivityComplete}
                  onShowHint={() => setHintVisible(true)}
                  hintVisible={hintVisible}
                />
              )}

              {activity.type === 'visual_quiz' && (
                <VisualQuizActivity
                  activity={activity}
                  onComplete={handleActivityComplete}
                  onShowHint={() => setHintVisible(true)}
                  hintVisible={hintVisible}
                />
              )}
            </div>
          </div>
        )}
      </div>

      {celebration && (
        <GentleCelebration
          open={true}
          mascotId={activeChild?.mascot || 'pip'}
          message={celebration.encouragingMessage}
          starsEarned={celebration.starsEarned}
          pointsEarned={celebration.pointsEarned}
          isPracticeRepeat={celebration.isPracticeRepeat}
          newBadges={celebration.newBadges}
          newSticker={celebration.newSticker}
          newCertificate={celebration.newCertificate}
          levelChanged={celebration.levelChanged}
          onContinue={() => {
            const next = celebration.nextAdaptiveDecision;
            setCelebration(null);
            setDecision(next);
            setHintVisible(false);
            startTimeRef.current = Date.now();
            speak(localizeActivity(next.activity, settings.language).instructionAudio);
          }}
        />
      )}
    </div>
  );
};
