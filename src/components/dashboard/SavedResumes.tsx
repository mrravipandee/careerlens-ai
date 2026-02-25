'use client';

import Link from 'next/link';
import { FileText, Download, Share2, Trash2, Eye, Calendar, Star, Upload, Clock, HardDrive, Sparkles } from 'lucide-react';

interface SavedResume {
  id: string;
  name: string;
  uploadDate: string;
  lastAnalyzed: string;
  score: number;
  fileSize: string;
  fileType: string;
  isStarred: boolean;
}

interface SavedResumesProps {
  resumes: SavedResume[];
  onViewResume: (resume: SavedResume) => void;
  onDownloadResume: (resume: SavedResume) => void;
  onShareResume: (resume: SavedResume) => void;
  onDeleteResume: (resume: SavedResume) => void;
  onToggleStar: (resume: SavedResume) => void;
}

const SavedResumes: React.FC<SavedResumesProps> = ({
  resumes,
  onViewResume,
  onDownloadResume,
  onShareResume,
  onDeleteResume,
  onToggleStar
}) => {
  const getScoreConfig = (score: number) => {
    if (score >= 80) return { 
      color: 'text-emerald-600', 
      bg: 'bg-emerald-50', 
      border: 'border-emerald-200',
      gradient: 'from-emerald-500 to-green-500',
      ring: 'ring-emerald-500/20'
    };
    if (score >= 60) return { 
      color: 'text-amber-600', 
      bg: 'bg-amber-50', 
      border: 'border-amber-200',
      gradient: 'from-amber-500 to-yellow-500',
      ring: 'ring-amber-500/20'
    };
    return { 
      color: 'text-red-600', 
      bg: 'bg-red-50', 
      border: 'border-red-200',
      gradient: 'from-red-500 to-rose-500',
      ring: 'ring-red-500/20'
    };
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Saved Resumes</h2>
              <p className="text-sm text-gray-500">{resumes.length} resume{resumes.length !== 1 ? 's' : ''} saved</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {resumes.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center">
              <FileText className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Saved Resumes</h3>
            <p className="text-gray-500 mb-8 max-w-sm mx-auto">Upload and analyze your first resume to unlock AI-powered career insights</p>
            <Link 
              href="/resume-analyzer"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-green-600 text-white px-8 py-4 rounded-xl font-semibold hover:shadow-lg hover:shadow-primary/25 transition-all duration-300 hover:-translate-y-0.5"
            >
              <Upload className="w-5 h-5" />
              Upload Your First Resume
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {resumes.map((resume, index) => {
              const scoreConfig = getScoreConfig(resume.score);
              return (
                <div
                  key={resume.id}
                  className={`group relative overflow-hidden rounded-xl border ${scoreConfig.border} ${scoreConfig.bg} p-5 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  {/* Score Badge - Top Right */}
                  <div className="absolute top-4 right-4">
                    <div className={`relative px-4 py-2 rounded-xl bg-gradient-to-r ${scoreConfig.gradient} text-white font-bold text-lg shadow-lg ring-4 ${scoreConfig.ring}`}>
                      {resume.score}%
                      <span className="text-xs font-medium ml-1 opacity-90">Score</span>
                    </div>
                  </div>

                  {/* Resume Info */}
                  <div className="flex items-start gap-4 pr-24">
                    <button
                      onClick={() => onToggleStar(resume)}
                      className="flex-shrink-0 mt-1 p-1 rounded-lg hover:bg-white/50 transition-colors"
                    >
                      <Star
                        className={`w-5 h-5 transition-all duration-200 ${
                          resume.isStarred
                            ? 'fill-yellow-400 text-yellow-400 drop-shadow-sm'
                            : 'text-gray-400 hover:text-yellow-400'
                        }`}
                      />
                    </button>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 text-lg truncate mb-3">{resume.name}</h3>
                      <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-600">
                        <span className="flex items-center gap-1.5 bg-white/60 px-3 py-1 rounded-full">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          Uploaded {resume.uploadDate}
                        </span>
                        <span className="flex items-center gap-1.5 bg-white/60 px-3 py-1 rounded-full">
                          <Clock className="w-4 h-4 text-gray-400" />
                          Last analyzed {resume.lastAnalyzed}
                        </span>
                        <span className="flex items-center gap-1.5 bg-white/60 px-3 py-1 rounded-full">
                          <HardDrive className="w-4 h-4 text-gray-400" />
                          {resume.fileSize} • {resume.fileType}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/50">
                    <button
                      onClick={() => onViewResume(resume)}
                      className="flex items-center gap-2 px-4 py-2.5 text-gray-700 bg-white hover:bg-gray-50 rounded-lg transition-all duration-200 font-medium shadow-sm hover:shadow"
                    >
                      <Eye className="w-4 h-4" />
                      <span>View</span>
                    </button>
                    <button
                      onClick={() => onDownloadResume(resume)}
                      className="flex items-center gap-2 px-4 py-2.5 text-gray-700 bg-white hover:bg-gray-50 rounded-lg transition-all duration-200 font-medium shadow-sm hover:shadow"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download</span>
                    </button>
                    <button
                      onClick={() => onShareResume(resume)}
                      className="flex items-center gap-2 px-4 py-2.5 text-gray-700 bg-white hover:bg-gray-50 rounded-lg transition-all duration-200 font-medium shadow-sm hover:shadow"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>Share</span>
                    </button>
                    <div className="flex-1" />
                    <button
                      onClick={() => onDeleteResume(resume)}
                      className="flex items-center gap-2 px-4 py-2.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-all duration-200 font-medium"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Upload CTA */}
        {resumes.length > 0 && (
          <div className="mt-6 p-6 bg-gradient-to-r from-primary/5 via-green-50 to-emerald-50 rounded-2xl border border-primary/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary/10 to-transparent rounded-bl-full" />
            <div className="relative flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-green-600 flex items-center justify-center shadow-lg shadow-primary/20">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 mb-0.5">Need to analyze a new resume?</h4>
                  <p className="text-gray-600 text-sm">Upload and get instant AI-powered feedback</p>
                </div>
              </div>
              <Link 
                href="/resume-analyzer"
                className="flex items-center gap-2 bg-gradient-to-r from-primary to-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-primary/25 transition-all duration-300 whitespace-nowrap"
              >
                <Upload className="w-5 h-5" />
                Upload New Resume
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedResumes;