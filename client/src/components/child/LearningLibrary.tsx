import React, { useEffect, useState } from 'react';
import { ArrowLeft, Heart, RefreshCw, Search } from 'lucide-react';
import { SubjectId, TopicDefinition, TopicProgress } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import { localizeText } from '../../i18n/contentHi';
import { t } from '../../i18n/translations';
import { apiRequest } from '../../utils/api';
import { VisualIllustration } from '../common/VisualIllustration';

interface LearningLibraryProps {
  initialTab?: 'all' | 'favorites' | 'revise';
  onSelectTopic: (topic: TopicDefinition) => void;
  onBack: () => void;
}

export const LearningLibrary: React.FC<LearningLibraryProps> = ({
  initialTab = 'all',
  onSelectTopic,
  onBack,
}) => {
  const { activeChild } = useAuth();
  const { settings } = useAccessibility();
  const [tab, setTab] = useState<'all' | 'favorites' | 'revise'>(initialTab);
  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [topics, setTopics] = useState<TopicDefinition[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, TopicProgress>>({});

  useEffect(() => {
    if (!activeChild) return;
    apiRequest<{ topics: TopicDefinition[]; progressMap: Record<string, TopicProgress> }>(
      `/api/learning/curriculum?childId=${activeChild.id}`
    )
      .then((res) => {
        setTopics(res.topics);
        setProgressMap(res.progressMap);
      })
      .catch(() => {});
  }, [activeChild?.id]);

  const filtered = topics.filter((topic) => {
    if (tab === 'favorites' && !activeChild?.favoriteTopics.includes(topic.id)) return false;
    if (tab === 'revise') {
      const p = progressMap[topic.id];
      const due = p?.nextReviewAt && new Date(p.nextReviewAt).getTime() <= Date.now();
      const needsHelp = p && p.masteryScore < 0.6;
      if (!due && !needsHelp) return false;
    }
    if (subjectFilter !== 'all' && topic.subjectId !== subjectFilter) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        topic.title.toLowerCase().includes(q) ||
        localizeText(topic.title, settings.language).toLowerCase().includes(q) ||
        topic.shortDescription.toLowerCase().includes(q) ||
        localizeText(topic.shortDescription, settings.language).toLowerCase().includes(q) ||
        topic.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const subjectBg: Record<SubjectId, string> = {
    maths: 'bg-pastel-blue/60 border-sky-200',
    english: 'bg-pastel-pink/60 border-rose-200',
    gk: 'bg-pastel-lavender/60 border-purple-200',
    evs: 'bg-pastel-mint/60 border-emerald-200',
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="calm-button bg-white border border-slate-200 text-slate-700"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>{t(settings.language, 'backToDashboard')}</span>
        </button>
      </div>

      <div className="calm-card p-6 bg-white space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800">
            {t(settings.language, 'library')}
          </h1>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: t(settings.language, 'allLessons') },
              { id: 'favorites', label: t(settings.language, 'savedFavorites'), icon: Heart },
              { id: 'revise', label: t(settings.language, 'revise'), icon: RefreshCw },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as 'all' | 'favorites' | 'revise')}
                className={`px-4 py-2 rounded-2xl font-extrabold text-sm flex items-center gap-1.5 ${
                  tab === item.id
                    ? 'bg-pastel-lavender text-purple-950 border-2 border-purple-300'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {item.icon && <item.icon className="w-4 h-4" />}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(settings.language, 'searchPlaceholder')}
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream font-semibold"
            />
          </div>

          <select
            aria-label={t(settings.language, 'allSubjects')}
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="px-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream font-bold text-slate-700"
          >
            <option value="all">{t(settings.language, 'allSubjects')}</option>
            <option value="maths">{t(settings.language, 'maths')}</option>
            <option value="english">{t(settings.language, 'english')}</option>
            <option value="gk">{t(settings.language, 'gk')}</option>
            <option value="evs">{t(settings.language, 'evs')}</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-500 font-bold">
            {t(settings.language, 'noLessonsMatch')}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((item) => {
              const p = progressMap[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTopic(item)}
                  className={`text-left p-5 rounded-3xl border-2 transition hover:scale-[1.01] shadow-soft flex flex-col justify-between gap-3 ${subjectBg[item.subjectId]}`}
                >
                  <div className="flex items-start gap-3">
                    <VisualIllustration name={item.iconIllustration} size={56} />
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                        {t(settings.language, item.subjectId)} · {localizeText(`Level ${p?.currentLevel || 1}`, settings.language)}
                      </span>
                      <h3 className="text-lg font-extrabold text-slate-800 leading-snug">
                        {localizeText(item.title, settings.language)}
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-slate-700">
                    {localizeText(item.shortDescription, settings.language)}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
