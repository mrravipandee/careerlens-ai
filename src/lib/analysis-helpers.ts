// Helper functions for enhanced resume analysis

interface PythonAnalysisResult {
  skills_found: string[];
  missing_skills: string[];
  education: string;
  experience_years: number;
  ats_score: number;
  suggestions: string[];
}

interface CourseRecommendation {
  title: string;
  platform: string;
  skill: string;
  url: string;
  duration: string;
  level: "beginner" | "intermediate" | "advanced";
}

interface CareerGap {
  type: "employment" | "skill" | "education";
  description: string;
  severity: "low" | "medium" | "high";
  suggestion: string;
}

interface Strength {
  title: string;
  description: string;
  impact: "high" | "medium" | "low";
}

interface Improvement {
  title: string;
  description: string;
  impact: "high" | "medium" | "low";
  action: string;
}

interface JobMatch {
  title: string;
  industry: string;
  match: number;
  salary: string;
  location: string;
  growth: string;
}

// Course database mapping skills to courses
const COURSE_DATABASE: Record<string, CourseRecommendation[]> = {
  docker: [
    { title: "Docker Mastery: Complete Docker & Container Course", platform: "Udemy", skill: "Docker", url: "https://www.udemy.com/course/docker-mastery/", duration: "22 hours", level: "beginner" },
    { title: "Docker for Developers", platform: "Coursera", skill: "Docker", url: "https://www.coursera.org/learn/docker-for-developers", duration: "15 hours", level: "intermediate" },
  ],
  kubernetes: [
    { title: "Kubernetes for Beginners", platform: "Udemy", skill: "Kubernetes", url: "https://www.udemy.com/course/learn-kubernetes/", duration: "8 hours", level: "beginner" },
    { title: "Kubernetes Certified Administrator", platform: "Linux Foundation", skill: "Kubernetes", url: "https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/", duration: "40 hours", level: "advanced" },
  ],
  python: [
    { title: "Complete Python Bootcamp", platform: "Udemy", skill: "Python", url: "https://www.udemy.com/course/complete-python-bootcamp/", duration: "24 hours", level: "beginner" },
    { title: "Python for Data Science", platform: "Coursera", skill: "Python", url: "https://www.coursera.org/specializations/python", duration: "20 hours", level: "intermediate" },
  ],
  java: [
    { title: "Java Programming Masterclass", platform: "Udemy", skill: "Java", url: "https://www.udemy.com/course/java-the-complete-java-developer-course/", duration: "80 hours", level: "beginner" },
    { title: "Java Full Stack Development", platform: "Coursera", skill: "Java", url: "https://www.coursera.org/specializations/java-fullstack", duration: "40 hours", level: "intermediate" },
  ],
  typescript: [
    { title: "Understanding TypeScript", platform: "Udemy", skill: "TypeScript", url: "https://www.udemy.com/course/understanding-typescript/", duration: "15 hours", level: "beginner" },
    { title: "TypeScript: The Complete Developer's Guide", platform: "Udemy", skill: "TypeScript", url: "https://www.udemy.com/course/typescript-the-complete-developers-guide/", duration: "27 hours", level: "intermediate" },
  ],
  react: [
    { title: "React - The Complete Guide", platform: "Udemy", skill: "React", url: "https://www.udemy.com/course/react-the-complete-guide-incl-redux/", duration: "48 hours", level: "beginner" },
    { title: "Advanced React Patterns", platform: "Frontend Masters", skill: "React", url: "https://frontendmasters.com/courses/advanced-react-patterns/", duration: "5 hours", level: "advanced" },
  ],
  sql: [
    { title: "The Complete SQL Bootcamp", platform: "Udemy", skill: "SQL", url: "https://www.udemy.com/course/the-complete-sql-bootcamp/", duration: "9 hours", level: "beginner" },
    { title: "SQL for Data Science", platform: "Coursera", skill: "SQL", url: "https://www.coursera.org/learn/sql-for-data-science", duration: "12 hours", level: "intermediate" },
  ],
  aws: [
    { title: "AWS Certified Solutions Architect", platform: "Udemy", skill: "AWS", url: "https://www.udemy.com/course/aws-certified-solutions-architect-associate-saa-c03/", duration: "27 hours", level: "intermediate" },
    { title: "AWS Cloud Practitioner Essentials", platform: "AWS", skill: "AWS", url: "https://aws.amazon.com/training/digital/aws-cloud-practitioner-essentials/", duration: "6 hours", level: "beginner" },
  ],
  git: [
    { title: "Git Complete: The Definitive Guide", platform: "Udemy", skill: "Git", url: "https://www.udemy.com/course/git-complete/", duration: "6 hours", level: "beginner" },
    { title: "Git & GitHub Crash Course", platform: "YouTube", skill: "Git", url: "https://www.youtube.com/watch?v=RGOj5yH7evk", duration: "2 hours", level: "beginner" },
  ],
  nodejs: [
    { title: "The Complete Node.js Developer Course", platform: "Udemy", skill: "Node.js", url: "https://www.udemy.com/course/the-complete-nodejs-developer-course-2/", duration: "35 hours", level: "beginner" },
    { title: "Node.js: Advanced Concepts", platform: "Udemy", skill: "Node.js", url: "https://www.udemy.com/course/advanced-node-for-developers/", duration: "16 hours", level: "advanced" },
  ],
  graphql: [
    { title: "GraphQL with React", platform: "Udemy", skill: "GraphQL", url: "https://www.udemy.com/course/graphql-with-react-course/", duration: "13 hours", level: "intermediate" },
  ],
  mongodb: [
    { title: "MongoDB - The Complete Developer's Guide", platform: "Udemy", skill: "MongoDB", url: "https://www.udemy.com/course/mongodb-the-complete-developers-guide/", duration: "17 hours", level: "beginner" },
  ],
  machine_learning: [
    { title: "Machine Learning A-Z", platform: "Udemy", skill: "Machine Learning", url: "https://www.udemy.com/course/machinelearning/", duration: "44 hours", level: "beginner" },
    { title: "Machine Learning by Stanford", platform: "Coursera", skill: "Machine Learning", url: "https://www.coursera.org/learn/machine-learning", duration: "60 hours", level: "intermediate" },
  ],
  tensorflow: [
    { title: "TensorFlow Developer Certificate", platform: "Coursera", skill: "TensorFlow", url: "https://www.coursera.org/professional-certificates/tensorflow-in-practice", duration: "40 hours", level: "intermediate" },
  ],
  default: [
    { title: "Software Engineering Fundamentals", platform: "Coursera", skill: "General", url: "https://www.coursera.org/specializations/software-engineering", duration: "20 hours", level: "beginner" },
  ],
};

// Generate course recommendations based on missing skills
export function generateCourseRecommendations(missingSkills: string[], targetRole: string): CourseRecommendation[] {
  const recommendations: CourseRecommendation[] = [];
  const addedSkills = new Set<string>();

  for (const skill of missingSkills.slice(0, 6)) {
    const skillKey = skill.toLowerCase().replace(/[^a-z]/g, '_');
    const courses = COURSE_DATABASE[skillKey] || [];
    
    if (courses.length > 0 && !addedSkills.has(skillKey)) {
      recommendations.push(courses[0]);
      addedSkills.add(skillKey);
    }
  }

  // Add role-specific recommendations
  const roleKeywords: Record<string, string[]> = {
    frontend: ["react", "typescript", "css"],
    backend: ["nodejs", "python", "sql"],
    fullstack: ["react", "nodejs", "mongodb"],
    devops: ["docker", "kubernetes", "aws"],
    data: ["python", "sql", "machine_learning"],
  };

  const roleLower = targetRole.toLowerCase();
  for (const [roleKey, skills] of Object.entries(roleKeywords)) {
    if (roleLower.includes(roleKey)) {
      for (const skill of skills) {
        if (!addedSkills.has(skill) && COURSE_DATABASE[skill]) {
          recommendations.push(COURSE_DATABASE[skill][0]);
          addedSkills.add(skill);
        }
      }
    }
  }

  return recommendations.slice(0, 5);
}

// Detect career gaps based on analysis
export function detectCareerGaps(analysis: PythonAnalysisResult, targetRole: string): CareerGap[] {
  const gaps: CareerGap[] = [];

  // Skill gaps
  if (analysis.missing_skills.length >= 5) {
    gaps.push({
      type: "skill",
      description: `Missing ${analysis.missing_skills.length} key skills for ${targetRole} role`,
      severity: "high",
      suggestion: `Focus on learning: ${analysis.missing_skills.slice(0, 3).join(", ")}`,
    });
  } else if (analysis.missing_skills.length >= 2) {
    gaps.push({
      type: "skill",
      description: `Some skills could be added to strengthen your profile`,
      severity: "medium",
      suggestion: `Consider adding: ${analysis.missing_skills.slice(0, 3).join(", ")}`,
    });
  }

  // Experience gaps
  if (analysis.experience_years < 1) {
    gaps.push({
      type: "employment",
      description: "Limited professional experience detected",
      severity: "medium",
      suggestion: "Consider internships, freelance projects, or open-source contributions to build experience",
    });
  } else if (analysis.experience_years < 3 && targetRole.toLowerCase().includes("senior")) {
    gaps.push({
      type: "employment",
      description: "Experience may be insufficient for senior-level positions",
      severity: "high",
      suggestion: "Target mid-level roles or highlight leadership experience in projects",
    });
  }

  // Education gaps
  if (!analysis.education || analysis.education.toLowerCase() === "not detected") {
    gaps.push({
      type: "education",
      description: "Education section not clearly highlighted",
      severity: "low",
      suggestion: "Add a clear education section with degrees, certifications, and relevant coursework",
    });
  }

  // ATS score gaps
  if (analysis.ats_score < 60) {
    gaps.push({
      type: "skill",
      description: "Resume may not pass ATS screening",
      severity: "high",
      suggestion: "Use standard section headings, include keywords from job descriptions, avoid graphics",
    });
  } else if (analysis.ats_score < 75) {
    gaps.push({
      type: "skill",
      description: "ATS optimization could be improved",
      severity: "medium",
      suggestion: "Add more relevant keywords and use a cleaner format",
    });
  }

  return gaps;
}

// Generate strengths based on analysis
export function generateStrengths(analysis: PythonAnalysisResult): Strength[] {
  const strengths: Strength[] = [];

  if (analysis.skills_found.length >= 8) {
    strengths.push({
      title: "Diverse Skill Set",
      description: `Your resume showcases ${analysis.skills_found.length} relevant technical skills`,
      impact: "high",
    });
  } else if (analysis.skills_found.length >= 5) {
    strengths.push({
      title: "Strong Technical Skills",
      description: `Your resume highlights ${analysis.skills_found.length} relevant skills`,
      impact: "high",
    });
  }

  if (analysis.education && analysis.education.toLowerCase() !== "not detected") {
    strengths.push({
      title: "Education Highlighted",
      description: analysis.education,
      impact: "medium",
    });
  }

  if (analysis.experience_years >= 5) {
    strengths.push({
      title: "Senior-Level Experience",
      description: `${analysis.experience_years}+ years of professional experience`,
      impact: "high",
    });
  } else if (analysis.experience_years >= 2) {
    strengths.push({
      title: "Solid Work Experience",
      description: `${analysis.experience_years}+ years of professional experience detected`,
      impact: "high",
    });
  } else if (analysis.experience_years >= 1) {
    strengths.push({
      title: "Growing Experience",
      description: `${analysis.experience_years}+ year of professional experience`,
      impact: "medium",
    });
  }

  if (analysis.ats_score >= 80) {
    strengths.push({
      title: "Excellent ATS Compatibility",
      description: "Your resume is highly optimized for applicant tracking systems",
      impact: "high",
    });
  } else if (analysis.ats_score >= 70) {
    strengths.push({
      title: "Good ATS Compatibility",
      description: "Your resume is well-optimized for applicant tracking systems",
      impact: "medium",
    });
  }

  return strengths;
}

// Generate improvement suggestions
export function generateImprovements(analysis: PythonAnalysisResult): Improvement[] {
  const improvements: Improvement[] = [];

  // Add missing skills as improvement
  if (analysis.missing_skills.length > 0) {
    improvements.push({
      title: "Add In-Demand Skills",
      description: `Consider adding these skills: ${analysis.missing_skills.slice(0, 5).join(", ")}`,
      impact: "high",
      action: `Learn and add: ${analysis.missing_skills.slice(0, 3).join(", ")}`,
    });
  }

  // Convert suggestions to improvements
  analysis.suggestions.forEach((suggestion, index) => {
    if (index < 4) {
      improvements.push({
        title: `Recommendation ${index + 1}`,
        description: suggestion,
        impact: index < 2 ? "high" : "medium",
        action: suggestion,
      });
    }
  });

  // Add generic improvements if needed
  if (improvements.length < 3) {
    if (analysis.ats_score < 80) {
      improvements.push({
        title: "Optimize for ATS",
        description: "Use standard section headings and include relevant keywords",
        impact: "medium",
        action: "Review job descriptions and match keywords",
      });
    }

    improvements.push({
      title: "Add Quantifiable Achievements",
      description: "Include metrics and numbers to showcase your impact",
      impact: "high",
      action: "Add numbers like 'increased efficiency by 30%'",
    });
  }

  return improvements.slice(0, 5);
}

// Generate job matches based on skills
export function generateJobMatches(skills: string[]): JobMatch[] {
  const skillsLower = skills.map(s => s.toLowerCase());
  const matches: JobMatch[] = [];

  const jobRoles = [
    { title: "Frontend Developer", industry: "Technology", keywords: ["react", "javascript", "typescript", "html", "css", "vue", "angular"], salary: "$80K - $120K", location: "Remote", growth: "High" },
    { title: "Backend Developer", industry: "Technology", keywords: ["python", "node.js", "java", "sql", "api", "django", "express"], salary: "$85K - $130K", location: "Hybrid", growth: "High" },
    { title: "Full Stack Developer", industry: "Software", keywords: ["react", "node.js", "javascript", "mongodb", "sql", "typescript"], salary: "$90K - $140K", location: "Remote", growth: "Very High" },
    { title: "Data Scientist", industry: "AI/ML", keywords: ["python", "machine learning", "sql", "tensorflow", "pytorch", "pandas"], salary: "$100K - $150K", location: "Hybrid", growth: "Very High" },
    { title: "DevOps Engineer", industry: "Technology", keywords: ["docker", "kubernetes", "aws", "ci/cd", "linux", "terraform"], salary: "$95K - $145K", location: "Remote", growth: "High" },
    { title: "Mobile Developer", industry: "Technology", keywords: ["react native", "swift", "kotlin", "flutter", "mobile", "ios", "android"], salary: "$85K - $130K", location: "Hybrid", growth: "Medium" },
    { title: "Software Engineer", industry: "Technology", keywords: ["java", "python", "c++", "algorithms", "data structures"], salary: "$90K - $140K", location: "Hybrid", growth: "High" },
    { title: "Cloud Architect", industry: "Cloud", keywords: ["aws", "azure", "gcp", "docker", "kubernetes", "terraform"], salary: "$120K - $180K", location: "Remote", growth: "Very High" },
  ];

  for (const job of jobRoles) {
    const matchedKeywords = job.keywords.filter(k => 
      skillsLower.some(s => s.includes(k) || k.includes(s))
    );
    
    if (matchedKeywords.length > 0) {
      const matchPercent = Math.min(95, Math.round((matchedKeywords.length / job.keywords.length) * 100 + 30));
      matches.push({
        ...job,
        match: matchPercent,
      });
    }
  }

  return matches.sort((a, b) => b.match - a.match).slice(0, 4);
}
