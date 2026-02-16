'use client';

import { AlertTriangle, Briefcase, GraduationCap, Zap, ArrowRight } from 'lucide-react';

interface CareerGap {
  type: "employment" | "skill" | "education";
  description: string;
  severity: "low" | "medium" | "high";
  suggestion: string;
}

interface CareerGapAnalysisProps {
  gaps: CareerGap[];
}

const severityStyles = {
  low: {
    bg: "bg-blue-50",
    border: "border-blue-200",
    icon: "text-blue-500",
    badge: "bg-blue-100 text-blue-700",
  },
  medium: {
    bg: "bg-yellow-50",
    border: "border-yellow-200",
    icon: "text-yellow-500",
    badge: "bg-yellow-100 text-yellow-700",
  },
  high: {
    bg: "bg-red-50",
    border: "border-red-200",
    icon: "text-red-500",
    badge: "bg-red-100 text-red-700",
  },
};

const typeIcons = {
  employment: Briefcase,
  skill: Zap,
  education: GraduationCap,
};

const typeLabels = {
  employment: "Experience Gap",
  skill: "Skill Gap",
  education: "Education Gap",
};

const CareerGapAnalysis: React.FC<CareerGapAnalysisProps> = ({ gaps }) => {
  if (!gaps || gaps.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-primary">Career Gap Analysis</h3>
            <p className="text-sm text-secondary">No significant gaps detected</p>
          </div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
          <p className="text-green-700 font-medium">
            ✨ Great news! Your resume shows a strong, continuous career path.
          </p>
        </div>
      </div>
    );
  }

  const sortedGaps = [...gaps].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.severity] - order[b.severity];
  });

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
          <AlertTriangle className="w-5 h-5 text-orange-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-primary">Career Gap Analysis</h3>
          <p className="text-sm text-secondary">
            {gaps.length} area{gaps.length > 1 ? 's' : ''} to improve
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {sortedGaps.map((gap, index) => {
          const styles = severityStyles[gap.severity];
          const Icon = typeIcons[gap.type];
          
          return (
            <div 
              key={index}
              className={`${styles.bg} ${styles.border} border rounded-xl p-4`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${styles.bg}`}>
                  <Icon className={`w-4 h-4 ${styles.icon}`} />
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-medium text-primary text-sm">
                      {typeLabels[gap.type]}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${styles.badge}`}>
                      {gap.severity} priority
                    </span>
                  </div>
                  
                  <p className="text-secondary text-sm mb-3">
                    {gap.description}
                  </p>
                  
                  <div className="flex items-start gap-2 bg-white/60 rounded-lg p-3">
                    <ArrowRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <p className="text-primary text-sm font-medium">
                      {gap.suggestion}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-xs text-secondary text-center">
          🎯 Addressing these gaps can significantly boost your interview chances
        </p>
      </div>
    </div>
  );
};

export default CareerGapAnalysis;
