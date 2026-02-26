'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { BarChart3, Target, TrendingUp, FileText, Crown, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

// Import Components
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import SavedResumes from '@/components/dashboard/SavedResumes';
import SavedReports from '@/components/dashboard/SavedReports';
import SavedCareerPaths from '@/components/dashboard/SavedCareerPaths';
import AnalysisHistory from '@/components/dashboard/AnalysisHistory';
import AIAssistant from '@/components/AIAssistant';

// Types for API responses
interface DashboardStats {
  totalResumes: number;
  totalReports: number;
  totalCareerPaths: number;
  averageMatchScore: number;
  recentActivity: number;
}

interface APIResume {
  id: string;
  fileName: string;
  uploadedAt: string;
  uploadedAtFormatted: string;
  atsScore: number;
  size: string;
  fileType: string;
  isStarred: boolean;
}

interface APIReport {
  id: string;
  title: string;
  description: string;
  matchPercentage: number;
  category: string;
  createdAt: string;
  createdAtFormatted: string;
  skills: string[];
}

interface APIHistoryItem {
  id: string;
  type: 'resume' | 'report' | 'analysis';
  title: string;
  description: string;
  timestamp: string;
  timestampFormatted: string;
  score?: number;
}

interface UserData {
  _id: string;
  name: string;
  email: string;
  plan: 'free' | 'premium';
  resumesUploaded: number;
}

// Transform API data to component formats
const transformResumes = (apiResumes: APIResume[]) => {
  return apiResumes.map(r => ({
    id: r.id,
    name: r.fileName,
    uploadDate: r.uploadedAtFormatted,
    lastAnalyzed: r.uploadedAtFormatted,
    score: r.atsScore,
    fileSize: r.size,
    fileType: r.fileType,
    isStarred: r.isStarred
  }));
};

const transformReports = (apiReports: APIReport[]) => {
  return apiReports.map(r => ({
    id: r.id,
    title: r.title,
    resumeName: r.description || 'N/A',
    createdAt: r.createdAtFormatted,
    score: r.matchPercentage,
    type: (r.category === 'Career Path' ? 'career' : r.category === 'Job Match' ? 'job-match' : 'resume') as 'resume' | 'career' | 'job-match',
    insights: r.skills.slice(0, 4),
    downloadUrl: '#'
  }));
};

const transformHistory = (apiHistory: APIHistoryItem[]) => {
  return apiHistory.map(h => ({
    id: h.id,
    type: (h.type === 'analysis' ? 'resume' : h.type) as 'resume' | 'career' | 'job-match',
    title: h.title,
    date: h.timestampFormatted,
    duration: 'N/A',
    score: h.score,
    insights: 0,
    status: 'completed' as const
  }));
};

// Empty arrays for career paths (fetched from analysis)
const emptyCareerPaths: {
  id: string;
  title: string;
  match: number;
  industry: string;
  timeline: string;
  salary: string;
  locations: string[];
  skills: string[];
  progress: number;
  lastUpdated: string;
}[] = [];

export default function DashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'resumes' | 'reports' | 'careers' | 'history'>('overview');
  
  // Loading states
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingResumes, setIsLoadingResumes] = useState(true);
  const [isLoadingReports, setIsLoadingReports] = useState(true);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  
  // User data
  const [userData, setUserData] = useState<UserData | null>(null);
  
  // Dashboard data
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [resumes, setResumes] = useState<ReturnType<typeof transformResumes>>([]);
  const [reports, setReports] = useState<ReturnType<typeof transformReports>>([]);
  const [history, setHistory] = useState<ReturnType<typeof transformHistory>>([]);
  const [careerPaths, setCareerPaths] = useState(emptyCareerPaths);

  // Fetch user data
  const fetchUserData = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      if (!res.ok) {
        router.push('/login');
        return;
      }
      const data = await res.json();
      if (data.success && data.user) {
        setUserData(data.user);
      } else {
        router.push('/login');
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      router.push('/login');
    }
  }, [router]);

  // Fetch dashboard stats
  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard/overview', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setStats(data.data);
        }
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch resumes
  const fetchResumes = useCallback(async () => {
    setIsLoadingResumes(true);
    try {
      const res = await fetch('/api/dashboard/resumes', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setResumes(transformResumes(data.data));
        }
      }
    } catch (error) {
      console.error('Error fetching resumes:', error);
    } finally {
      setIsLoadingResumes(false);
    }
  }, []);

  // Fetch reports
  const fetchReports = useCallback(async () => {
    setIsLoadingReports(true);
    try {
      const res = await fetch('/api/dashboard/reports', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setReports(transformReports(data.data));
        }
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setIsLoadingReports(false);
    }
  }, []);

  // Fetch history
  const fetchHistory = useCallback(async () => {
    setIsLoadingHistory(true);
    try {
      const res = await fetch('/api/dashboard/history', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setHistory(transformHistory(data.data));
        }
      }
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  // Initial data fetch
  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  // Sync and fetch data when user is loaded
  useEffect(() => {
    if (userData) {
      // Sync existing analysis data to Resume and CareerReport models
      const syncAndFetch = async () => {
        try {
          // First sync any existing analyses
          await fetch('/api/dashboard/sync', { 
            method: 'POST',
            credentials: 'include' 
          });
        } catch (error) {
          console.error('Sync error:', error);
        }
        // Then fetch all data
        fetchStats();
        fetchResumes();
        fetchReports();
        fetchHistory();
      };
      syncAndFetch();
    }
  }, [userData, fetchStats, fetchResumes, fetchReports, fetchHistory]);

  // Event handlers
  const handleViewResume = (resume: (typeof resumes)[0]) => {
    console.log('View resume:', resume);
  };

  const handleDownloadResume = (resume: (typeof resumes)[0]) => {
    console.log('Download resume:', resume);
  };

  const handleShareResume = (resume: (typeof resumes)[0]) => {
    console.log('Share resume:', resume);
  };

  const handleDeleteResume = async (resume: (typeof resumes)[0]) => {
    try {
      const res = await fetch(`/api/dashboard/resumes?id=${resume.id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (res.ok) {
        setResumes(prev => prev.filter(r => r.id !== resume.id));
        fetchStats(); // Refresh stats
      }
    } catch (error) {
      console.error('Error deleting resume:', error);
    }
  };

  const handleToggleStar = async (resume: (typeof resumes)[0]) => {
    try {
      const res = await fetch('/api/dashboard/resumes', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: resume.id, isStarred: !resume.isStarred }),
        credentials: 'include'
      });
      if (res.ok) {
        setResumes(prev => prev.map(r => 
          r.id === resume.id ? { ...r, isStarred: !r.isStarred } : r
        ));
      }
    } catch (error) {
      console.error('Error toggling star:', error);
    }
  };

  const handleViewReport = (report: (typeof reports)[0]) => {
    console.log('View report:', report);
  };

  const handleDownloadReport = (report: (typeof reports)[0]) => {
    console.log('Download report:', report);
  };

  const handleShareReport = (report: (typeof reports)[0]) => {
    console.log('Share report:', report);
  };

  const handleDeleteReport = async (report: (typeof reports)[0]) => {
    try {
      const res = await fetch(`/api/dashboard/reports?id=${report.id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (res.ok) {
        setReports(prev => prev.filter(r => r.id !== report.id));
        fetchStats(); // Refresh stats
      }
    } catch (error) {
      console.error('Error deleting report:', error);
    }
  };

  const handleViewPath = (path: (typeof careerPaths)[0]) => {
    console.log('View path:', path);
  };

  const handleDownloadPath = (path: (typeof careerPaths)[0]) => {
    console.log('Download path:', path);
  };

  const handleSharePath = (path: (typeof careerPaths)[0]) => {
    console.log('Share path:', path);
  };

  const handleDeletePath = (path: (typeof careerPaths)[0]) => {
    setCareerPaths(prev => prev.filter(p => p.id !== path.id));
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleViewAnalysis = (analysis: any) => {
    console.log('View analysis:', analysis);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleDownloadAnalysis = (analysis: any) => {
    console.log('Download analysis:', analysis);
  };

  // Loading component
  const LoadingSpinner = () => (
    <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-gray-100">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-gray-200 rounded-full"></div>
        <div className="absolute top-0 left-0 w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
      <p className="mt-4 text-gray-500 font-medium">Loading...</p>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {isLoadingResumes ? <LoadingSpinner /> : (
              <SavedResumes
                resumes={resumes.slice(0, 2)}
                onViewResume={handleViewResume}
                onDownloadResume={handleDownloadResume}
                onShareResume={handleShareResume}
                onDeleteResume={handleDeleteResume}
                onToggleStar={handleToggleStar}
              />
            )}
            {isLoadingReports ? <LoadingSpinner /> : (
              <SavedReports
                reports={reports.slice(0, 2)}
                onViewReport={handleViewReport}
                onDownloadReport={handleDownloadReport}
                onShareReport={handleShareReport}
                onDeleteReport={handleDeleteReport}
              />
            )}
            <div className="xl:col-span-2">
              {isLoadingHistory ? <LoadingSpinner /> : (
                <AnalysisHistory
                  history={history.slice(0, 5)}
                  onViewAnalysis={handleViewAnalysis}
                  onDownloadAnalysis={handleDownloadAnalysis}
                />
              )}
            </div>
          </div>
        );
      
      case 'resumes':
        return isLoadingResumes ? <LoadingSpinner /> : (
          <SavedResumes
            resumes={resumes}
            onViewResume={handleViewResume}
            onDownloadResume={handleDownloadResume}
            onShareResume={handleShareResume}
            onDeleteResume={handleDeleteResume}
            onToggleStar={handleToggleStar}
          />
        );
      
      case 'reports':
        return isLoadingReports ? <LoadingSpinner /> : (
          <SavedReports
            reports={reports}
            onViewReport={handleViewReport}
            onDownloadReport={handleDownloadReport}
            onShareReport={handleShareReport}
            onDeleteReport={handleDeleteReport}
          />
        );
      
      case 'careers':
        return (
          <SavedCareerPaths
            careerPaths={careerPaths}
            onViewPath={handleViewPath}
            onDownloadPath={handleDownloadPath}
            onSharePath={handleSharePath}
            onDeletePath={handleDeletePath}
          />
        );
      
      case 'history':
        return isLoadingHistory ? <LoadingSpinner /> : (
          <AnalysisHistory
            history={history}
            onViewAnalysis={handleViewAnalysis}
            onDownloadAnalysis={handleDownloadAnalysis}
          />
        );
      
      default:
        return null;
    }
  };

  // Show loading while user data is being fetched
  if (!userData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative inline-block">
            <div className="w-20 h-20 border-4 border-gray-200 rounded-full"></div>
            <div className="absolute top-0 left-0 w-20 h-20 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="mt-6 text-gray-600 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <DashboardHeader
          userName={userData.name}
          userPlan={userData.plan}
          analysisCount={userData.resumesUploaded}
          stats={stats || undefined}
          isLoading={isLoading}
        />

        {/* Navigation Tabs */}
        <div className="bg-white rounded-2xl p-2 mt-8 border border-gray-100 shadow-sm">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3, color: 'from-blue-500 to-blue-600' },
              { id: 'resumes', label: 'Saved Resumes', icon: FileText, color: 'from-emerald-500 to-green-600' },
              { id: 'reports', label: 'Analysis Reports', icon: TrendingUp, color: 'from-purple-500 to-purple-600' },
              { id: 'careers', label: 'Career Paths', icon: Target, color: 'from-amber-500 to-orange-500' },
              { id: 'history', label: 'History', icon: Crown, color: 'from-pink-500 to-rose-500' }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex items-center gap-2.5 px-5 py-3.5 rounded-xl text-sm font-semibold transition-all duration-300 flex-1 min-w-[150px] justify-center ${
                    isActive
                      ? `bg-gradient-to-r ${tab.color} text-white shadow-lg`
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'animate-pulse' : ''}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <div className="mt-8">
          {renderTabContent()}
        </div>

        {/* Premium Upgrade Banner (for free users) */}
        {userData.plan === 'free' && (
          <div className="mt-8 relative overflow-hidden bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 rounded-3xl p-8 text-white shadow-2xl">
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2" />
            </div>
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                  <Crown className="w-9 h-9" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold mb-2">Upgrade to Premium</h3>
                  <p className="text-white/90 max-w-md">
                    Unlock unlimited analyses, advanced AI insights, priority support, and exclusive career resources
                  </p>
                </div>
              </div>
              <button className="bg-white text-orange-600 px-8 py-4 rounded-xl font-bold hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-xl whitespace-nowrap hover:-translate-y-0.5">
                Upgrade Now
              </button>
            </div>
          </div>
        )}
      </div>

      {/* AI Assistant */}
      <AIAssistant 
        userName={userData.name}
        resumeData={resumes.length > 0 ? {
          fileName: resumes[0].name,
          atsScore: resumes[0].score,
          targetJobRole: reports.length > 0 ? reports[0].title : undefined,
          skillsFound: reports.length > 0 ? reports[0].insights : [],
        } : undefined}
      />
    </div>
  );
}