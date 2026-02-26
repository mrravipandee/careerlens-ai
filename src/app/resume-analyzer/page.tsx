// app/resume-analyzer/page.tsx
'use client';

import { useState, useMemo } from 'react';
import { Download, RotateCcw, Zap, Target, TrendingUp, AlertCircle, BookmarkCheck } from 'lucide-react';

// Import Components
import UploadBox from '@/components/resume-analyzer/UploadBox';
import ResumeParsingLoader from '@/components/resume-analyzer/ResumeParsingLoader';
import ScoreCard from '@/components/resume-analyzer/ScoreCard';
import ATSScore from '@/components/resume-analyzer/ATSScore';
import KeywordMatch from '@/components/resume-analyzer/KeywordMatch';
import ResumeStrengths from '@/components/resume-analyzer/ResumeStrengths';
import ImprovementSuggestions from '@/components/resume-analyzer/ImprovementSuggestions';
import JobRoleMatch from '@/components/resume-analyzer/JobRoleMatch';
import CourseRecommendations from '@/components/resume-analyzer/CourseRecommendations';
import CareerGapAnalysis from '@/components/resume-analyzer/CareerGapAnalysis';
import AIAssistant from '@/components/AIAssistant';

// Import types and API helper
import { analyzeResume, transformAnalysisData, TransformedAnalysisData } from '@/types/resumeAnalysis';

// Analysis data interface for component state - use the transformed type
type AnalysisData = TransformedAnalysisData;

export default function ResumeAnalyzerPage() {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [targetJobRole, setTargetJobRole] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisComplete, setIsAnalysisComplete] = useState(false);
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (file: File) => {
    if (file && file.type === 'application/pdf') {
      setUploadedFile(file);
      setError(null);
    } else {
      alert('Please upload a PDF file');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  };

  const handleTryAnother = () => {
    setUploadedFile(null);
    setIsAnalysisComplete(false);
    setIsAnalyzing(false);
    setAnalysisData(null);
    setError(null);
    setTargetJobRole('');
  };

  const handleDownloadReport = () => {
    // In real app, generate and download PDF
    alert('Downloading your comprehensive resume analysis report...');
  };

  const handleAnalyzeResume = async () => {
    if (!uploadedFile || isAnalyzing || analysisComplete) return;
    
    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await analyzeResume(uploadedFile, targetJobRole || undefined);
      const transformedData = transformAnalysisData(response.data, response.analysisId);
      setAnalysisData(transformedData);
      setIsAnalysisComplete(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze resume');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Prepare resume data for AI Assistant
  const resumeDataForAssistant = useMemo(() => {
    if (!analysisData) return undefined;
    return {
      fileName: uploadedFile?.name,
      atsScore: analysisData.atsScore,
      skillsFound: analysisData.keywordMatches?.filter(k => k.found).map(k => k.keyword) || [],
      missingSkills: analysisData.keywordMatches?.filter(k => !k.found).map(k => k.keyword) || [],
      experienceYears: analysisData.experienceYears,
      education: analysisData.education,
      targetJobRole: analysisData.targetJobRole,
      strengths: analysisData.strengths?.map(s => s.title) || [],
      improvements: analysisData.improvements?.map(i => i.suggestion) || [],
      jobMatches: analysisData.jobMatches?.map(j => ({ title: j.role, match: j.match })) || [],
    };
  }, [analysisData, uploadedFile]);

  // Upload State
  if (!uploadedFile && !isAnalyzing && !analysisComplete) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-primary mb-4">AI Resume Analyzer</h1>
            <p className="text-lg sm:text-xl text-secondary max-w-2xl mx-auto">
              Get instant AI-powered feedback on your resume. Improve ATS score, 
              discover missing keywords, and optimize for your dream job.
            </p>
          </div>

          {/* Upload Box */}
          <div className="mb-12">
            <UploadBox 
              onFileUpload={handleFileUpload}
              isDragging={isDragging}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              uploadedFile={uploadedFile}
            />
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-white rounded-2xl border border-gray-200">
              <Zap className="w-8 h-8 text-primary mx-auto mb-3" />
              <h3 className="font-semibold text-primary mb-2">Instant Analysis</h3>
              <p className="text-secondary text-sm">Get detailed feedback in seconds</p>
            </div>
            <div className="text-center p-6 bg-white rounded-2xl border border-gray-200">
              <Target className="w-8 h-8 text-primary mx-auto mb-3" />
              <h3 className="font-semibold text-primary mb-2">ATS Optimization</h3>
              <p className="text-secondary text-sm">Improve resume compatibility</p>
            </div>
            <div className="text-center p-6 bg-white rounded-2xl border border-gray-200">
              <TrendingUp className="w-8 h-8 text-primary mx-auto mb-3" />
              <h3 className="font-semibold text-primary mb-2">Career Guidance</h3>
              <p className="text-secondary text-sm">Discover best-fit roles</p>
            </div>
          </div>

          {/* AI Assistant */}
          <AIAssistant />
        </div>
      </div>
    );
  }

  // Analysis in Progress
  if (isAnalyzing) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <ResumeParsingLoader />
        </div>
      </div>
    );
  }

  // Analysis Complete - Show Results
  if (analysisComplete && analysisData) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header with Actions */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-primary mb-2">Resume Analysis Complete</h1>
            <p className="text-secondary mb-6">
              Comprehensive analysis of your resume with actionable insights
              {analysisData.analysisId && (
                <span className="block text-xs text-secondary/70 mt-1">
                  <BookmarkCheck className="w-3 h-3 inline mr-1" />
                  Analysis saved • ID: {analysisData.analysisId.slice(-8)}
                </span>
              )}
            </p>
            
            <div className="flex flex-wrap gap-4 justify-center">
              <button
                onClick={handleDownloadReport}
                className="flex items-center gap-2 bg-primary text-background px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors duration-200"
              >
                <Download className="w-5 h-5" />
                Download Full Report
              </button>
              <button
                onClick={handleTryAnother}
                className="flex items-center gap-2 border border-primary text-primary px-6 py-3 rounded-lg font-semibold hover:bg-primary/5 transition-colors duration-200"
              >
                <RotateCcw className="w-5 h-5" />
                Try Another Resume
              </button>
            </div>
          </div>

          {/* Analysis Results Grid */}
          <div className="space-y-6">
            {/* Score Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ScoreCard
                score={analysisData.overallScore}
                title="Overall Resume Score"
                description="Comprehensive evaluation of your resume's effectiveness"
              />
              <ATSScore
                score={analysisData.atsScore}
                matches={analysisData.atsData.matches}
                missing={analysisData.atsData.missing}
              />
            </div>

            {/* Career Gaps & Course Recommendations */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <CareerGapAnalysis gaps={analysisData.careerGaps} />
              <CourseRecommendations courses={analysisData.courseRecommendations} />
            </div>

            {/* Strengths & Improvements */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ResumeStrengths strengths={analysisData.strengths} />
              <ImprovementSuggestions suggestions={analysisData.improvements} />
            </div>

            {/* Keywords & Job Matches */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <KeywordMatch 
                matches={analysisData.keywordMatches}
                industry={analysisData.targetJobRole || "Technology"}
              />
              <JobRoleMatch matches={analysisData.jobMatches} />
            </div>
          </div>

          {/* Final CTA */}
          <div className="mt-12 bg-white rounded-2xl p-8 text-center border border-gray-200">
            <h3 className="text-xl font-semibold text-primary mb-4">
              Ready to Optimize Your Resume?
            </h3>
            <p className="text-secondary mb-6 max-w-2xl mx-auto">
              Implement these suggestions and upload your improved resume to track your progress 
              and increase your chances of landing interviews.
            </p>
            <button
              onClick={handleTryAnother}
              className="bg-primary text-background px-8 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors duration-200"
            >
              Analyze Improved Resume
            </button>
          </div>
        </div>

        {/* AI Assistant */}
        <AIAssistant resumeData={resumeDataForAssistant} />
      </div>
    );
  }

  // File uploaded but not analyzed
  if (uploadedFile && !isAnalyzing && !analysisComplete) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-white rounded-2xl p-8 border border-gray-200">
            <h2 className="text-2xl font-bold text-primary mb-4">Ready to Analyze?</h2>
            <p className="text-secondary mb-6">
              Your resume <strong>{uploadedFile.name}</strong> is ready for AI analysis.
            </p>
            
            {/* Target Job Role Input */}
            <div className="mb-6">
              <label htmlFor="targetJobRole" className="block text-sm font-medium text-primary mb-2">
                Target Job Role (Optional)
              </label>
              <input
                type="text"
                id="targetJobRole"
                value={targetJobRole}
                onChange={(e) => setTargetJobRole(e.target.value)}
                placeholder="e.g., Frontend Developer, Data Scientist"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
              />
              <p className="text-sm text-secondary mt-2">
                Enter your target role for more accurate keyword matching
              </p>
            </div>

            {/* Error Display */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            <button
              onClick={handleAnalyzeResume}
              className="bg-primary text-background px-8 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors duration-200"
            >
              Start AI Analysis
            </button>
          </div>

          {/* AI Assistant */}
          <AIAssistant />
        </div>
      </div>
    );
  }

  return null;
}