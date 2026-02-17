'use client';

import { useState, useEffect, useCallback } from 'react';
import { BarChart3, Target, TrendingUp, FileText, Crown, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

// Import Components
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import SavedResumes from '@/components/dashboard/SavedResumes';
import SavedReports from '@/components/dashboard/SavedReports';
import SavedCareerPaths from '@/components/dashboard/SavedCareerPaths';
import AnalysisHistory from '@/components/dashboard/AnalysisHistory';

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
    <div className="flex items-center justify-center py-12">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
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
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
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
        <div className="bg-white rounded-2xl p-2 mt-8 border border-gray-200">
          <div className="flex flex-wrap gap-1">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'resumes', label: 'Saved Resumes', icon: FileText },
              { id: 'reports', label: 'Analysis Reports', icon: TrendingUp },
              { id: 'careers', label: 'Career Paths', icon: Target },
              { id: 'history', label: 'History', icon: Crown }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-colors flex-1 min-w-[140px] ${
                    activeTab === tab.id
                      ? 'bg-primary text-white'
                      : 'text-secondary hover:text-primary hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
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
          <div className="mt-8 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl p-6 text-white">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Crown className="w-12 h-12" />
                <div>
                  <h3 className="text-xl font-bold mb-2">Upgrade to Premium</h3>
                  <p className="text-white/90">
                    Unlock unlimited analyses, advanced insights, and priority support
                  </p>
                </div>
              </div>
              <button className="bg-white text-orange-600 px-8 py-3 rounded-lg font-bold hover:bg-gray-100 transition-colors whitespace-nowrap">
                Upgrade Now
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}