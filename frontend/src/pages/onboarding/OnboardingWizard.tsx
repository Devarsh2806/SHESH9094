import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { login } from '../../store/authSlice';
import type { RootState } from '../../store';
import type { User, OnboardingData } from '../../types';
import { api } from '../../api/client';
import toast from 'react-hot-toast';

// Steps
import RoleSelection from './steps/RoleSelection';
import GoalSetting from './steps/GoalSetting';
import ThemeSelection from './steps/ThemeSelection';
import InterestMap from './steps/InterestMap';
import LanguagePreference from './steps/LanguagePreference';
import ExamSelection from './steps/ExamSelection';
import RegionalFocus from './steps/RegionalFocus';
import WorkspaceScaffold from './steps/WorkspaceScaffold';

export default function OnboardingWizard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((s: RootState) => s.auth);

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<OnboardingData>({
    role: '',
    goal: '',
    interests: [],
    language: 'English',
    exam: '',
    country: 'India',
    state: '',
    theme: 'diamond'
  });

  const nextStep = (data: Partial<OnboardingData>) => {
    setFormData(prev => ({ ...prev, ...data }));
    setStep(prev => prev + 1);
  };

  const prevStep = () => {
    setStep(prev => prev - 1);
  };

  const handleComplete = async () => {
    try {
      const data = await api.auth.onboarding(formData);
      if (user && data.user) {
        dispatch(login({
          user: { ...user, ...data.user } as User,
          token: localStorage.getItem('token') || ''
        }));
      }
      toast.success("Intelligence Matrix Synchronized.");
      navigate('/dashboard');
    } catch {
      toast.error("Calibration failed.");
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1: return <RoleSelection onNext={nextStep} onBack={prevStep} data={formData} />;
      case 2: return <GoalSetting onNext={nextStep} onBack={prevStep} data={formData} />;
      case 3: return <InterestMap onNext={nextStep} onBack={prevStep} data={formData} />;
      case 4: return <LanguagePreference onNext={nextStep} onBack={prevStep} data={formData} />;
      case 5: return <ExamSelection onNext={nextStep} onBack={prevStep} data={formData} />;
      case 6: return <RegionalFocus onNext={nextStep} onBack={prevStep} data={formData} />;
      case 7: return <ThemeSelection onNext={nextStep} onBack={prevStep} data={formData} />;
      case 8: return <WorkspaceScaffold onNext={handleComplete} onBack={prevStep} data={formData} />;
      default: return <RoleSelection onNext={nextStep} onBack={prevStep} data={formData} />;
    }
  };

  return (
    <div className="min-h-screen bg-[hsl(var(--bg-base))] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-purple-500/10 blur-[120px] rounded-full" />
      </div>

      <div className="w-full max-w-2xl relative">
        <div className="glass-card p-8 md:p-12">
          {/* Progress bar */}
          <div className="flex gap-2 mb-12">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div
                key={i}
                className={`flex-1 h-1.5 rounded-full transition-all duration-500 ${step >= i ? 'bg-[hsl(var(--clr-primary))]' : 'bg-[hsl(var(--bg-elevated))]'}`}
              />
            ))}
          </div>

          {renderStep()}
        </div>
      </div>
    </div>
  );
}
