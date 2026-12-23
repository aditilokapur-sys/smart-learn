import React, { useEffect, useState } from 'react';
import { ArrowLeft, Award, Printer, Sparkles, Star } from 'lucide-react';
import { AchievementCertificate, MascotId, RewardBadge, StickerItem } from '../../../../shared/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../utils/api';
import { MASCOT_INFO, Mascot } from '../common/Mascot';
import { VisualIllustration } from '../common/VisualIllustration';

interface RewardsPayload {
  totalStars: number;
  totalPoints: number;
  currentStreakDays: number;
  badges: RewardBadge[];
  stickers: StickerItem[];
  certificates: AchievementCertificate[];
}

export const AchievementGallery: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { activeChild, updateActiveChildLocal } = useAuth();
  const { speak } = useAccessibility();
  const [data, setData] = useState<RewardsPayload | null>(null);
  const [previewCert, setPreviewCert] = useState<AchievementCertificate | null>(null);

  useEffect(() => {
    if (!activeChild) return;
    apiRequest<RewardsPayload>(`/api/rewards/${activeChild.id}`)
      .then(setData)
      .catch(() => {});
  }, [activeChild?.id]);

  const handleSelectMascot = async (mascot: MascotId) => {
    if (!activeChild) return;
    try {
      await apiRequest(`/api/rewards/${activeChild.id}/mascot`, {
        method: 'PUT',
        body: JSON.stringify({ mascot }),
      });
      updateActiveChildLocal({ mascot });
      speak(`Hi! I am ${MASCOT_INFO[mascot].name}! ${MASCOT_INFO[mascot].greeting}`);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="calm-button bg-white border border-slate-200 text-slate-700"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back to Dashboard</span>
      </button>

      {/* Summary Banner */}
      <div className="calm-card p-6 bg-gradient-to-r from-pastel-lavender/60 via-white to-pastel-peach/60 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Mascot mascotId={activeChild?.mascot || 'pip'} mood="cheering" size="md" />
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800">
              {activeChild?.name}'s Achievement Gallery
            </h1>
            <p className="text-slate-600 font-semibold">
              Every star celebrates your effort and curiosity!
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-center">
            <div className="flex items-center justify-center gap-1 font-extrabold text-2xl text-amber-800">
              <Star className="w-6 h-6 fill-amber-400 text-amber-500" />
              <span>{data?.totalStars ?? activeChild?.totalStars ?? 0}</span>
            </div>
            <div className="text-xs font-bold text-amber-700">Stars Earned</div>
          </div>
          <div className="bg-pastel-mint border border-emerald-200 rounded-2xl px-4 py-3 text-center">
            <div className="flex items-center justify-center gap-1 font-extrabold text-2xl text-emerald-800">
              <Sparkles className="w-5 h-5 text-emerald-600" />
              <span>{data?.totalPoints ?? activeChild?.totalPoints ?? 0}</span>
            </div>
            <div className="text-xs font-bold text-emerald-700">Learning Points</div>
          </div>
          <div className="bg-pastel-blue/60 border border-sky-200 rounded-2xl px-4 py-3 text-center">
            <div className="font-extrabold text-2xl text-sky-900">
              🔥 {data?.currentStreakDays ?? activeChild?.currentStreakDays ?? 1}
            </div>
            <div className="text-xs font-bold text-sky-800">Day Streak</div>
          </div>
        </div>
      </div>

      {/* Milestone Progress Card */}
      {(() => {
        const totalStars = data?.totalStars ?? activeChild?.totalStars ?? 0;
        const nextGoal = totalStars < 10 ? 10 : totalStars < 25 ? 25 : totalStars < 50 ? 50 : 100;
        const pct = Math.min(100, Math.round((totalStars / nextGoal) * 100));
        const unlockedStickers = (data?.stickers || []).filter((s) => s.unlocked).length;
        const totalStickers = (data?.stickers || []).length || 8;
        return (
          <div className="calm-card p-5 bg-white border-2 border-amber-100 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold text-slate-800">
                🌟 Next Star Milestone: {totalStars} / {nextGoal} Stars
              </span>
              <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-pastel-pink text-rose-900">
                Stickers Collected: {unlockedStickers} / {totalStickers}
              </span>
            </div>
            <div className="w-full h-3.5 bg-amber-50 rounded-full overflow-hidden border border-amber-100">
              <div
                className="h-full bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 rounded-full transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-xs font-bold text-slate-600">
              Every lesson, sound, and gentle try brings you closer to your next reward!
            </p>
          </div>
        );
      })()}

      {/* Choose Personalized Mascot */}
      <div className="calm-card p-6 bg-white space-y-4">
        <h2 className="text-xl font-extrabold text-slate-800">Choose Your Learning Friend (Mascot)</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {(Object.keys(MASCOT_INFO) as MascotId[]).map((mId) => {
            const active = activeChild?.mascot === mId;
            return (
              <button
                key={mId}
                type="button"
                onClick={() => handleSelectMascot(mId)}
                style={{ backgroundColor: MASCOT_INFO[mId].color }}
                className={`p-4 rounded-3xl border-2 flex flex-col items-center gap-2 transition ${
                  active ? 'border-purple-500 ring-4 ring-purple-200' : 'border-white hover:border-purple-200'
                }`}
              >
                <Mascot mascotId={mId} size="sm" />
                <span className="font-extrabold text-slate-800 text-sm">{MASCOT_INFO[mId].name}</span>
                {active && <span className="text-xs font-extrabold text-purple-800">✓ Chosen Friend</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Virtual Stickers */}
      <div className="calm-card p-6 bg-white space-y-4">
        <h2 className="text-xl font-extrabold text-slate-800">Virtual Sticker Album</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {(data?.stickers || []).map((st) => (
            <div
              key={st.id}
              className={`rounded-3xl p-4 border-2 flex flex-col items-center gap-2 text-center ${
                st.unlocked
                  ? 'bg-pastel-cream border-amber-200'
                  : 'bg-slate-50 border-dashed border-slate-200 opacity-55'
              }`}
            >
              <VisualIllustration name={st.illustration} size={62} />
              <div className="font-extrabold text-sm text-slate-800">{st.name}</div>
              <span className="text-[11px] font-bold text-slate-500">
                {st.unlocked ? 'Unlocked!' : 'Keep exploring to unlock'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Badges & Certificates */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="calm-card p-6 bg-white space-y-4">
          <h2 className="text-xl font-extrabold text-slate-800">Earned Badges</h2>
          {data?.badges.length ? (
            <div className="space-y-3">
              {data.badges.map((b) => (
                <div
                  key={b.id}
                  className="bg-pastel-blue/50 border border-sky-100 rounded-2xl p-4 flex items-center gap-3"
                >
                  <div className="w-11 h-11 rounded-2xl bg-white flex items-center justify-center text-sky-700 shadow-sm">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-extrabold text-slate-800">{b.title}</div>
                    <div className="text-xs font-semibold text-slate-600">{b.description}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 font-semibold">Complete your first activity to earn a badge!</p>
          )}
        </div>

        <div className="calm-card p-6 bg-white space-y-4">
          <h2 className="text-xl font-extrabold text-slate-800">Achievement Certificates</h2>
          {data?.certificates.length ? (
            <div className="space-y-3">
              {data.certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="bg-amber-50/80 border-2 border-amber-200 rounded-2xl p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-extrabold text-amber-950">{cert.title}</div>
                    <div className="text-xs font-bold text-amber-800">
                      Issued to {cert.childName} · {cert.starsEarned} Stars
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewCert(cert)}
                    className="px-4 py-2 rounded-xl bg-white border border-amber-300 text-amber-900 font-extrabold text-xs"
                  >
                    View
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 font-semibold">
              Reach Level 3 in any subject to unlock a special Achievement Certificate!
            </p>
          )}
        </div>
      </div>

      {previewCert && (
        <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="calm-card max-w-lg w-full p-8 bg-gradient-to-b from-amber-50 to-white border-4 border-amber-300 text-center space-y-4">
            <div className="text-xs font-extrabold uppercase tracking-widest text-amber-700">
              SMART LEARN Certificate of Achievement
            </div>
            <h3 className="text-3xl font-extrabold text-slate-800">{previewCert.childName}</h3>
            <p className="text-slate-700 font-semibold">
              is celebrated for wonderful effort and curiosity in
            </p>
            <div className="text-2xl font-extrabold text-purple-800 bg-pastel-lavender py-3 px-4 rounded-2xl">
              {previewCert.title}
            </div>
            <div className="flex justify-center gap-3 pt-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="calm-button bg-amber-400 hover:bg-amber-500 text-amber-950"
              >
                <Printer className="w-4 h-4" />
                <span>Print Certificate</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewCert(null)}
                className="calm-button bg-slate-100 text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
