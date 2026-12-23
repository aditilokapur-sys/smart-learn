import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { ChildQuestionnaire, LanguageCode, LearningLevel, LearningMethod } from '../../../../shared/types';
import { useAuth } from '../../context/AuthContext';
import { Mascot } from '../common/Mascot';

const SUPPORT_OPTIONS = [
  'Counting & numbers',
  'Letter recognition',
  'Vocabulary & words',
  'Focus & attention',
  'Daily life skills',
  'Matching & shapes',
  'Communication & sentences',
];

interface ChildOnboardingWizardProps {
  onComplete?: () => void;
  onCancel?: () => void;
}

export const ChildOnboardingWizard: React.FC<ChildOnboardingWizardProps> = ({
  onComplete,
  onCancel,
}) => {
  const { addChild } = useAuth();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState<ChildQuestionnaire>({
    name: '',
    age: 7,
    preferredLanguage: 'en',
    initialLevel: 1,
    recognizesAlphabets: 'emerging',
    recognizesNumbers: 'emerging',
    understandsSpoken: 'slow_simple',
    learnsThroughPictures: 'strong',
    learnsThroughAudio: 'moderate',
    attentionSpan: 'short',
    readingAbility: 'pre_reader',
    communicationAbility: 'single_words',
    preferredLearningMethod: 'Visual',
    supportAreas: [],
    learningGoals: '',
  });

  const toggleSupport = (area: string) => {
    setForm((prev) => ({
      ...prev,
      supportAreas: prev.supportAreas.includes(area)
        ? prev.supportAreas.filter((a) => a !== area)
        : [...prev.supportAreas, area],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      setStep(step + 1);
      return;
    }
    if (!form.name.trim()) {
      setError("Please enter your child's name or nickname.");
      setStep(1);
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await addChild(form);
      onComplete?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save child profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen py-8 px-4 bg-gradient-to-b from-pastel-cream to-pastel-blue/30">
      <div className="max-w-3xl mx-auto calm-card p-6 md:p-9 bg-white">
        <div className="flex items-center justify-between mb-5">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-purple-700 bg-pastel-lavender px-3 py-1 rounded-full">
              Parent Questionnaire · Step {step} of 3
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 mt-2">
              Personalize Learning for Your Child
            </h1>
          </div>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="text-sm font-bold text-slate-500 hover:text-slate-800 px-3 py-2"
            >
              Cancel
            </button>
          )}
        </div>

        <div className="mb-6">
          <Mascot
            mascotId="coco"
            size="sm"
            message="No sensitive medical details needed—just share how your child learns best!"
          />
        </div>

        {/* Progress Bar */}
        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden mb-7">
          <div
            className="h-full bg-gradient-to-r from-purple-400 to-sky-400 transition-all duration-300"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-slate-800">1. Child Basics & Language</h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    Child's Name or Nickname *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Maya or Leo"
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Age *</label>
                  <input
                    type="number"
                    min={2}
                    max={18}
                    required
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream font-semibold"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    Preferred Language
                  </label>
                  <select
                    value={form.preferredLanguage}
                    onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value as LanguageCode })}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream font-semibold"
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi (हिन्दी)</option>
                    <option value="kn">Kannada (ಕನ್ನಡ)</option>
                    <option value="es">Spanish (Español)</option>
                    <option value="fr">French (Français)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    Current Comfort / Starting Level
                  </label>
                  <select
                    value={form.initialLevel}
                    onChange={(e) => setForm({ ...form, initialLevel: Number(e.target.value) as LearningLevel })}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream font-semibold"
                  >
                    <option value={1}>Level 1: Beginner (Basic recognition)</option>
                    <option value={2}>Level 2: Foundation (Counting & letters)</option>
                    <option value={3}>Level 3: Developing (Small problems & words)</option>
                    <option value={4}>Level 4: Intermediate (Everyday reading & math)</option>
                    <option value={5}>Level 5: Advanced (Independent activities)</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    Ability to Recognize Alphabets
                  </label>
                  <select
                    value={form.recognizesAlphabets}
                    onChange={(e) =>
                      setForm({ ...form, recognizesAlphabets: e.target.value as ChildQuestionnaire['recognizesAlphabets'] })
                    }
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream font-semibold"
                  >
                    <option value="yes">Recognizes most letters</option>
                    <option value="emerging">Learning / emerging</option>
                    <option value="not_yet">Just starting out</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    Ability to Recognize Numbers
                  </label>
                  <select
                    value={form.recognizesNumbers}
                    onChange={(e) =>
                      setForm({ ...form, recognizesNumbers: e.target.value as ChildQuestionnaire['recognizesNumbers'] })
                    }
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream font-semibold"
                  >
                    <option value="yes">Recognizes numbers well</option>
                    <option value="emerging">Learning / emerging</option>
                    <option value="not_yet">Just starting out</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-slate-800">2. Learning Style & Abilities</h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    Understanding Spoken Instructions
                  </label>
                  <select
                    value={form.understandsSpoken}
                    onChange={(e) =>
                      setForm({ ...form, understandsSpoken: e.target.value as ChildQuestionnaire['understandsSpoken'] })
                    }
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream font-semibold"
                  >
                    <option value="well">Understands clearly</option>
                    <option value="slow_simple">Needs slow & simple sentences</option>
                    <option value="visual_cues">Prefers visual demonstrations</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    Attention Span per Activity
                  </label>
                  <select
                    value={form.attentionSpan}
                    onChange={(e) =>
                      setForm({ ...form, attentionSpan: e.target.value as ChildQuestionnaire['attentionSpan'] })
                    }
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream font-semibold"
                  >
                    <option value="short">Short (3–5 minutes)</option>
                    <option value="medium">Medium (5–10 minutes)</option>
                    <option value="long">Longer (10–15 minutes)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    Learning Through Pictures
                  </label>
                  <select
                    value={form.learnsThroughPictures}
                    onChange={(e) =>
                      setForm({ ...form, learnsThroughPictures: e.target.value as ChildQuestionnaire['learnsThroughPictures'] })
                    }
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream font-semibold"
                  >
                    <option value="strong">Strong visual learner</option>
                    <option value="moderate">Moderate</option>
                    <option value="developing">Developing</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    Learning Through Audio
                  </label>
                  <select
                    value={form.learnsThroughAudio}
                    onChange={(e) =>
                      setForm({ ...form, learnsThroughAudio: e.target.value as ChildQuestionnaire['learnsThroughAudio'] })
                    }
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream font-semibold"
                  >
                    <option value="strong">Learns well by listening</option>
                    <option value="moderate">Moderate</option>
                    <option value="developing">Prefers less sound</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    Reading Ability
                  </label>
                  <select
                    value={form.readingAbility}
                    onChange={(e) =>
                      setForm({ ...form, readingAbility: e.target.value as ChildQuestionnaire['readingAbility'] })
                    }
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream font-semibold"
                  >
                    <option value="pre_reader">Pre-reader (pictures & audio)</option>
                    <option value="sight_words">Recognizes sight words</option>
                    <option value="simple_sentences">Reads simple sentences</option>
                    <option value="independent">Independent reader</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    Communication Ability
                  </label>
                  <select
                    value={form.communicationAbility}
                    onChange={(e) =>
                      setForm({ ...form, communicationAbility: e.target.value as ChildQuestionnaire['communicationAbility'] })
                    }
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream font-semibold"
                  >
                    <option value="aac_nonverbal">Non-verbal / Tap & Picture cues</option>
                    <option value="single_words">Single words</option>
                    <option value="short_phrases">Short phrases</option>
                    <option value="conversational">Conversational</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-xl font-extrabold text-slate-800">3. Preferred Method & Goals</h2>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Preferred Learning Method
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(['Visual', 'Audio', 'Interactive', 'Mixed'] as LearningMethod[]).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setForm({ ...form, preferredLearningMethod: method })}
                      className={`py-3 px-3 rounded-2xl border-2 font-extrabold text-sm transition ${
                        form.preferredLearningMethod === method
                          ? 'bg-pastel-lavender border-purple-400 text-purple-950'
                          : 'bg-pastel-cream border-slate-200 text-slate-700'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Areas Where Your Child Requires Additional Support
                </label>
                <div className="flex flex-wrap gap-2">
                  {SUPPORT_OPTIONS.map((area) => {
                    const active = form.supportAreas.includes(area);
                    return (
                      <button
                        key={area}
                        type="button"
                        onClick={() => toggleSupport(area)}
                        className={`px-3.5 py-2 rounded-full text-sm font-bold border transition ${
                          active
                            ? 'bg-pastel-mint border-emerald-400 text-emerald-950'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {area}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Parent's Learning Goals for Your Child
                </label>
                <textarea
                  rows={3}
                  value={form.learningGoals}
                  onChange={(e) => setForm({ ...form, learningGoals: e.target.value })}
                  placeholder="e.g. Recognize numbers 1-20, practice daily hygiene routines, and enjoy gentle reading."
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream font-semibold"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-3 text-sm font-bold">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between pt-3">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="calm-button bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Back</span>
              </button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <button
                key="wizard-next"
                type="button"
                onClick={() => setStep(step + 1)}
                className="calm-button bg-pastel-blue hover:bg-sky-200 text-sky-950"
              >
                <span>Next Step</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                key="wizard-submit"
                type="submit"
                disabled={submitting}
                className="calm-button bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-500 hover:to-teal-500 text-white shadow-soft"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>{submitting ? 'Saving...' : 'Start Learning Journey'}</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
