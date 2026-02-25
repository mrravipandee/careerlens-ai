'use client';

import { Calendar, BarChart3, FileText, Target, TrendingUp, Download, Eye, Clock, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

interface AnalysisHistoryItem {
  id: string;
  type: 'resume' | 'career' | 'job-match';
  title: string;
  date: string;
  duration: string;
  score?: number;
  insights: number;
  status: 'completed' | 'processing' | 'failed';
}

interface AnalysisHistoryProps {
  history: AnalysisHistoryItem[];
  onViewAnalysis: (analysis: AnalysisHistoryItem) => void;
  onDownloadAnalysis: (analysis: AnalysisHistoryItem) => void;
}

const AnalysisHistory: React.FC<AnalysisHistoryProps> = ({
  history,
  onViewAnalysis,
  onDownloadAnalysis
}) => {
  const getTypeConfig = (type: string) => {
    switch (type) {
      case 'resume': return { 
        icon: FileText, 
        gradient: 'from-blue-500 to-blue-600',
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        text: 'text-blue-600',
        label: 'Resume'
      };
      case 'career': return { 
        icon: Target, 
        gradient: 'from-purple-500 to-purple-600',
        bg: 'bg-purple-50',
        border: 'border-purple-200',
        text: 'text-purple-600',
        label: 'Career'
      };
      case 'job-match': return { 
        icon: TrendingUp, 
        gradient: 'from-emerald-500 to-green-600',
        bg: 'bg-emerald-50',
        border: 'border-emerald-200',
        text: 'text-emerald-600',
        label: 'Job Match'
      };
      default: return { 
        icon: BarChart3, 
        gradient: 'from-gray-500 to-gray-600',
        bg: 'bg-gray-50',
        border: 'border-gray-200',
        text: 'text-gray-600',
        label: 'Analysis'
      };
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'completed': return { 
        icon: CheckCircle2, 
        bg: 'bg-emerald-100', 
        text: 'text-emerald-700',
        label: 'Completed'
      };
      case 'processing': return { 
        icon: Loader2, 
        bg: 'bg-amber-100', 
        text: 'text-amber-700',
        label: 'Processing'
      };
      case 'failed': return { 
        icon: AlertCircle, 
        bg: 'bg-red-100', 
        text: 'text-red-700',
        label: 'Failed'
      };
      default: return { 
        icon: Clock, 
        bg: 'bg-gray-100', 
        text: 'text-gray-700',
        label: 'Unknown'
      };
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-lg shadow-pink-500/20">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Analysis History</h2>
              <p className="text-sm text-gray-500">{history.length} total analyses</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {history.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center">
              <Clock className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Analysis History</h3>
            <p className="text-gray-500 max-w-sm mx-auto">Your analysis history will appear here once you start analyzing resumes</p>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((analysis, index) => {
              const typeConfig = getTypeConfig(analysis.type);
              const statusConfig = getStatusConfig(analysis.status);
              const TypeIcon = typeConfig.icon;
              const StatusIcon = statusConfig.icon;
              
              return (
                <div
                  key={analysis.id}
                  className={`group relative flex items-center gap-4 p-4 rounded-xl border ${typeConfig.border} ${typeConfig.bg} hover:shadow-md transition-all duration-300`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Icon */}
                  <div className={`flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${typeConfig.gradient} flex items-center justify-center shadow-lg`}>
                    <TypeIcon className="w-6 h-6 text-white" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                      <h3 className="font-bold text-gray-900 truncate">{analysis.title}</h3>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${typeConfig.gradient} text-white`}>
                          {typeConfig.label}
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${statusConfig.bg} ${statusConfig.text}`}>
                          <StatusIcon className={`w-3 h-3 ${analysis.status === 'processing' ? 'animate-spin' : ''}`} />
                          {statusConfig.label}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                      <span className="flex items-center gap-1.5 bg-white/60 px-2.5 py-1 rounded-full">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {analysis.date}
                      </span>
                      {analysis.score && (
                        <span className={`font-semibold ${typeConfig.text} bg-white/60 px-2.5 py-1 rounded-full`}>
                          {analysis.score}% Score
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {analysis.status === 'completed' && (
                      <>
                        <button
                          onClick={() => onViewAnalysis(analysis)}
                          className="p-2.5 text-gray-600 bg-white hover:bg-gray-50 rounded-lg transition-all duration-200 shadow-sm hover:shadow"
                          title="View Analysis"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDownloadAnalysis(analysis)}
                          className="p-2.5 text-gray-600 bg-white hover:bg-gray-50 rounded-lg transition-all duration-200 shadow-sm hover:shadow"
                          title="Download Report"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* History Stats */}
        {history.length > 0 && (
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-gray-100">
            <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-xl border border-blue-100">
              <div className="text-2xl font-bold text-blue-600">
                {history.filter(a => a.type === 'resume').length}
              </div>
              <div className="text-sm text-blue-700 font-medium">Resume Analyses</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-xl border border-purple-100">
              <div className="text-2xl font-bold text-purple-600">
                {history.filter(a => a.type === 'career').length}
              </div>
              <div className="text-sm text-purple-700 font-medium">Career Analyses</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-emerald-50 to-green-100/50 rounded-xl border border-emerald-100">
              <div className="text-2xl font-bold text-emerald-600">
                {history.filter(a => a.type === 'job-match').length}
              </div>
              <div className="text-sm text-emerald-700 font-medium">Job Matches</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-amber-50 to-orange-100/50 rounded-xl border border-amber-100">
              <div className="text-2xl font-bold text-amber-600">
                {history.filter(a => a.status === 'completed').length}
              </div>
              <div className="text-sm text-amber-700 font-medium">Completed</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalysisHistory;