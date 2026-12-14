import React, { useEffect, useState } from 'react';
import { Shield } from 'lucide-react';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthPage } from './components/auth/AuthPage';
import { ChildOnboardingWizard } from './components/auth/ChildOnboardingWizard';
import { ChildDashboard } from './components/child/ChildDashboard';
import { AccessibilityBar } from './components/common/AccessibilityBar';
import { ParentDashboard } from './components/parent/ParentDashboard';
import { apiRequest } from './utils/api';

const SmartLearnShell: React.FC = () => {
  const { parent, childrenList, activeChild, loading } = useAuth();
  const [mode, setMode] = useState<'child' | 'parent'>('child');
  const [addingChild, setAddingChild] = useState(false);
  const [pauseRequested, setPauseRequested] = useState(false);
  const [pinPromptOpen, setPinPromptOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [parent?.id, mode, addingChild]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-pastel-cream">
        <div className="calm-card p-8 text-center font-extrabold text-xl text-slate-700">
          Loading SMART LEARN...
        </div>
      </div>
    );
  }

  if (!parent) {
    return <AuthPage />;
  }

  if (childrenList.length === 0 || addingChild) {
    return (
      <ChildOnboardingWizard
        onComplete={() => {
          setAddingChild(false);
          setMode('child');
        }}
        onCancel={childrenList.length > 0 ? () => setAddingChild(false) : undefined}
      />
    );
  }

  const handleRequestParentMode = () => {
    if (mode === 'parent') {
      setMode('child');
      return;
    }
    setPinInput('');
    setPinError('');
    setPinPromptOpen(true);
  };

  const verifyParentPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');
    try {
      const res = await apiRequest<{ valid: boolean }>('/api/parent/verify-pin', {
        method: 'POST',
        body: JSON.stringify({ pinCode: pinInput }),
      });
      if (res.valid) {
        setPinPromptOpen(false);
        setMode('parent');
      }
    } catch {
      setPinError('Incorrect PIN (Demo PIN is 1234).');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AccessibilityBar
        mode={mode}
        showHome={pauseRequested}
        onHome={() => setPauseRequested(false)}
        onPause={() => setPauseRequested((p) => !p)}
        onOpenParent={handleRequestParentMode}
      />

      <main className="flex-1 pb-12">
        {mode === 'child' && activeChild ? (
          <ChildDashboard
            pauseRequested={pauseRequested}
            onClearPause={() => setPauseRequested(false)}
          />
        ) : (
          <ParentDashboard
            onSwitchToChild={() => {
              setPauseRequested(false);
              setMode('child');
            }}
            onAddChild={() => setAddingChild(true)}
          />
        )}
      </main>

      {pinPromptOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={verifyParentPin}
            className="calm-card max-w-sm w-full p-6 bg-white space-y-4 text-center"
          >
            <div className="w-12 h-12 rounded-2xl bg-pastel-lavender text-purple-800 flex items-center justify-center mx-auto">
              <Shield className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-800">Parent Access Check</h2>
            <p className="text-sm font-semibold text-slate-600">
              Enter your 4-digit Parent PIN to open the Parent Dashboard (Demo PIN: 1234).
            </p>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              autoFocus
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="••••"
              className="w-full text-center text-2xl tracking-[0.5em] py-3 rounded-2xl border border-slate-200 bg-pastel-cream font-extrabold"
            />
            {pinError && <div className="text-xs font-bold text-rose-700">{pinError}</div>}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPinPromptOpen(false)}
                className="calm-button flex-1 bg-slate-100 text-slate-700"
              >
                Cancel
              </button>
              <button type="submit" className="calm-button flex-1 bg-indigo-500 text-white">
                Unlock
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => (
  <AccessibilityProvider>
    <AuthProvider>
      <SmartLearnShell />
    </AuthProvider>
  </AccessibilityProvider>
);

export default App;
