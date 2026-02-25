'use client';

import { useState } from 'react';
import { Download, FileText, Share2, Loader2 } from 'lucide-react';

// Import Components
import ProfileForm from '@/components/career-coach/ProfileForm';
import CareerRecommendation from '@/components/career-coach/CareerRecommendation';
import CareerRoadmap from '@/components/career-coach/CareerRoadmap';
import CertificationSuggestions from '@/components/career-coach/CertificationSuggestions';
import LearningPathways from '@/components/career-coach/LearningPathways';

// Define TypeScript interfaces
interface CareerPath {
  id: string;
  title: string;
  match: number;
  description: string;
  requiredSkills: string[];
  salaryRange: { min: number; max: number; currency: string };
  growth: string;
  demand: 'high' | 'medium' | 'low';
  timeline: string;
  locations: string[];
}

interface ProfileData {
  skills: string[];
  education: string;
  experience: string;
  interests: string[];
  careerGoals: string;
}

interface RoadmapStep {
  phase: string;
  title: string;
  duration: string;
  tasks: string[];
  current?: boolean;
}

interface Roadmap {
  title: string;
  timeline: string;
  steps: RoadmapStep[];
}

interface Certification {
  id: string;
  title: string;
  provider: string;
  duration: string;
  cost: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  rating: number;
  url: string;
  skills: string[];
  relevance: 'high' | 'medium' | 'low';
}

interface LearningResource {
  id: string;
  title: string;
  type: 'course' | 'book' | 'tutorial' | 'video' | 'community';
  provider: string;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  url: string;
}

interface CareerData {
  recommendations: CareerPath[];
  roadmap: Roadmap;
  certifications: Certification[];
  learningResources: LearningResource[];
}

export default function CareerCoachPage() {
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [careerData, setCareerData] = useState<CareerData | null>(null);
  const [selectedCareer, setSelectedCareer] = useState<CareerPath | null>(null);
  const [activeTab, setActiveTab] = useState<'recommendations' | 'roadmap' | 'certifications' | 'learning'>('recommendations');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleProfileUpdate = async (data: ProfileData) => {
    setProfileData(data);
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/career-coach', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ profile: data }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to get career recommendations');
      }

      setCareerData(result.data);
      setActiveTab('recommendations');
      
      // Auto-select first career for roadmap
      if (result.data.recommendations?.length > 0) {
        setSelectedCareer(result.data.recommendations[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      console.error('Career coach error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCareerSelect = (career: CareerPath) => {
    setSelectedCareer(career);
    setActiveTab('roadmap');
  };

  const handleDownloadReport = () => {
    // Generate and download PDF report
    alert('Downloading your career coach report...');
  };

  const handleShareReport = () => {
    // Share functionality
    alert('Sharing your career insights...');
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-primary mb-4">AI Career Coach</h1>
          <p className="text-lg sm:text-xl text-secondary max-w-3xl mx-auto">
            Get personalized career guidance, roadmap, and learning recommendations based on your skills and interests.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Left Sidebar - Profile Form */}
          <div className="xl:col-span-1">
            <ProfileForm onProfileUpdate={handleProfileUpdate} />
            
            {/* Action Buttons */}
            {careerData && !isLoading && (
              <div className="mt-6 bg-white rounded-2xl p-6 border border-gray-200">
                <h3 className="font-semibold text-primary mb-4">Career Report</h3>
                <div className="space-y-3">
                  <button
                    onClick={handleDownloadReport}
                    className="w-full flex items-center justify-center gap-2 bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors"
                  >
                    <Download className="w-5 h-5" />
                    Download PDF Report
                  </button>
                  <button
                    onClick={handleShareReport}
                    className="w-full flex items-center justify-center gap-2 border border-primary text-primary py-3 rounded-lg font-semibold hover:bg-primary/5 transition-colors"
                  >
                    <Share2 className="w-5 h-5" />
                    Share Insights
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="xl:col-span-2">
            {/* Loading State */}
            {isLoading && (
              <div className="bg-white rounded-2xl p-12 text-center border border-gray-200">
                <Loader2 className="w-16 h-16 text-primary mx-auto mb-4 animate-spin" />
                <h2 className="text-2xl font-semibold text-primary mb-4">
                  Analyzing Your Profile...
                </h2>
                <p className="text-secondary max-w-md mx-auto">
                  Our AI is creating personalized career recommendations, learning paths, and certification suggestions for you.
                </p>
              </div>
            )}

            {/* Error State */}
            {error && !isLoading && (
              <div className="bg-red-50 rounded-2xl p-8 text-center border border-red-200">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-red-500" />
                </div>
                <h2 className="text-2xl font-semibold text-red-700 mb-4">
                  Something Went Wrong
                </h2>
                <p className="text-red-600 mb-6">{error}</p>
                <button
                  onClick={() => profileData && handleProfileUpdate(profileData)}
                  className="px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Welcome State */}
            {!profileData && !isLoading && !error ? (
              <div className="bg-white rounded-2xl p-8 text-center border border-gray-200">
                <FileText className="w-16 h-16 text-primary mx-auto mb-4" />
                <h2 className="text-2xl font-semibold text-primary mb-4">
                  Start Your Career Journey
                </h2>
                <p className="text-secondary mb-6 max-w-md mx-auto">
                  Complete your profile to get personalized career recommendations, 
                  learning paths, and certification suggestions tailored to your goals.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left max-w-2xl mx-auto">
                  <div className="text-center p-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                      <FileText className="w-6 h-6 text-primary" />
                    </div>
                    <h4 className="font-semibold text-primary mb-2">Personalized Recommendations</h4>
                    <p className="text-secondary text-sm">AI-powered career path suggestions</p>
                  </div>
                  <div className="text-center p-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Download className="w-6 h-6 text-primary" />
                    </div>
                    <h4 className="font-semibold text-primary mb-2">Detailed Roadmaps</h4>
                    <p className="text-secondary text-sm">Step-by-step career progression</p>
                  </div>
                  <div className="text-center p-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                      <FileText className="w-6 h-6 text-primary" />
                    </div>
                    <h4 className="font-semibold text-primary mb-2">Learning Resources</h4>
                    <p className="text-secondary text-sm">Curated courses and certifications</p>
                  </div>
                </div>
              </div>
            ) : null}

            {/* Results Section */}
            {careerData && !isLoading && !error && (
              <div className="space-y-8">
                {/* Navigation Tabs */}
                <div className="bg-white rounded-2xl p-2 border border-gray-200">
                  <div className="flex flex-wrap gap-1">
                    {[
                      { id: 'recommendations', label: 'Career Recommendations' },
                      { id: 'roadmap', label: 'Career Roadmap' },
                      { id: 'certifications', label: 'Certifications' },
                      { id: 'learning', label: 'Learning Paths' }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as typeof activeTab)}
                        className={`flex-1 min-w-[150px] px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                          activeTab === tab.id
                            ? 'bg-primary text-white'
                            : 'text-secondary hover:text-primary hover:bg-gray-100'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tab Content */}
                {activeTab === 'recommendations' && (
                  <CareerRecommendation
                    recommendations={careerData.recommendations}
                    onPathSelect={handleCareerSelect}
                  />
                )}

                {activeTab === 'roadmap' && careerData.roadmap && (
                  <CareerRoadmap
                    career={careerData.roadmap}
                    onStepComplete={(phase) => console.log('Step completed:', phase)}
                  />
                )}

                {activeTab === 'certifications' && (
                  <CertificationSuggestions
                    certifications={careerData.certifications}
                    careerTitle={selectedCareer?.title || 'your chosen career'}
                  />
                )}

                {activeTab === 'learning' && (
                  <LearningPathways
                    resources={careerData.learningResources}
                    careerTitle={selectedCareer?.title || 'your chosen career'}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}