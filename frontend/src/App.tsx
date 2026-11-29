import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  Bot, 
  BarChart2, 
  Menu, 
  X, 
  LogOut, 
  FileText, 
  Plus,
  ShieldCheck
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Sidebar } from './components/Sidebar';
import { DfuLogo } from './components/DfuLogo';
import { LandingLogin } from './pages/LandingLogin';
import { Dashboard } from './pages/Dashboard';
import { PatientsList } from './pages/PatientsList';
import { PatientDetail } from './pages/PatientDetail';
import { NewAssessment } from './pages/NewAssessment';
import { AssessmentsList } from './pages/AssessmentsList';
import { AssessmentDetail } from './pages/AssessmentDetail';
import { ModelIntegrationGuide } from './pages/ModelIntegrationGuide';
import { ChatbotView } from './pages/ChatbotView';
import { NewPatientModal } from './components/NewPatientModal';

const AppContent: React.FC = () => {
  const { doctor, loading, logout } = useAuth();
  
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<number | null>(null);
  const [isNewPatientOpen, setIsNewPatientOpen] = useState<boolean>(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F0EA] flex items-center justify-center text-[#1C1E20]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#F7B955] border-t-[#1C1E20] rounded-md animate-spin" />
          <span className="text-xs font-semibold tracking-wider text-[#6A6E73] uppercase">
            Initializing DFU-AI Clinical Workspace...
          </span>
        </div>
      </div>
    );
  }

  // Not logged in -> Landing page + Doctor / Patient auth
  if (!doctor) {
    return <LandingLogin />;
  }

  const navigateTo = (tab: string, id?: number) => {
    if (tab === 'patient-detail' && id) {
      setSelectedPatientId(id);
      setCurrentTab('patient-detail');
    } else if (tab === 'assessment-detail' && id) {
      setSelectedAssessmentId(id);
      setCurrentTab('assessment-detail');
    } else if (tab === 'new-assessment-for-patient' && id) {
      setSelectedPatientId(id);
      setCurrentTab('new-assessment');
    } else {
      setCurrentTab(tab);
    }
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const mobileNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'new-assessment', label: 'Triage', icon: Calendar },
    { id: 'patients', label: 'Patients', icon: Users },
    { id: 'chats', label: 'Chatbot', icon: Bot },
    { id: 'assessments', label: 'Registry', icon: BarChart2 },
  ];

  return (
    <div className="min-h-screen bg-[#F6F0EA] flex flex-col md:flex-row text-[#25282B] selection:bg-[#F7B955]/30">
      
      {/* Mobile Top Header (Visible only on mobile screens < md) */}
      <header className="md:hidden flex items-center justify-between px-3.5 py-2.5 bg-[#F6F0EA] border-b border-[#E2D9CF] sticky top-0 z-30 shadow-xs">
        <div onClick={() => navigateTo('dashboard')} className="cursor-pointer">
          <DfuLogo size="sm" showSubtitle={false} />
        </div>
        <div className="flex items-center space-x-2">
          <div className="text-right">
            <p className="text-[11px] font-bold text-[#1C1E20] leading-tight truncate max-w-[130px]">
              {doctor?.full_name?.split(',')[0] || 'Dr. Sharma'}
            </p>
            <p className="text-[9px] text-[#13866A] font-semibold flex items-center justify-end gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#13866A]" />
              AIIDC Delhi
            </p>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1.5 rounded-md bg-white border border-[#E2D9CF] text-[#1C1E20] hover:bg-[#EAE2DA] transition-colors"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Menu (Visible when hamburger clicked) */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-xs flex flex-col justify-end">
          <div className="bg-white rounded-t-2xl p-5 border-t border-[#E2D9CF] shadow-xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D9CF]">
              <div className="flex items-center space-x-2">
                <DfuLogo size="sm" />
              </div>
              <button 
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 rounded-full bg-[#FAF7F4] text-[#6A6E73]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5 text-xs">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#6A6E73] px-2 mb-1">
                Quick Actions
              </p>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsNewPatientOpen(true);
                }}
                className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg bg-[#FAF7F4] text-[#1C1E20] font-bold border border-[#E2D9CF]"
              >
                <Plus className="w-4 h-4 text-[#F7B955]" />
                <span>Enroll New Indian Patient</span>
              </button>

              <button
                onClick={() => navigateTo('model-guide')}
                className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-[#505459] hover:bg-[#FAF7F4]"
              >
                <FileText className="w-4 h-4 text-[#7A7E83]" />
                <span>AI Architecture & Model Benchmarks</span>
              </button>
            </div>

            <div className="pt-3 border-t border-[#E2D9CF]">
              <button
                onClick={logout}
                className="w-full flex items-center justify-center space-x-2 py-2.5 bg-red-50 text-red-700 font-bold rounded-lg text-xs"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out of Hospital Workspace</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Left Sidebar (Hidden on mobile < md) */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={(tab) => {
          if (tab === 'new-assessment') {
            setSelectedPatientId(null);
          }
          setCurrentTab(tab);
        }}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen overflow-x-hidden">
        <main className="flex-1 p-3 sm:p-5 lg:p-6 pb-24 md:pb-6">
          
          {currentTab === 'dashboard' && (
            <Dashboard 
              onNavigate={(tab, id) => navigateTo(tab, id)} 
              onOpenNewPatient={() => setIsNewPatientOpen(true)}
            />
          )}

          {currentTab === 'patients' && (
            <PatientsList
              onSelectPatient={(id) => navigateTo('patient-detail', id)}
              onOpenNewPatient={() => setIsNewPatientOpen(true)}
              onNewAssessmentForPatient={(id) => navigateTo('new-assessment-for-patient', id)}
            />
          )}

          {currentTab === 'patient-detail' && selectedPatientId && (
            <PatientDetail
              patientId={selectedPatientId}
              onBack={() => setCurrentTab('patients')}
              onNewAssessment={(id) => navigateTo('new-assessment-for-patient', id)}
              onViewAssessment={(id) => navigateTo('assessment-detail', id)}
            />
          )}

          {currentTab === 'new-assessment' && (
            <NewAssessment
              initialPatientId={selectedPatientId}
              onAssessmentCompleted={(id) => navigateTo('assessment-detail', id)}
            />
          )}

          {currentTab === 'assessments' && (
            <AssessmentsList
              onSelectAssessment={(id) => navigateTo('assessment-detail', id)}
              onNewAssessment={() => {
                setSelectedPatientId(null);
                setCurrentTab('new-assessment');
              }}
            />
          )}

          {currentTab === 'assessment-detail' && selectedAssessmentId && (
            <AssessmentDetail
              assessmentId={selectedAssessmentId}
              onBack={() => setCurrentTab('assessments')}
              onViewPatient={(id) => navigateTo('patient-detail', id)}
            />
          )}

          {currentTab === 'chats' && (
            <ChatbotView />
          )}

          {currentTab === 'model-guide' && (
            <ModelIntegrationGuide />
          )}

        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (Visible only on mobile < md) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#F6F0EA]/95 backdrop-blur-md border-t border-[#E2D9CF] py-1.5 px-2 flex justify-around items-center shadow-lg">
        {mobileNavItems.map(item => {
          const Icon = item.icon;
          const isActive = currentTab === item.id || 
            (item.id === 'patients' && currentTab === 'patient-detail') || 
            (item.id === 'assessments' && currentTab === 'assessment-detail');

          return (
            <button
              key={item.id}
              onClick={() => navigateTo(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[10px] font-semibold transition-all ${
                isActive
                  ? 'text-[#1C1E20] font-bold'
                  : 'text-[#6A6E73] hover:text-[#1C1E20]'
              }`}
            >
              <div className={`p-1 rounded-md transition-colors ${isActive ? 'bg-[#F7B955]/30' : ''}`}>
                <Icon className={`w-5 h-5 ${isActive ? 'text-[#1C1E20]' : 'text-[#7A7E83]'}`} />
              </div>
              <span className="mt-0.5 leading-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Global New Patient Registration Modal */}
      <NewPatientModal
        isOpen={isNewPatientOpen}
        onClose={() => setIsNewPatientOpen(false)}
        onPatientCreated={(newPatient) => {
          navigateTo('patient-detail', newPatient.id);
        }}
      />

    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
