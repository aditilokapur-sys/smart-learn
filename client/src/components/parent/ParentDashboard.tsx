import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  HeartHandshake,
  LogOut,
  Plus,
  Settings,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import {
  ChildProfile,
  LanguageCode,
  LearningMethod,
  ParentAnalyticsReport,
  TopicDefinition,
} from '../../../../shared/types';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../utils/api';
import { ProgressCharts } from './ProgressCharts';

interface ParentDashboardProps {
  onSwitchToChild: () => void;
  onAddChild: () => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  onSwitchToChild,
  onAddChild,
}) => {
  const { parent, childrenList, activeChild, selectChild, logout, refreshProfile } = useAuth();
  const [report, setReport] = useState<ParentAnalyticsReport | null>(null);
  const [allTopics, setAllTopics] = useState<TopicDefinition[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState('');

  // Editable preferences state
  const [goals, setGoals] = useState('');
  const [method, setMethod] = useState<LearningMethod>('Mixed');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [dailyMinutes, setDailyMinutes] = useState({
    maths: 5,
    english: 5,
    gk: 5,
    evs: 5,
    games: 5,
  });
  const [disabledTopics, setDisabledTopics] = useState<string[]>([]);
  const [audioSpeed, setAudioSpeed] = useState(0.85);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [dyslexiaFont, setDyslexiaFont] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const loadReport = async (child: ChildProfile) => {
    try {
      const [rep, curr] = await Promise.all([
        apiRequest<ParentAnalyticsReport>(`/api/parent/report/${child.id}`),
        apiRequest<{ topics: TopicDefinition[] }>('/api/learning/curriculum'),
      ]);
      setReport(rep);
      setAllTopics(curr.topics);

      setGoals(rep.child.learningGoals);
      setMethod(rep.child.preferredLearningMethod);
      setLanguage(rep.child.preferredLanguage);
      setDailyMinutes(rep.child.dailyPlanMinutes);
      setDisabledTopics(rep.child.disabledTopics);
      setAudioSpeed(rep.child.accessibility.audioSpeed);
      setAudioEnabled(rep.child.accessibility.audioEnabled);
      setDyslexiaFont(rep.child.accessibility.dyslexiaFont);
      setReducedMotion(rep.child.accessibility.reducedMotion);
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    if (activeChild) loadReport(activeChild);
  }, [activeChild?.id]);

  const handleToggleTopic = (topicId: string) => {
    setDisabledTopics((prev) =>
      prev.includes(topicId) ? prev.filter((t) => t !== topicId) : [...prev, topicId]
    );
  };

  const handleSaveSettings = async () => {
    if (!activeChild) return;
    setSaving(true);
    setSavedBanner('');
    try {
      await apiRequest(`/api/parent/child/${activeChild.id}/settings`, {
        method: 'PUT',
        body: JSON.stringify({
          learningGoals: goals,
          preferredLearningMethod: method,
          preferredLanguage: language,
          dailyPlanMinutes: dailyMinutes,
          disabledTopics,
          accessibility: {
            audioSpeed,
            audioEnabled,
            dyslexiaFont,
            reducedMotion,
            language,
          },
        }),
      });
      await refreshProfile();
      await loadReport(activeChild);
      setSavedBanner('Saved personalized preferences!');
      setTimeout(() => setSavedBanner(''), 3500);
    } finally {
      setSaving(false);
    }
  };

  if (!activeChild) return null;

  const totalCompleted = report?.subjectSummary.reduce((s, x) => s + x.completedActivities, 0) ?? 0;
  const totalMinutes = report?.subjectSummary.reduce((s, x) => s + x.totalTimeMinutes, 0) ?? 0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Parent Header */}
      <div className="calm-card p-6 bg-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-purple-700 bg-pastel-lavender px-3 py-1 rounded-full">
            Parent / Guardian Dashboard
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 mt-2">
            Welcome, {parent?.name}
          </h1>
          <p className="text-slate-600 font-semibold">
            Supporting {activeChild.name} (Age {activeChild.age}) · Preferred style: {activeChild.preferredLearningMethod}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onSwitchToChild}
            className="calm-button bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-500 hover:to-teal-500 text-white"
          >
            <span>Open {activeChild.name}'s Learning Mode</span>
          </button>
          <button
            type="button"
            onClick={onAddChild}
            className="calm-button bg-pastel-blue hover:bg-sky-200 text-sky-950"
          >
            <Plus className="w-4 h-4" />
            <span>Add Child</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="calm-button bg-slate-100 hover:bg-slate-200 text-slate-700"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Child Switcher if multiple children */}
      {childrenList.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <Users className="w-4 h-4 text-slate-500 mr-1" />
          <span className="text-sm font-bold text-slate-600 mr-2">Select Child Profile:</span>
          {childrenList.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => selectChild(c.id)}
              className={`px-4 py-2 rounded-2xl text-sm font-extrabold border transition ${
                c.id === activeChild.id
                  ? 'bg-pastel-lavender border-purple-400 text-purple-950'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="calm-card p-5 bg-pastel-blue/50 border border-sky-100">
          <div className="flex items-center gap-2 text-sky-800 font-bold text-sm">
            <CheckCircle2 className="w-4 h-4" /> Completed Lessons
          </div>
          <div className="text-3xl font-extrabold text-slate-800 mt-1">{totalCompleted}</div>
        </div>
        <div className="calm-card p-5 bg-pastel-mint/50 border border-emerald-100">
          <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
            <Clock className="w-4 h-4" /> Calm Learning Time
          </div>
          <div className="text-3xl font-extrabold text-slate-800 mt-1">{totalMinutes} min</div>
        </div>
        <div className="calm-card p-5 bg-amber-50 border border-amber-200">
          <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
            <Star className="w-4 h-4" /> Stars Earned
          </div>
          <div className="text-3xl font-extrabold text-slate-800 mt-1">{activeChild.totalStars}</div>
        </div>
        <div className="calm-card p-5 bg-pastel-pink/50 border border-rose-100">
          <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
            <Award className="w-4 h-4" /> Badges & Stickers
          </div>
          <div className="text-3xl font-extrabold text-slate-800 mt-1">
            {(report?.rewards.badges.length || 0) +
              (report?.rewards.stickers.filter((s) => s.unlocked).length || 0)}
          </div>
        </div>
      </div>

      {/* Supportive Suggestions */}
      {report && (
        <div className="calm-card p-6 bg-gradient-to-r from-pastel-lavender/45 to-pastel-mint/45 border border-purple-100 space-y-3">
          <div className="flex items-center gap-2 text-purple-900 font-extrabold text-lg">
            <HeartHandshake className="w-6 h-6" />
            <span>Supportive Insights & Next Steps</span>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {report.supportiveSuggestions.map((sug, i) => (
              <div key={i} className="bg-white/90 rounded-2xl p-4 font-semibold text-slate-700 border border-white">
                <Sparkles className="w-4 h-4 text-purple-600 inline mr-2" />
                {sug}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Charts */}
      {report && <ProgressCharts report={report} />}

      {/* Settings, Daily Goals & Activity Controls */}
      <div className="calm-card p-6 bg-white space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-slate-700" />
            <h2 className="text-xl font-extrabold text-slate-800">
              Goals, Preferences & Activity Controls
            </h2>
          </div>
          {savedBanner && (
            <span className="px-4 py-1.5 rounded-full bg-pastel-mint text-emerald-900 text-sm font-extrabold">
              ✓ {savedBanner}
            </span>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">
                Parent Learning Goals
              </label>
              <textarea
                rows={3}
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Preferred Method
                </label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value as LearningMethod)}
                  className="w-full px-3 py-2.5 rounded-2xl border border-slate-200 bg-pastel-cream font-bold"
                >
                  <option value="Visual">Visual</option>
                  <option value="Audio">Audio</option>
                  <option value="Interactive">Interactive</option>
                  <option value="Mixed">Mixed</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                  className="w-full px-3 py-2.5 rounded-2xl border border-slate-200 bg-pastel-cream font-bold"
                >
                  <option value="en">English</option>
                  <option value="hi">Hindi (हिन्दी)</option>
                  <option value="kn">Kannada (ಕನ್ನಡ)</option>
                  <option value="es">Spanish (Español)</option>
                  <option value="fr">French (Français)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Daily Learning Minutes per Subject
              </label>
              <div className="grid grid-cols-5 gap-2">
                {(['maths', 'english', 'gk', 'evs', 'games'] as const).map((k) => (
                  <div key={k} className="bg-pastel-cream rounded-2xl p-2.5 border border-slate-200 text-center">
                    <div className="text-[11px] font-extrabold uppercase text-slate-500">{k}</div>
                    <input
                      type="number"
                      min={2}
                      max={30}
                      value={dailyMinutes[k]}
                      onChange={(e) =>
                        setDailyMinutes({ ...dailyMinutes, [k]: Number(e.target.value) })
                      }
                      className="w-full text-center font-extrabold text-slate-800 bg-transparent mt-1"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-pastel-cream rounded-2xl p-4 border border-slate-200 space-y-3">
              <div className="text-sm font-extrabold text-slate-700">Audio & Visual Accessibility</div>

              <label className="flex items-center justify-between text-sm font-bold text-slate-700">
                <span>Spoken Audio Instructions</span>
                <input
                  type="checkbox"
                  checked={audioEnabled}
                  onChange={(e) => setAudioEnabled(e.target.checked)}
                  className="w-5 h-5"
                />
              </label>

              <label className="flex items-center justify-between text-sm font-bold text-slate-700">
                <span>Audio Speaking Speed</span>
                <select
                  value={audioSpeed}
                  onChange={(e) => setAudioSpeed(Number(e.target.value))}
                  className="px-3 py-1 rounded-xl border border-slate-200 bg-white"
                >
                  <option value={0.65}>Slow (0.65x)</option>
                  <option value={0.85}>Calm (0.85x)</option>
                  <option value={1.0}>Normal (1.0x)</option>
                </select>
              </label>

              <label className="flex items-center justify-between text-sm font-bold text-slate-700">
                <span>Dyslexia-Friendly Font & Spacing</span>
                <input
                  type="checkbox"
                  checked={dyslexiaFont}
                  onChange={(e) => setDyslexiaFont(e.target.checked)}
                  className="w-5 h-5"
                />
              </label>

              <label className="flex items-center justify-between text-sm font-bold text-slate-700">
                <span>Reduced-Motion Mode</span>
                <input
                  type="checkbox"
                  checked={reducedMotion}
                  onChange={(e) => setReducedMotion(e.target.checked)}
                  className="w-5 h-5"
                />
              </label>
            </div>

            <div>
              <div className="text-sm font-extrabold text-slate-700 mb-2">
                Enable / Disable Topics for {activeChild.name}
              </div>
              <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                {allTopics.map((topic) => {
                  const enabled = !disabledTopics.includes(topic.id);
                  return (
                    <label
                      key={topic.id}
                      className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-xl text-xs font-bold text-slate-700"
                    >
                      <span>
                        [{topic.subjectId.toUpperCase()}] {topic.title}
                      </span>
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={() => handleToggleTopic(topic.id)}
                        className="w-4 h-4"
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSaveSettings}
          className="calm-button bg-indigo-500 hover:bg-indigo-600 text-white px-7"
        >
          {saving ? 'Saving...' : 'Save Parent Settings'}
        </button>
      </div>

      {/* Recent Learning History */}
      {report && report.recentHistory.length > 0 && (
        <div className="calm-card p-6 bg-white space-y-3">
          <h2 className="text-xl font-extrabold text-slate-800">Recent Learning History</h2>
          <div className="divide-y divide-slate-100">
            {report.recentHistory.map((item) => (
              <div key={item.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <span className="font-extrabold text-slate-800">{item.topicTitle}</span>
                  <span className="text-xs font-bold uppercase text-slate-500 ml-2">
                    ({item.subjectId} · {item.activityType.replace('_', ' ')})
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs font-bold">
                  <span className="text-slate-500">{Math.round(item.timeTakenMs / 1000)}s</span>
                  <span
                    className={`px-2.5 py-1 rounded-full ${
                      item.isCorrect ? 'bg-pastel-mint text-emerald-900' : 'bg-pastel-peach text-orange-900'
                    }`}
                  >
                    {item.isCorrect ? 'Completed Smoothly' : 'Practiced with Guidance'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
