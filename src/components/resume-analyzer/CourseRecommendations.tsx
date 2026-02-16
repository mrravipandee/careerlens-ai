'use client';

import { BookOpen, Clock, ExternalLink, GraduationCap } from 'lucide-react';

interface CourseRecommendation {
  title: string;
  platform: string;
  skill: string;
  url: string;
  duration: string;
  level: "beginner" | "intermediate" | "advanced";
}

interface CourseRecommendationsProps {
  courses: CourseRecommendation[];
}

const levelColors = {
  beginner: "bg-green-100 text-green-700",
  intermediate: "bg-yellow-100 text-yellow-700",
  advanced: "bg-red-100 text-red-700",
};

const CourseRecommendations: React.FC<CourseRecommendationsProps> = ({ courses }) => {
  if (!courses || courses.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
          <GraduationCap className="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-primary">Recommended Courses</h3>
          <p className="text-sm text-secondary">Upskill with these courses</p>
        </div>
      </div>

      <div className="space-y-4">
        {courses.map((course, index) => (
          <div 
            key={index}
            className="border border-gray-100 rounded-xl p-4 hover:border-purple-200 hover:bg-purple-50/30 transition-all duration-200"
          >
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="w-4 h-4 text-purple-500" />
                  <h4 className="font-semibold text-primary text-sm line-clamp-1">
                    {course.title}
                  </h4>
                </div>
                
                <div className="flex flex-wrap items-center gap-2 text-xs text-secondary mb-3">
                  <span className="bg-gray-100 px-2 py-1 rounded-full">
                    {course.platform}
                  </span>
                  <span className={`px-2 py-1 rounded-full ${levelColors[course.level]}`}>
                    {course.level}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {course.duration}
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-xs text-secondary">For:</span>
                  <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                    {course.skill}
                  </span>
                </div>
              </div>
              
              <a
                href={course.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 w-9 h-9 bg-purple-100 hover:bg-purple-200 rounded-lg flex items-center justify-center transition-colors"
              >
                <ExternalLink className="w-4 h-4 text-purple-600" />
              </a>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-xs text-secondary text-center">
          💡 Learning these skills can increase your job match by 20-30%
        </p>
      </div>
    </div>
  );
};

export default CourseRecommendations;
