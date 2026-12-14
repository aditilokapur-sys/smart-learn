import React from 'react';
import { ParentAnalyticsReport } from '../../../../shared/types';

export const ProgressCharts: React.FC<{ report: ParentAnalyticsReport }> = ({ report }) => {
  const maxWeeklyActivities = Math.max(3, ...report.weeklyActivity.map((d) => d.activitiesCompleted));

  const subjectColors: Record<string, string> = {
    maths: '#60A5FA',
    english: '#F472B6',
    gk: '#A78BFA',
    evs: '#34D399',
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {/* Subject Mastery & Levels Chart */}
      <div className="calm-card p-6 bg-white space-y-4">
        <h3 className="text-lg font-extrabold text-slate-800">
          Subject-Wise Progress & Personalized Levels
        </h3>
        <div className="space-y-4">
          {report.subjectSummary.map((sub) => (
            <div key={sub.subjectId} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm font-bold">
                <span className="text-slate-800">{sub.subjectName}</span>
                <span className="text-slate-600">
                  Level {sub.averageLevel} · {sub.masteryPercent}% Mastery · {sub.accuracyPercent}% Accuracy
                </span>
              </div>
              <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.max(8, sub.masteryPercent)}%`,
                    backgroundColor: subjectColors[sub.subjectId] || '#818CF8',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Weekly Engagement Bar Chart */}
      <div className="calm-card p-6 bg-white space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-slate-800">Weekly Engagement Report</h3>
          <span className="text-xs font-bold text-slate-500">Activities & Minutes (Last 7 Days)</span>
        </div>

        <div className="h-48 flex items-end justify-between gap-2 pt-4 px-2 border-b border-slate-200">
          {report.weeklyActivity.map((day, idx) => {
            const pct = Math.round((day.activitiesCompleted / maxWeeklyActivities) * 100);
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[11px] font-extrabold text-indigo-700">
                  {day.activitiesCompleted > 0 ? `${day.activitiesCompleted}` : ''}
                </span>
                <div className="w-full max-w-[38px] bg-slate-100 rounded-t-xl h-32 flex items-end overflow-hidden">
                  <div
                    className="w-full bg-gradient-to-t from-purple-400 to-sky-400 rounded-t-xl transition-all duration-500"
                    style={{ height: `${Math.max(day.activitiesCompleted > 0 ? 18 : 4, pct)}%` }}
                    title={`${day.dayLabel}: ${day.activitiesCompleted} activities (${day.minutes} min)`}
                  />
                </div>
                <span className="text-xs font-bold text-slate-600 pb-1">{day.dayLabel}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
