'use client';

import Link from 'next/link';
import { FileText, Download, Share2, BarChart3, Calendar, Eye, Trash2, Target, Briefcase, Zap, TrendingUp, Sparkles } from 'lucide-react';

interface AnalysisReport {
  id: string;
  title: string;
  resumeName: string;
  createdAt: string;
  score: number;
  type: 'resume' | 'career' | 'job-match';
  insights: string[];
  downloadUrl: string;
}

interface SavedReportsProps {
  reports: AnalysisReport[];
  onViewReport: (report: AnalysisReport) => void;
  onDownloadReport: (report: AnalysisReport) => void;
  onShareReport: (report: AnalysisReport) => void;
  onDeleteReport: (report: AnalysisReport) => void;
}

const SavedReports: React.FC<SavedReportsProps> = ({
  reports,
  onViewReport,
  onDownloadReport,
  onShareReport,
  onDeleteReport
}) => {
  const getTypeConfig = (type: string) => {
    switch (type) {
      case 'resume': 
        return { 
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          badgeBg: 'bg-gradient-to-r from-blue-500 to-blue-600',
          icon: FileText,
          label: 'Resume Analysis',
          accentColor: 'text-blue-600'
        };
      case 'career': 
        return { 
          bg: 'bg-purple-50',
          border: 'border-purple-200',
          badgeBg: 'bg-gradient-to-r from-purple-500 to-purple-600',
          icon: Target,
          label: 'Career Path',
          accentColor: 'text-purple-600'
        };
      case 'job-match': 
        return { 
          bg: 'bg-emerald-50',
          border: 'border-emerald-200',
          badgeBg: 'bg-gradient-to-r from-emerald-500 to-green-600',
          icon: Briefcase,
          label: 'Job Match',
          accentColor: 'text-emerald-600'
        };
      default: 
        return { 
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          badgeBg: 'bg-gradient-to-r from-gray-500 to-gray-600',
          icon: BarChart3,
          label: 'Analysis',
          accentColor: 'text-gray-600'
        };
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'from-emerald-500 to-green-500';
    if (score >= 60) return 'from-amber-500 to-yellow-500';
    return 'from-red-500 to-rose-500';
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Saved Reports</h2>
              <p className="text-sm text-gray-500">{reports.length} report{reports.length !== 1 ? 's' : ''} generated</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {reports.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center">
              <BarChart3 className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Analysis Reports</h3>
            <p className="text-gray-500 mb-8 max-w-sm mx-auto">Generate your first analysis report to unlock detailed career insights</p>
            <Link 
              href="/resume-analyzer"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white px-8 py-4 rounded-xl font-semibold hover:shadow-lg hover:shadow-purple-500/25 transition-all duration-300 hover:-translate-y-0.5"
            >
              <Zap className="w-5 h-5" />
              Generate Your First Report
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5">
            {reports.map((report, index) => {
              const typeConfig = getTypeConfig(report.type);
              const TypeIcon = typeConfig.icon;
              return (
                <div
                  key={report.id}
                  className={`group relative overflow-hidden rounded-2xl border ${typeConfig.border} ${typeConfig.bg} p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  {/* Type Badge - Top Right */}
                  <div className="absolute top-4 right-4">
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${typeConfig.badgeBg} text-white text-sm font-medium shadow-lg`}>
                      <TypeIcon className="w-4 h-4" />
                      {typeConfig.label}
                    </div>
                  </div>

                  {/* Header */}
                  <div className="flex items-start gap-4 mb-5 pr-32">
                    <div className={`w-14 h-14 rounded-xl ${typeConfig.badgeBg} flex items-center justify-center shadow-lg flex-shrink-0`}>
                      <TypeIcon className="w-7 h-7 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-gray-900 text-lg truncate mb-1">{report.title}</h3>
                      <p className="text-gray-600 text-sm truncate">Based on: {report.resumeName}</p>
                    </div>
                  </div>

                  {/* Score and Date Row */}
                  <div className="flex items-center justify-between mb-5 bg-white/60 rounded-xl p-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-14 h-14 rounded-xl bg-gradient-to-r ${getScoreColor(report.score)} flex items-center justify-center shadow-lg`}>
                          <span className="text-white font-bold text-lg">{report.score}%</span>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">Match Score</div>
                          <div className="w-24 h-2 bg-gray-200 rounded-full mt-1">
                            <div 
                              className={`h-2 rounded-full bg-gradient-to-r ${getScoreColor(report.score)}`}
                              style={{ width: `${report.score}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500 text-sm bg-white px-3 py-2 rounded-lg">
                      <Calendar className="w-4 h-4" />
                      {report.createdAt}
                    </div>
                  </div>

                  {/* Key Insights */}
                  <div className="mb-5">
                    <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      Key Insights
                    </h4>
                    <div className="space-y-2">
                      {report.insights.slice(0, 2).map((insight, idx) => (
                        <div key={idx} className="flex items-start gap-3 bg-white/60 rounded-lg px-3 py-2">
                          <div className={`w-1.5 h-1.5 ${typeConfig.badgeBg} rounded-full mt-2 flex-shrink-0`}></div>
                          <span className="text-sm text-gray-700 line-clamp-1">{insight}</span>
                        </div>
                      ))}
                      {report.insights.length > 2 && (
                        <div className={`text-sm font-medium ${typeConfig.accentColor} pl-5`}>
                          +{report.insights.length - 2} more insights
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-4 border-t border-white/50">
                    <button
                      onClick={() => onViewReport(report)}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 text-gray-700 bg-white hover:bg-gray-50 rounded-lg transition-all duration-200 font-medium shadow-sm hover:shadow flex-1"
                    >
                      <Eye className="w-4 h-4" />
                      View
                    </button>
                    <button
                      onClick={() => onDownloadReport(report)}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 text-gray-700 bg-white hover:bg-gray-50 rounded-lg transition-all duration-200 font-medium shadow-sm hover:shadow flex-1"
                    >
                      <Download className="w-4 h-4" />
                      PDF
                    </button>
                    <button
                      onClick={() => onShareReport(report)}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 text-gray-700 bg-white hover:bg-gray-50 rounded-lg transition-all duration-200 font-medium shadow-sm hover:shadow flex-1"
                    >
                      <Share2 className="w-4 h-4" />
                      Share
                    </button>
                    <button
                      onClick={() => onDeleteReport(report)}
                      className="p-2.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-all duration-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Generate New Report CTA */}
        {reports.length > 0 && (
          <div className="mt-6 relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-600 p-6 text-white shadow-xl">
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl transform translate-x-10 -translate-y-10" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full blur-2xl transform -translate-x-10 translate-y-10" />
            <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="font-bold mb-0.5">Ready for a new analysis?</h4>
                  <p className="text-white/80 text-sm">Generate updated insights with your latest resume</p>
                </div>
              </div>
              <Link 
                href="/resume-analyzer"
                className="flex items-center justify-center gap-2 bg-white text-purple-600 px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-all duration-200 whitespace-nowrap shadow-lg hover:shadow-xl"
              >
                <Zap className="w-5 h-5" />
                Create New Report
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedReports;