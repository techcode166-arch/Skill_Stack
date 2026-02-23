import { useEffect, useRef, useState } from 'react';
import { 
  Search, 
  ArrowRight, 
  Sparkles, 
  TrendingUp, 
  BookOpen, 
  Target,
  Github,
  DollarSign,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Code2,
  Map,
  Clock
} from 'lucide-react';
import './App.css';
import { 
  searchGitHubRepos, 
  getCoursesForSkill, 
  getSalaryData, 
  getSkillsForRole,
  getSearchSuggestions,
  generateRoadMap,
  getSkillTrends,
  getMarketDemandData,
  type Course,
  type Skill,
  type RoadMapStep
} from './services/api';

// Types
interface JobData {
  title: string;
  skills: Skill[];
  salary: {
    min: number;
    max: number;
    median: number;
    currency: string;
    location: string;
  };
  courses: Course[];
  githubRepos: GithubRepo[];
  roadMap?: RoadMapStep[];
  skillTrends?: any[];
}

interface GithubRepo {
  name: string;
  description: string;
  stars: number;
  language: string;
  url: string;
  skill: string;
  owner: string;
  forks: number;
}

// Navigation Component
const Navigation = () => (
  <nav className="fixed top-0 left-0 right-0 z-50 px-6 md:px-12 py-5 flex items-center justify-between bg-[#07080D]/80 backdrop-blur-md">
    <div className="text-2xl font-bold text-[#F4F6FA]" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
      SkillStack
    </div>
    <div className="hidden md:flex items-center gap-8">
      <a href="#features" className="text-sm text-[#A7ACB8] hover:text-[#F4F6FA] transition-colors">Product</a>
      <a href="#results" className="text-sm text-[#A7ACB8] hover:text-[#F4F6FA] transition-colors">Career Paths</a>
      <a href="#pricing" className="text-sm text-[#A7ACB8] hover:text-[#F4F6FA] transition-colors">Pricing</a>
      <a href="#docs" className="text-sm text-[#A7ACB8] hover:text-[#F4F6FA] transition-colors">Docs</a>
    </div>
    <button className="btn-primary text-sm py-2.5 px-5">
      Get started
    </button>
  </nav>
);

// Hero Section
const HeroSection = ({ onSearch, isLoading }: { onSearch: (job: string) => void; isLoading: boolean }) => {
  const [searchValue, setSearchValue] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestions = getSearchSuggestions();

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchValue.trim() && !isLoading) {
      onSearch(searchValue);
      setShowSuggestions(false);
    }
  };

  const filteredSuggestions = suggestions.filter(s => 
    s.toLowerCase().includes(searchValue.toLowerCase()) && 
    s.toLowerCase() !== searchValue.toLowerCase()
  ).slice(0, 5);

  return (
    <section className="min-h-screen bg-[#07080D] flex items-center relative overflow-hidden">
      {/* Violet glow background */}
      <div 
        className="glow-spot-violet absolute"
        style={{ 
          left: '52vw', 
          top: '56vh', 
          width: '90vw', 
          height: '90vw',
          transform: 'translate(-50%, -50%)'
        }}
      />
      
      <div className="w-full px-6 md:px-[9vw] pt-24 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left content */}
          <div className={`max-w-xl transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
            <h1 
              className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#F4F6FA] leading-tight"
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            >
              Map your skills.<br />
              Build your path.<br />
              Land the role.
            </h1>
            
            <p 
              className={`mt-6 text-lg text-[#A7ACB8] leading-relaxed transition-all duration-1000 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
            >
              SkillStack turns any job title into a clear skill tree—then shows you exactly what to learn next with real GitHub projects and curated courses.
            </p>
            
            <div className={`mt-8 transition-all duration-1000 delay-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
              <form onSubmit={handleSubmit} className="relative">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center bg-[#0A0B12] border border-[rgba(244,246,250,0.08)] rounded-2xl sm:rounded-full px-5 py-3.5 gap-3">
                  <div className="flex items-center flex-1">
                    <Search className="w-5 h-5 text-[#A7ACB8] mr-3 flex-shrink-0" />
                    <input
                      type="text"
                      value={searchValue}
                      onChange={(e) => {
                        setSearchValue(e.target.value);
                        setShowSuggestions(e.target.value.length > 0);
                      }}
                      onFocus={() => setShowSuggestions(searchValue.length > 0)}
                      placeholder="Try 'Software Engineer'"
                      className="flex-1 bg-transparent text-[#F4F6FA] placeholder-[#A7ACB8] outline-none text-sm min-w-0"
                    />
                  </div>
                  <button 
                    type="submit" 
                    disabled={isLoading}
                    className="btn-primary text-sm py-2.5 px-5 whitespace-nowrap flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isLoading ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Loading...</>
                    ) : (
                      'Build my skill map'
                    )}
                  </button>
                </div>
                
                {/* Suggestions dropdown */}
                {showSuggestions && filteredSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-[#0A0B12] border border-[rgba(244,246,250,0.08)] rounded-xl overflow-hidden z-50">
                    {filteredSuggestions.map((suggestion, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSearchValue(suggestion);
                          setShowSuggestions(false);
                          onSearch(suggestion);
                        }}
                        className="w-full px-4 py-3 text-left text-sm text-[#A7ACB8] hover:bg-[rgba(244,246,250,0.05)] hover:text-[#F4F6FA] transition-colors flex items-center gap-2"
                      >
                        <Search className="w-4 h-4" />
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </form>
              
              <div className="mt-4 flex items-center gap-4">
                <span className="text-xs text-[#A7ACB8]">Popular:</span>
                {['React Developer', 'Data Scientist', 'Product Designer'].map((term) => (
                  <button
                    key={term}
                    onClick={() => onSearch(term)}
                    className="text-xs px-3 py-1 bg-[rgba(244,246,250,0.05)] text-[#A7ACB8] hover:text-[#C8FF2E] rounded-full transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          {/* Right - Skill Map Card */}
          <div className={`hidden lg:block transition-all duration-1000 delay-500 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-12'}`}>
            <div className="card-dark p-6 relative overflow-hidden">
              {/* Lime spotlight */}
              <div 
                className="glow-spot-lime absolute"
                style={{ 
                  right: '-20%', 
                  bottom: '-20%', 
                  width: '80%', 
                  height: '80%'
                }}
              />
              
              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <span className="eyebrow">SKILL MAP</span>
                  <span className="text-xs px-2 py-1 bg-[#C8FF2E]/10 text-[#C8FF2E] rounded-full">Live Data</span>
                </div>
                <h3 className="text-2xl font-bold text-[#F4F6FA] mt-2 mb-6">Full Stack Developer</h3>
                
                <div className="space-y-4">
                  {[
                    { name: 'React/Next.js', level: 85 },
                    { name: 'TypeScript', level: 80 },
                    { name: 'Node.js', level: 75 },
                    { name: 'GraphQL', level: 70 },
                    { name: 'AWS/Cloud', level: 65 },
                  ].map((skill, idx) => (
                    <div key={skill.name} className="flex items-center gap-4">
                      <span className="text-sm text-[#A7ACB8] w-32">{skill.name}</span>
                      <div className="flex-1 h-2 bg-[rgba(244,246,250,0.08)] rounded-full overflow-hidden">
                        <div 
                          className="h-full rounded-full transition-all duration-1000"
                          style={{ 
                            width: `${skill.level}%`,
                            background: 'linear-gradient(90deg, #6B6BFE 0%, #C8FF2E 100%)',
                            transitionDelay: `${600 + idx * 100}ms`
                          }}
                        />
                      </div>
                      <span className="text-xs text-[#C8FF2E] w-8">{skill.level}%</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <img 
                src="/hero_skill_map.jpg" 
                alt="Skill Map" 
                className="mt-6 w-full h-48 object-cover rounded-xl"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Feature Section Component
interface FeatureSectionProps {
  eyebrow: string;
  title: string;
  description: string;
  linkText: string;
  imageSrc: string;
  imagePosition: 'left' | 'right';
}

const FeatureSection = ({ 
  eyebrow, 
  title, 
  description, 
  linkText, 
  imageSrc, 
  imagePosition 
}: FeatureSectionProps) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section 
      ref={sectionRef}
      className="min-h-screen bg-[#07080D] flex items-center py-20 relative overflow-hidden"
    >
      {/* Violet glow */}
      <div 
        className="glow-spot-violet absolute"
        style={{ 
          left: '50%', 
          top: '50%', 
          width: '80vw', 
          height: '80vw',
          transform: 'translate(-50%, -50%)',
          opacity: 0.2
        }}
      />
      
      <div className="w-full px-[7vw]">
        <div className="card-dark w-full min-h-[70vh] relative overflow-hidden flex items-center">
          {/* Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full h-full p-8 lg:p-12">
            {/* Text */}
            <div 
              className={`flex flex-col justify-center ${imagePosition === 'left' ? 'lg:order-2 lg:pl-8' : 'lg:pr-8'} transition-all duration-1000 ${isVisible ? 'opacity-100 translate-x-0' : `opacity-0 ${imagePosition === 'left' ? 'translate-x-12' : '-translate-x-12'}`}`}
            >
              <span className="eyebrow">{eyebrow}</span>
              <h2 className="feature-title">{title}</h2>
              <p className="feature-text mb-6">{description}</p>
              <a href="#results" className="link-arrow">
                {linkText} <ArrowRight className="w-4 h-4" />
              </a>
            </div>
            
            {/* Image */}
            <div 
              className={`relative flex items-center justify-center ${imagePosition === 'left' ? 'lg:order-1' : ''} transition-all duration-1000 delay-200 ${isVisible ? 'opacity-100 translate-x-0' : `opacity-0 ${imagePosition === 'left' ? '-translate-x-12' : 'translate-x-12'}`}`}
            >
              {/* Glow behind image */}
              <div 
                className="glow-spot-lime absolute"
                style={{ 
                  width: '70%', 
                  height: '70%',
                  opacity: 0.55
                }}
              />
              <img 
                src={imageSrc} 
                alt={title}
                className="relative z-10 w-full h-auto max-h-[50vh] object-contain rounded-2xl"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Results Dashboard
const ResultsDashboard = ({ jobData, isLoading, error }: { jobData: JobData | null; isLoading: boolean; error: string | null }) => {
  const [activeTab, setActiveTab] = useState<'skills' | 'courses' | 'github' | 'salary' | 'roadmap'>('skills');
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Always render the section, but show content only when there's data or loading/error state
  return (
    <section ref={sectionRef} id="results" className="min-h-screen bg-[#07080D] py-20 px-6 md:px-12">
      <div className={`max-w-7xl mx-auto transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-12 h-12 text-[#C8FF2E] animate-spin mb-4" />
            <p className="text-[#A7ACB8]">Building your skill map...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="text-6xl mb-4">⚠️</div>
            <h3 className="text-xl font-bold text-[#F4F6FA] mb-2">Oops!</h3>
            <p className="text-[#A7ACB8]">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="btn-primary mt-6"
            >
              Try Again
            </button>
          </div>
        ) : jobData ? (
          <>
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold text-[#F4F6FA] mb-4">
                Your Career Path: {jobData.title}
              </h2>
              <p className="text-lg text-[#A7ACB8]">
                Reverse-engineered from real job postings, GitHub portfolios, and market data
              </p>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap justify-center gap-3 mb-10">
              {[
                { id: 'skills', label: 'Skill Tree', icon: Target },
                { id: 'roadmap', label: 'Road Map', icon: Map },
                { id: 'courses', label: 'Learning Path', icon: BookOpen },
                { id: 'github', label: 'GitHub Projects', icon: Github },
                { id: 'salary', label: 'Salary Insights', icon: DollarSign },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-5 py-3 rounded-full transition-all duration-300 ${
                    activeTab === tab.id
                      ? 'bg-[#C8FF2E] text-[#07080D]'
                      : 'bg-[rgba(244,246,250,0.08)] text-[#A7ACB8] hover:text-[#F4F6FA]'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="card-dark p-8">
              {activeTab === 'skills' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-xl font-bold text-[#F4F6FA] mb-6 flex items-center gap-2">
                      <Target className="w-5 h-5 text-[#C8FF2E]" />
                      Required Skills with Live Market Data
                    </h3>
                    <div className="space-y-4">
                      {jobData.skills.map((skill, idx) => (
                        <div key={skill.name} className="bg-[rgba(244,246,250,0.04)] rounded-xl p-4 border border-[rgba(244,246,250,0.08)]">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-medium text-[#F4F6FA]">{skill.name}</span>
                              {skill.trending && (
                                <span className="flex items-center gap-1 text-xs text-[#C8FF2E]">
                                  <TrendingUp className="w-3 h-3" />
                                  Trending
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-[#A7ACB8]">Demand:</span>
                              <div className="flex items-center gap-1">
                                <div className={`w-2 h-2 rounded-full ${
                                  skill.demandScore >= 90 ? 'bg-green-500' :
                                  skill.demandScore >= 75 ? 'bg-yellow-500' :
                                  'bg-red-500'
                                }`} />
                                <span className="text-xs text-[#F4F6FA] font-medium">{skill.demandScore}%</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 mb-3">
                            <div className="flex-1 h-2 bg-[rgba(244,246,250,0.08)] rounded-full overflow-hidden">
                              <div 
                                className="h-full rounded-full transition-all duration-1000"
                                style={{ 
                                  width: `${skill.level}%`,
                                  background: 'linear-gradient(90deg, #6B6BFE 0%, #C8FF2E 100%)',
                                  transitionDelay: `${idx * 100}ms`
                                }}
                              />
                            </div>
                            <span className="text-xs text-[#C8FF2E] w-10">{skill.level}%</span>
                          </div>
                          <div className="flex items-center justify-between text-xs text-[#A7ACB8]">
                            <div className="flex items-center gap-3">
                              <span className={`px-2 py-1 rounded ${
                                skill.difficulty === 'Beginner' ? 'bg-green-500/20 text-green-400' :
                                skill.difficulty === 'Intermediate' ? 'bg-yellow-500/20 text-yellow-400' :
                                'bg-red-500/20 text-red-400'
                              }`}>
                                {skill.difficulty}
                              </span>
                              <span>{skill.category}</span>
                            </div>
                            <span>{skill.timeToLearn}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col items-center justify-center">
                    <div className="mb-6">
                      <h4 className="text-lg font-semibold text-[#F4F6FA] mb-4 text-center">Live Market Trends</h4>
                      {jobData.skillTrends && jobData.skillTrends.length > 0 ? (
                        <div className="space-y-3">
                          {jobData.skillTrends.map((trend, idx) => (
                            <div key={idx} className="flex items-center justify-between bg-[rgba(244,246,250,0.04)] rounded-lg p-3 border border-[rgba(244,246,250,0.08)]">
                              <span className="text-sm text-[#F4F6FA]">{trend.skill}</span>
                              <div className="flex items-center gap-2">
                                <span className={`text-xs font-medium ${
                                  trend.trend === 'up' ? 'text-green-400' : 'text-gray-400'
                                }`}>
                                  {trend.change}
                                </span>
                                <span className="text-xs text-[#A7ACB8]">{trend.demand}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <div className="animate-pulse">
                            <div className="w-12 h-12 bg-[rgba(244,246,250,0.08)] rounded-full mx-auto mb-4" />
                            <p className="text-[#A7ACB8] text-sm">Loading live market data...</p>
                          </div>
                        </div>
                      )}
                    </div>
                    <img src="/feature_radar.jpg" alt="Skill Radar" className="rounded-xl max-h-48" />
                  </div>
                </div>
              )}

              {activeTab === 'roadmap' && (
                <div>
                  <h3 className="text-xl font-bold text-[#F4F6FA] mb-6 flex items-center gap-2">
                    <Map className="w-5 h-5 text-[#C8FF2E]" />
                    Your Learning Road Map
                  </h3>
                  {jobData.roadMap && jobData.roadMap.length > 0 ? (
                    <div className="space-y-6">
                      {jobData.roadMap.map((step, stepIdx) => (
                        <div key={step.id} className="relative">
                          {/* Progress line */}
                          {stepIdx < (jobData.roadMap?.length || 0) - 1 && (
                            <div className="absolute left-6 top-12 bottom-0 w-0.5 bg-[rgba(200,255,46,0.2)]" />
                          )}
                          
                          <div className="flex gap-6">
                            {/* Step indicator */}
                            <div className="flex-shrink-0">
                              <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                                step.completed 
                                  ? 'bg-[#C8FF2E] text-[#07080D]' 
                                  : 'bg-[rgba(244,246,250,0.08)] text-[#A7ACB8]'
                              }`}>
                                {step.completed ? (
                                  <CheckCircle2 className="w-6 h-6" />
                                ) : (
                                  <span className="text-sm font-bold">{stepIdx + 1}</span>
                                )}
                              </div>
                            </div>
                            
                            {/* Step content */}
                            <div className="flex-1">
                              <div className="bg-[rgba(244,246,250,0.04)] rounded-xl p-6 border border-[rgba(244,246,250,0.08)]">
                                <div className="flex items-start justify-between mb-4">
                                  <div>
                                    <h4 className="text-lg font-semibold text-[#F4F6FA] mb-2">{step.title}</h4>
                                    <p className="text-[#A7ACB8] mb-3">{step.description}</p>
                                    <div className="flex items-center gap-4 text-sm text-[#A7ACB8]">
                                      <div className="flex items-center gap-1">
                                        <Clock className="w-4 h-4" />
                                        <span>{step.duration}</span>
                                      </div>
                                      <div className="flex items-center gap-1">
                                        <Target className="w-4 h-4" />
                                        <span>{step.skills.length} skills</span>
                                      </div>
                                    </div>
                                  </div>
                                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                                    step.completed 
                                      ? 'bg-[#C8FF2E]/20 text-[#C8FF2E]' 
                                      : 'bg-[rgba(244,246,250,0.08)] text-[#A7ACB8]'
                                  }`}>
                                    {step.completed ? 'Completed' : 'In Progress'}
                                  </div>
                                </div>
                                
                                {/* Skills in this step */}
                                <div className="mb-4">
                                  <h5 className="text-sm font-medium text-[#F4F6FA] mb-2">Skills to learn:</h5>
                                  <div className="flex flex-wrap gap-2">
                                    {step.skills.map((skill, skillIdx) => (
                                      <span 
                                        key={skillIdx}
                                        className="px-3 py-1 bg-[rgba(107,107,254,0.2)] text-[#6B6BFE] rounded-full text-xs"
                                      >
                                        {skill.name}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                                
                                {/* Projects */}
                                {step.projects && step.projects.length > 0 && (
                                  <div>
                                    <h5 className="text-sm font-medium text-[#F4F6FA] mb-2">Practice Projects:</h5>
                                    <div className="space-y-2">
                                      {step.projects.map((project, projectIdx) => (
                                        <div key={projectIdx} className="bg-[rgba(244,246,250,0.02)] rounded-lg p-3 border border-[rgba(244,246,250,0.04)]">
                                          <div className="flex items-start justify-between">
                                            <div>
                                              <h6 className="text-sm font-medium text-[#F4F6FA] mb-1">{project.title}</h6>
                                              <p className="text-xs text-[#A7ACB8] mb-2">{project.description}</p>
                                              <div className="flex items-center gap-3 text-xs text-[#A7ACB8]">
                                                <span className={`px-2 py-0.5 rounded ${
                                                  project.difficulty === 'Beginner' ? 'bg-green-500/20 text-green-400' :
                                                  project.difficulty === 'Intermediate' ? 'bg-yellow-500/20 text-yellow-400' :
                                                  'bg-red-500/20 text-red-400'
                                                }`}>
                                                  {project.difficulty}
                                                </span>
                                                <span>{project.duration}</span>
                                              </div>
                                            </div>
                                            {project.githubUrl && (
                                              <a 
                                                href={project.githubUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-[#6B6BFE] hover:text-[#C8FF2E] transition-colors"
                                              >
                                                <Github className="w-4 h-4" />
                                              </a>
                                            )}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10">
                      <p className="text-[#A7ACB8]">Road map is being generated...</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'courses' && (
                <div>
                  <h3 className="text-xl font-bold text-[#F4F6FA] mb-6 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#C8FF2E]" />
                    Recommended Courses
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {jobData.courses.map((course, idx) => (
                      <a 
                        key={idx} 
                        href={course.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[rgba(244,246,250,0.04)] rounded-xl p-5 border border-[rgba(244,246,250,0.08)] hover:border-[#6B6BFE] transition-colors group"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <span className="text-xs font-mono uppercase text-[#6B6BFE]">{course.platform}</span>
                          <div className="flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-[#C8FF2E]" />
                            <span className="text-xs text-[#C8FF2E]">{course.rating}</span>
                          </div>
                        </div>
                        <h4 className="text-lg font-semibold text-[#F4F6FA] mb-2 group-hover:text-[#C8FF2E] transition-colors">{course.title}</h4>
                        <p className="text-sm text-[#A7ACB8] mb-3">{course.instructor}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm text-[#A7ACB8]">
                            <span>{course.duration}</span>
                            <span className="text-[#6B6BFE]">•</span>
                            <span>{course.skill}</span>
                          </div>
                          <ExternalLink className="w-4 h-4 text-[#A7ACB8] group-hover:text-[#C8FF2E] transition-colors" />
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'github' && (
                <div>
                  <h3 className="text-xl font-bold text-[#F4F6FA] mb-6 flex items-center gap-2">
                    <Github className="w-5 h-5 text-[#C8FF2E]" />
                    GitHub Projects
                  </h3>
                  {jobData.githubRepos.length === 0 ? (
                    <div className="text-center py-10">
                      <p className="text-[#A7ACB8] mb-4">No repositories found for this search.</p>
                      <a 
                        href={`https://github.com/search?q=${encodeURIComponent(jobData.title)}&type=repositories`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-[#C8FF2E] hover:underline"
                      >
                        Search on GitHub <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  ) : (
                  <div className="space-y-4">
                    {jobData.githubRepos.map((repo, idx) => (
                      <a 
                        key={idx} 
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[rgba(244,246,250,0.04)] rounded-xl p-5 border border-[rgba(244,246,250,0.08)] hover:border-[#6B6BFE] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Code2 className="w-4 h-4 text-[#6B6BFE]" />
                            <h4 className="text-lg font-semibold text-[#F4F6FA] group-hover:text-[#C8FF2E] transition-colors">{repo.name}</h4>
                          </div>
                          <p className="text-sm text-[#A7ACB8]">{repo.description}</p>
                          <div className="flex items-center gap-4 mt-3">
                            <span className="text-xs px-2 py-1 bg-[rgba(107,107,254,0.2)] text-[#6B6BFE] rounded">{repo.language}</span>
                            <span className="text-xs text-[#A7ACB8]">by {repo.owner}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2 text-[#C8FF2E]">
                            <TrendingUp className="w-4 h-4" />
                            <span className="font-mono">{repo.stars.toLocaleString()}</span>
                          </div>
                          <ExternalLink className="w-4 h-4 text-[#A7ACB8] group-hover:text-[#C8FF2E] transition-colors" />
                        </div>
                      </a>
                    ))}
                  </div>
                  )}
                  <div className="mt-6 text-center">
                    <a 
                      href={`https://github.com/search?q=${encodeURIComponent(jobData.title)}&type=repositories`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-[#C8FF2E] hover:underline"
                    >
                      View more projects on GitHub <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              )}

              {activeTab === 'salary' && (
                <div>
                  <h3 className="text-xl font-bold text-[#F4F6FA] mb-6 flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-[#C8FF2E]" />
                    Indian Market Salary Insights
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-[rgba(244,246,250,0.04)] rounded-xl p-6 border border-[rgba(244,246,250,0.08)] text-center">
                      <p className="text-sm text-[#A7ACB8] mb-2">Entry Level</p>
                      <p className="text-2xl font-bold text-[#F4F6FA]">{jobData.salary.currency}{(jobData.salary.min / 100000).toFixed(1)}L</p>
                      <p className="text-xs text-[#A7ACB8] mt-1">per annum</p>
                    </div>
                    <div className="bg-[rgba(200,255,46,0.1)] rounded-xl p-6 border border-[#C8FF2E] text-center">
                      <p className="text-sm text-[#C8FF2E] mb-2">Median</p>
                      <p className="text-3xl font-bold text-[#C8FF2E]">{jobData.salary.currency}{(jobData.salary.median / 100000).toFixed(1)}L</p>
                      <p className="text-xs text-[#C8FF2E] mt-1">per annum</p>
                    </div>
                    <div className="bg-[rgba(244,246,250,0.04)] rounded-xl p-6 border border-[rgba(244,246,250,0.08)] text-center">
                      <p className="text-sm text-[#A7ACB8] mb-2">Senior Level</p>
                      <p className="text-2xl font-bold text-[#F4F6FA]">{jobData.salary.currency}{(jobData.salary.max / 100000).toFixed(1)}L</p>
                      <p className="text-xs text-[#A7ACB8] mt-1">per annum</p>
                    </div>
                  </div>
                  <div className="mt-6 p-4 bg-[rgba(244,246,250,0.04)] rounded-xl border border-[rgba(244,246,250,0.08)]">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-[#A7ACB8]">Location</p>
                        <p className="text-lg font-semibold text-[#F4F6FA]">{jobData.salary.location}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-[#A7ACB8]">Currency</p>
                        <p className="text-lg font-semibold text-[#F4F6FA]">{jobData.salary.currency} INR</p>
                      </div>
                    </div>
                  </div>
                  <div className="md:col-span-3">
                    <img src="/feature_path.jpg" alt="Career Path" className="w-full rounded-xl mt-4" />
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20">
            <h2 className="text-2xl font-bold text-[#F4F6FA] mb-4">Ready to build your skill map?</h2>
            <p className="text-[#A7ACB8] mb-6">Enter a job title above to see your personalized career path</p>
            <button 
              onClick={() => {
                const input = document.querySelector('input[type="text"]') as HTMLInputElement;
                input?.focus();
              }}
              className="btn-primary"
            >
              Start Searching
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

// CTA Section
const CTASection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section 
      ref={sectionRef} 
      className="min-h-[80vh] flex items-center justify-center py-20 px-6"
      style={{ backgroundColor: '#6B6BFE' }}
    >
      <div className={`text-center max-w-2xl transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        <h2 
          className="text-4xl md:text-5xl font-bold text-white mb-6"
          style={{ fontFamily: 'Space Grotesk, sans-serif' }}
        >
          Ready to map your next career move?
        </h2>
        <p className="text-lg text-white/80 mb-10">
          Enter your target role. We'll build the skill tree, find the gaps, and give you a plan.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
          <input
            type="email"
            placeholder="Email address"
            className="w-full px-5 py-4 rounded-full bg-[#07080D] text-white placeholder-white/50 outline-none border-2 border-transparent focus:border-[#C8FF2E]"
          />
          <button className="btn-primary whitespace-nowrap">
            Get my skill map
          </button>
        </div>
        
        <p className="mt-6 text-sm text-white/60 flex items-center justify-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          Free report • No credit card required
        </p>
        
        <div className="mt-16 flex items-center justify-center gap-6 text-sm text-white/60">
          <a href="#" className="hover:text-white transition-colors">Privacy</a>
          <span>•</span>
          <a href="#" className="hover:text-white transition-colors">Terms</a>
          <span>•</span>
          <a href="#" className="hover:text-white transition-colors">Support</a>
        </div>
      </div>
    </section>
  );
};

// Main App
function App() {
  const [jobData, setJobData] = useState<JobData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (jobTitle: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Fetch GitHub repos (with fallback data if API fails)
      const githubRepos = await searchGitHubRepos(jobTitle);
      
      // Get skills for the role
      const skills = getSkillsForRole(jobTitle);
      
      // Get salary data
      const salaryData = getSalaryData(jobTitle);
      
      // Get courses for the primary skill
      const primarySkill = skills[0]?.name || 'General';
      const courses = getCoursesForSkill(primarySkill);
      
      // Generate personalized road map
      const roadMap = await generateRoadMap(jobTitle);
      
      // Get live skill trends
      const skillTrends = await getSkillTrends();
      
      // Get market demand data for top skills
      const marketData = await Promise.all(
        skills.slice(0, 3).map(skill => getMarketDemandData(skill.name))
      );
      
      // Update skills with live market data
      const updatedSkills = skills.map((skill, index) => ({
        ...skill,
        demandScore: marketData[index]?.demandScore || skill.demandScore,
        liveData: marketData[index] || null
      }));
      
      // Build job data with enhanced features
      const data: JobData = {
        title: jobTitle,
        skills: updatedSkills,
        salary: {
          min: salaryData.min,
          max: salaryData.max,
          median: salaryData.median,
          currency: salaryData.currency,
          location: salaryData.location,
        },
        courses: courses.length > 0 ? courses : getCoursesForSkill('default'),
        githubRepos: githubRepos && githubRepos.length > 0 ? githubRepos : [],
        roadMap,
        skillTrends,
      };
      
      setJobData(data);
      
      // Scroll to results
      setTimeout(() => {
        const resultsSection = document.getElementById('results');
        if (resultsSection) {
          resultsSection.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative">
      {/* Grain overlay */}
      <div className="grain-overlay" />
      
      <Navigation />
      
      <main className="relative">
        <HeroSection onSearch={handleSearch} isLoading={isLoading} />
        
        <div id="features">
          <FeatureSection
            eyebrow="VISUALIZE"
            title="Skill Graph"
            description="See how skills connect—what unlocks what, and which abilities are most in demand for your target role."
            linkText="Explore the graph"
            imageSrc="/feature_graph.jpg"
            imagePosition="right"
          />
          
          <FeatureSection
            eyebrow="STRUCTURE"
            title="Skill Tree"
            description="Prerequisites, branches, and depth—visualized as a clean hierarchy you can actually follow."
            linkText="View a sample tree"
            imageSrc="/feature_tree.jpg"
            imagePosition="left"
          />
          
          <FeatureSection
            eyebrow="PROFILE"
            title="Skill Radar"
            description="Compare your current abilities to the role. Spot gaps in seconds—and turn them into a plan."
            linkText="See example profile"
            imageSrc="/feature_radar.jpg"
            imagePosition="right"
          />
          
          <FeatureSection
            eyebrow="PRIORITIZE"
            title="Skill Gap"
            description="Focus on what moves the needle. We rank gaps by impact, frequency, and time to learn."
            linkText="How ranking works"
            imageSrc="/feature_gap.jpg"
            imagePosition="left"
          />
          
          <FeatureSection
            eyebrow="STACK"
            title="Skill Stack"
            description="Tools, frameworks, and certifications—organized so you know what to pick up (and what to skip)."
            linkText="Browse common stacks"
            imageSrc="/feature_stack.jpg"
            imagePosition="right"
          />
          
          <FeatureSection
            eyebrow="MATCH"
            title="Skill Match"
            description="See which jobs you're already qualified for—and what's blocking the ones you want."
            linkText="Try matching"
            imageSrc="/feature_match.jpg"
            imagePosition="left"
          />
          
          <FeatureSection
            eyebrow="PLAN"
            title="Skill Path"
            description="A week-by-week plan with resources, projects, and milestones—built for your schedule."
            linkText="Preview a path"
            imageSrc="/feature_path.jpg"
            imagePosition="right"
          />
        </div>
        
        <ResultsDashboard jobData={jobData} isLoading={isLoading} error={error} />
        
        <CTASection />
      </main>
    </div>
  );
}

export default App;
