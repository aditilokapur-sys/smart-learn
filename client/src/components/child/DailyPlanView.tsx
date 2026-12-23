import React, { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Clock, Play, Wind } from 'lucide-react';
import { motion } from 'framer-motion';
import { AdaptiveDecision, TopicDefinition, TopicProgress } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import { localizeText } from '../../i18n/contentHi';
import { t } from '../../i18n/translations';
import { apiRequest } from '../../utils/api';
import { Mascot } from '../common/Mascot';
import { VisualIllustration } from '../common/VisualIllustration';

interface PlanItem {
  subject: { id: string; name: string; color: string; illustration: string };
  minutes: number;
  topic: TopicDefinition;
  progress: TopicProgress;
  decision: AdaptiveDecision;
}

interface DailyPlanViewProps {
  onSelectTopic: (topic: TopicDefinition) => void;
  onBack: () => void;
}

export const DailyPlanView: React.FC<DailyPlanViewProps> = ({ onSelectTopic, onBack }) => {
  const { activeChild } = useAuth();
  const { settings, speak, stopAudio } = useAccessibility();
  const [planItems, setPlanItems] = useState<PlanItem[]>([]);
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'exhale'>('inhale');
  const lang = settings.language;

  useEffect(() => {
    if (!breathingOpen) return;
    const msg =
      lang === 'kn'
        ? breathPhase === 'inhale'
          ? 'ನಿಧಾನವಾಗಿ ಉಸಿರು ತೆಗೆದುಕೊಳ್ಳಿ...'
          : 'ನಿಧಾನವಾಗಿ ಉಸಿರು ಬಿಡಿ...'
        : lang === 'hi'
          ? breathPhase === 'inhale'
            ? 'साँस अंदर लें...'
            : 'साँस बाहर छोड़ें...'
          : t(lang, breathPhase);
    speak(msg);
    const timer = setTimeout(() => {
      setBreathPhase((p) => (p === 'inhale' ? 'exhale' : 'inhale'));
    }, 4200);
    return () => clearTimeout(timer);
  }, [breathingOpen, breathPhase, lang]);

  useEffect(() => {
    return () => stopAudio();
  }, []);

  useEffect(() => {
    if (!activeChild) return;
    apiRequest<{ planItems: PlanItem[] }>(`/api/learning/daily-plan/${activeChild.id}`)
      .then((res) => setPlanItems(res.planItems))
      .catch(() => {});
  }, [activeChild?.id]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="calm-button bg-white border border-slate-200 text-slate-700"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>{t(lang, 'backToDashboard')}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (breathingOpen) {
              stopAudio();
              setBreathingOpen(false);
            } else {
              setBreathPhase('inhale');
              setBreathingOpen(true);
            }
          }}
          className="calm-button bg-pastel-mint hover:bg-emerald-200 text-emerald-950 border border-emerald-200"
        >
          <Wind className="w-5 h-5" />
          <span>
            {breathingOpen
              ? lang === 'kn'
                ? 'ವಿರಾಮ ಮುಚ್ಚಿ'
                : lang === 'hi'
                  ? 'साँस अभ्यास बंद करें'
                  : 'Close Calm Break'
              : t(lang, 'takeBreak')}
          </span>
        </button>
      </div>

      {breathingOpen && (
        <div className="calm-card p-8 bg-gradient-to-br from-pastel-mint/70 to-pastel-blue/50 text-center space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-800">
            {lang === 'kn' ? 'ಶಾಂತ ಉಸಿರಾಟದ ವಿರಾಮ' : lang === 'hi' ? 'शांत साँस अभ्यास' : 'Peaceful Breathing Break'}
          </h2>
          <p className="text-slate-700 font-semibold">
            {lang === 'kn'
              ? 'ಮೃದುವಾದ ಧ್ವನಿಯೊಂದಿಗೆ ನಿಧಾನವಾಗಿ ಉಸಿರು ತೆಗೆದುಕೊಳ್ಳಿ ಮತ್ತು ಬಿಡಿ.'
              : lang === 'hi'
                ? 'मधुर आवाज़ के साथ धीरे से साँस अंदर लें और बाहर छोड़ें।'
                : 'Follow the gentle voice: breathe in slowly... and breathe out softly.'}
          </p>
          <div className="flex justify-center py-4">
            <motion.div
              animate={settings.reducedMotion ? undefined : { scale: breathPhase === 'inhale' ? 1.35 : 0.92 }}
              transition={{ duration: 4, ease: 'easeInOut' }}
              className="w-36 h-36 rounded-full bg-white/95 border-4 border-emerald-300 flex items-center justify-center font-extrabold text-emerald-800 shadow-calm text-lg"
            >
              {breathPhase === 'inhale' ? t(settings.language, 'inhale') : t(settings.language, 'exhale')}
            </motion.div>
          </div>
        </div>
      )}

      <div className="calm-card p-6 bg-white space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-purple-800 bg-pastel-lavender px-3 py-1 rounded-full text-xs font-extrabold uppercase">
              <Calendar className="w-4 h-4" />
              <span>{t(lang, 'personalizedDailyPlan')}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 mt-2">
              {activeChild?.name}{t(lang, 'gentleStepsSuffix')}
            </h1>
          </div>

          <Mascot
            mascotId={activeChild?.mascot || 'pip'}
            size="sm"
            message={t(lang, 'dailyMascotMsg')}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {planItems.map((item) => (
            <div
              key={item.subject.id}
              style={{ backgroundColor: item.subject.color }}
              className="rounded-3xl p-5 border border-white/80 shadow-soft flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <VisualIllustration name={item.subject.illustration} size={58} />
                  <div>
                    <div className="text-xs font-extrabold uppercase text-slate-600">
                      {localizeText(item.subject.name, lang)}
                    </div>
                    <h3 className="text-xl font-extrabold text-slate-800">
                      {localizeText(item.topic.title, lang)}
                    </h3>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 bg-white/85 px-3 py-1 rounded-full text-xs font-extrabold text-slate-700 shrink-0">
                  <Clock className="w-3.5 h-3.5" /> {item.minutes} {t(lang, 'minutesLabel')}
                </span>
              </div>

              <p className="text-sm font-semibold text-slate-700">
                {localizeText(item.decision.gentleMessageForChild, lang)}
              </p>

              <button
                type="button"
                onClick={() => onSelectTopic(item.topic)}
                className="calm-button bg-white hover:bg-slate-50 text-slate-900 shadow-sm"
              >
                <Play className="w-5 h-5 fill-slate-800" />
                <span>{t(lang, 'startLabel')} {localizeText(item.subject.name, lang)}</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
