'use client';

import { Crown, User, Settings, Bell, FileText, BarChart3, Target, TrendingUp, Sparkles, Plus } from 'lucide-react';
import Link from 'next/link';

interface DashboardStats {
  totalResumes: number;
  totalReports: number;
  totalCareerPaths: number;
  averageMatchScore: number;
}

interface DashboardHeaderProps {
  userName: string;
  userPlan: 'free' | 'premium';
  analysisCount: number;
  stats?: DashboardStats;
  isLoading?: boolean;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  userName,
  userPlan,
  analysisCount,
  stats,
  isLoading = false
}) => {
  const StatCard = ({ 
    icon: Icon, 
    value, 
    label, 
    gradient,
    suffix = ''
  }: { 
    icon: React.ElementType; 
    value: number; 
    label: string; 
    gradient: string;
    suffix?: string;
  }) => {
    if (isLoading) {
      return (
        <div className="relative overflow-hidden bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="animate-pulse">
            <div className="h-10 w-10 bg-gray-200 rounded-xl mb-3" />
            <div className="h-8 w-16 bg-gray-200 rounded mb-2" />
            <div className="h-4 w-24 bg-gray-200 rounded" />
          </div>
        </div>
      );
    }
    
    return (
      <div className="group relative overflow-hidden bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-lg hover:border-primary/20 transition-all duration-300 hover:-translate-y-1">
        <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${gradient}`} />
        <div className="relative z-10">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${gradient} shadow-lg`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-1">
            {value}{suffix}
          </div>
          <div className="text-sm text-gray-500 font-medium">{label}</div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-green-700 rounded-3xl p-8 text-white shadow-2xl">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2" />
        </div>
        
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* User Info */}
          <div className="flex items-center gap-5">
            <div className="relative">
              <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-white text-2xl font-bold border-2 border-white/30 shadow-lg">
                {userName.split(' ').map(n => n[0]).join('').toUpperCase()}
              </div>
              {userPlan === 'premium' && (
                <div className="absolute -top-2 -right-2 w-7 h-7 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full flex items-center justify-center shadow-lg">
                  <Crown className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold">Welcome back, {userName}!</h1>
                <Sparkles className="w-6 h-6 text-yellow-300 animate-pulse" />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold backdrop-blur-sm ${
                  userPlan === 'premium'
                    ? 'bg-gradient-to-r from-yellow-400/30 to-amber-500/30 text-yellow-100 border border-yellow-400/50'
                    : 'bg-white/20 text-white border border-white/30'
                }`}>
                  {userPlan === 'premium' ? (
                    <>
                      <Crown className="w-4 h-4" />
                      Premium Member
                    </>
                  ) : (
                    <>
                      <User className="w-4 h-4" />
                      Free Account
                    </>
                  )}
                </span>
                <span className="text-white/80 text-sm flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  {analysisCount} analyses performed
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button className="relative p-3 bg-white/10 backdrop-blur-sm hover:bg-white/20 rounded-xl transition-all duration-200 border border-white/20">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <button className="p-3 bg-white/10 backdrop-blur-sm hover:bg-white/20 rounded-xl transition-all duration-200 border border-white/20">
              <Settings className="w-5 h-5" />
            </button>
            <Link 
              href="/resume-analyzer"
              className="flex items-center gap-2 px-5 py-3 bg-white text-primary rounded-xl font-semibold hover:bg-gray-100 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <Plus className="w-5 h-5" />
              New Analysis
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          icon={FileText}
          value={stats?.totalResumes ?? 0}
          label="Saved Resumes"
          gradient="bg-gradient-to-br from-blue-500 to-blue-600"
        />
        <StatCard 
          icon={BarChart3}
          value={stats?.totalReports ?? 0}
          label="Career Reports"
          gradient="bg-gradient-to-br from-purple-500 to-purple-600"
        />
        <StatCard 
          icon={Target}
          value={stats?.totalCareerPaths ?? 0}
          label="Career Paths"
          gradient="bg-gradient-to-br from-amber-500 to-orange-500"
        />
        <StatCard 
          icon={TrendingUp}
          value={stats?.averageMatchScore ?? 0}
          label="Avg. Match Score"
          gradient="bg-gradient-to-br from-emerald-500 to-green-600"
          suffix="%"
        />
      </div>
    </div>
  );
};

export default DashboardHeader;