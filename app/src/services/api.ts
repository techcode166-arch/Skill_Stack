// API Services for SkillStack

const GITHUB_API_BASE = 'https://api.github.com';

// Fallback GitHub repos when API fails (rate limited)
const fallbackRepos: Record<string, any[]> = {
  'react': [
    { name: 'facebook/react', description: 'A declarative, efficient, and flexible JavaScript library for building user interfaces.', stargazers_count: 228000, language: 'JavaScript', html_url: 'https://github.com/facebook/react', owner: { login: 'facebook' }, forks_count: 46500 },
    { name: 'vercel/next.js', description: 'The React Framework for the Web', stargazers_count: 128000, language: 'TypeScript', html_url: 'https://github.com/vercel/next.js', owner: { login: 'vercel' }, forks_count: 27200 },
    { name: 'remix-run/remix', description: 'Build Better Websites. Create modern, resilient user experiences with web fundamentals.', stargazers_count: 29000, language: 'TypeScript', html_url: 'https://github.com/remix-run/remix', owner: { login: 'remix-run' }, forks_count: 2400 },
  ],
  'python': [
    { name: 'python/cpython', description: 'The Python programming language', stargazers_count: 62000, language: 'Python', html_url: 'https://github.com/python/cpython', owner: { login: 'python' }, forks_count: 30000 },
    { name: 'tensorflow/tensorflow', description: 'An Open Source Machine Learning Framework for Everyone', stargazers_count: 185000, language: 'Python', html_url: 'https://github.com/tensorflow/tensorflow', owner: { login: 'tensorflow' }, forks_count: 74200 },
    { name: 'pytorch/pytorch', description: 'Tensors and Dynamic neural networks in Python with strong GPU acceleration', stargazers_count: 85000, language: 'Python', html_url: 'https://github.com/pytorch/pytorch', owner: { login: 'pytorch' }, forks_count: 22800 },
  ],
  'nodejs': [
    { name: 'nodejs/node', description: 'Node.js JavaScript runtime', stargazers_count: 105000, language: 'JavaScript', html_url: 'https://github.com/nodejs/node', owner: { login: 'nodejs' }, forks_count: 28600 },
    { name: 'expressjs/express', description: 'Fast, unopinionated, minimalist web framework for Node.js', stargazers_count: 65000, language: 'JavaScript', html_url: 'https://github.com/expressjs/express', owner: { login: 'expressjs' }, forks_count: 15600 },
    { name: 'nestjs/nest', description: 'A progressive Node.js framework for building efficient, scalable, and enterprise-grade server-side applications.', stargazers_count: 67000, language: 'TypeScript', html_url: 'https://github.com/nestjs/nest', owner: { login: 'nestjs' }, forks_count: 7600 },
  ],
  'default': [
    { name: 'microsoft/vscode', description: 'Visual Studio Code', stargazers_count: 162000, language: 'TypeScript', html_url: 'https://github.com/microsoft/vscode', owner: { login: 'microsoft' }, forks_count: 28200 },
    { name: 'facebook/react', description: 'A declarative, efficient, and flexible JavaScript library for building user interfaces.', stargazers_count: 228000, language: 'JavaScript', html_url: 'https://github.com/facebook/react', owner: { login: 'facebook' }, forks_count: 46500 },
    { name: 'torvalds/linux', description: 'Linux kernel source tree', stargazers_count: 180000, language: 'C', html_url: 'https://github.com/torvalds/linux', owner: { login: 'torvalds' }, forks_count: 53000 },
    { name: 'nodejs/node', description: 'Node.js JavaScript runtime', stargazers_count: 105000, language: 'JavaScript', html_url: 'https://github.com/nodejs/node', owner: { login: 'nodejs' }, forks_count: 28600 },
  ]
};

// GitHub API - Public, no auth required for search (higher rate limit with auth)
export const searchGitHubRepos = async (query: string, language?: string) => {
  try {
    const langQuery = language ? `+language:${language}` : '';
    const response = await fetch(
      `${GITHUB_API_BASE}/search/repositories?q=${encodeURIComponent(query)}${langQuery}&sort=stars&order=desc&per_page=10`,
      {
        headers: {
          'Accept': 'application/vnd.github.v3+json',
        }
      }
    );
    
    if (!response.ok) {
      // If rate limited or error, use fallback data
      console.warn('GitHub API error, using fallback data:', response.status);
      return getFallbackRepos(query);
    }
    
    const data = await response.json();
    if (!data.items || data.items.length === 0) {
      return getFallbackRepos(query);
    }
    
    return data.items.map((repo: any) => ({
      name: repo.name,
      description: repo.description || 'No description available',
      stars: repo.stargazers_count,
      language: repo.language || 'Unknown',
      url: repo.html_url,
      skill: repo.language || 'General',
      owner: repo.owner.login,
      forks: repo.forks_count,
    }));
  } catch (error) {
    console.error('GitHub API error, using fallback:', error);
    return getFallbackRepos(query);
  }
};

// Get fallback repos based on query
const getFallbackRepos = (query: string) => {
  const normalizedQuery = query.toLowerCase();
  
  for (const [key, repos] of Object.entries(fallbackRepos)) {
    if (normalizedQuery.includes(key)) {
      return repos.map(repo => ({
        name: repo.name,
        description: repo.description || 'No description available',
        stars: repo.stargazers_count,
        language: repo.language || 'Unknown',
        url: repo.html_url,
        skill: repo.language || 'General',
        owner: repo.owner.login,
        forks: repo.forks_count,
      }));
    }
  }
  
  return fallbackRepos['default'].map(repo => ({
    name: repo.name,
    description: repo.description || 'No description available',
    stars: repo.stargazers_count,
    language: repo.language || 'Unknown',
    url: repo.html_url,
    skill: repo.language || 'General',
    owner: repo.owner.login,
    forks: repo.forks_count,
  }));
};

// Get trending repositories by topic
export const getTrendingRepos = async (topic: string) => {
  try {
    const response = await fetch(
      `${GITHUB_API_BASE}/search/repositories?q=topic:${encodeURIComponent(topic)}+stars:>100&sort=stars&order=desc&per_page=5`,
      {
        headers: {
          'Accept': 'application/vnd.github.v3+json',
        }
      }
    );
    
    if (!response.ok) {
      return getFallbackRepos(topic).slice(0, 5);
    }
    
    const data = await response.json();
    if (!data.items || data.items.length === 0) {
      return getFallbackRepos(topic).slice(0, 5);
    }
    
    return data.items.map((repo: any) => ({
      name: repo.name,
      description: repo.description || 'No description available',
      stars: repo.stargazers_count,
      language: repo.language || 'Unknown',
      url: repo.html_url,
      skill: repo.language || 'General',
      owner: repo.owner.login,
    }));
  } catch (error) {
    console.error('GitHub API error:', error);
    return getFallbackRepos(topic).slice(0, 5);
  }
};

// Course data with real links
export interface Course {
  title: string;
  platform: string;
  rating: number;
  duration: string;
  skill: string;
  url: string;
  instructor: string;
  price: string;
}

// Real course recommendations with actual URLs
export const getCoursesForSkill = (skill: string): Course[] => {
  const courseDatabase: Record<string, Course[]> = {
    'React': [
      {
        title: 'React - The Complete Guide 2024',
        platform: 'Udemy',
        rating: 4.8,
        duration: '48 hours',
        skill: 'React',
        url: 'https://www.udemy.com/course/react-the-complete-guide-incl-redux/',
        instructor: 'Maximilian Schwarzmüller',
        price: '$19.99'
      },
      {
        title: 'Meta Front-End Developer Professional Certificate',
        platform: 'Coursera',
        rating: 4.7,
        duration: '7 months',
        skill: 'React',
        url: 'https://www.coursera.org/professional-certificates/meta-front-end-developer',
        instructor: 'Meta',
        price: 'Free to audit'
      }
    ],
    'TypeScript': [
      {
        title: 'Understanding TypeScript',
        platform: 'Udemy',
        rating: 4.7,
        duration: '15 hours',
        skill: 'TypeScript',
        url: 'https://www.udemy.com/course/understanding-typescript/',
        instructor: 'Maximilian Schwarzmüller',
        price: '$19.99'
      },
      {
        title: 'TypeScript for Professionals',
        platform: 'Coursera',
        rating: 4.6,
        duration: '4 weeks',
        skill: 'TypeScript',
        url: 'https://www.coursera.org/learn/typescript',
        instructor: 'Microsoft',
        price: 'Free to audit'
      }
    ],
    'Node.js': [
      {
        title: 'Node.js, Express, MongoDB Bootcamp',
        platform: 'Udemy',
        rating: 4.7,
        duration: '42 hours',
        skill: 'Node.js',
        url: 'https://www.udemy.com/course/nodejs-express-mongodb-bootcamp/',
        instructor: 'Jonas Schmedtmann',
        price: '$19.99'
      },
      {
        title: 'Server-side Development with NodeJS',
        platform: 'Coursera',
        rating: 4.6,
        duration: '4 weeks',
        skill: 'Node.js',
        url: 'https://www.coursera.org/learn/server-side-nodejs',
        instructor: 'The Hong Kong University',
        price: 'Free to audit'
      }
    ],
    'GraphQL': [
      {
        title: 'GraphQL with React: The Complete Developers Guide',
        platform: 'Udemy',
        rating: 4.5,
        duration: '13 hours',
        skill: 'GraphQL',
        url: 'https://www.udemy.com/course/graphql-with-react-course/',
        instructor: 'Stephen Grider',
        price: '$19.99'
      },
      {
        title: 'GraphQL Fundamentals',
        platform: 'Coursera',
        rating: 4.4,
        duration: '3 weeks',
        skill: 'GraphQL',
        url: 'https://www.coursera.org/learn/graphql',
        instructor: 'Meta',
        price: 'Free to audit'
      }
    ],
    'Python': [
      {
        title: 'Complete Python Bootcamp',
        platform: 'Udemy',
        rating: 4.8,
        duration: '22 hours',
        skill: 'Python',
        url: 'https://www.udemy.com/course/complete-python-bootcamp/',
        instructor: 'Jose Portilla',
        price: '$19.99'
      },
      {
        title: 'Python for Everybody Specialization',
        platform: 'Coursera',
        rating: 4.8,
        duration: '8 months',
        skill: 'Python',
        url: 'https://www.coursera.org/specializations/python',
        instructor: 'University of Michigan',
        price: 'Free to audit'
      }
    ],
    'AWS': [
      {
        title: 'AWS Certified Solutions Architect',
        platform: 'Udemy',
        rating: 4.7,
        duration: '27 hours',
        skill: 'AWS',
        url: 'https://www.udemy.com/course/aws-certified-solutions-architect-associate/',
        instructor: 'Stephane Maarek',
        price: '$19.99'
      },
      {
        title: 'AWS Cloud Practitioner Essentials',
        platform: 'Coursera',
        rating: 4.6,
        duration: '6 weeks',
        skill: 'AWS',
        url: 'https://www.coursera.org/learn/aws-cloud-practitioner-essentials',
        instructor: 'Amazon Web Services',
        price: 'Free to audit'
      }
    ],
    'Docker': [
      {
        title: 'Docker and Kubernetes: The Complete Guide',
        platform: 'Udemy',
        rating: 4.6,
        duration: '22 hours',
        skill: 'Docker',
        url: 'https://www.udemy.com/course/docker-and-kubernetes-the-complete-guide/',
        instructor: 'Stephen Grider',
        price: '$19.99'
      }
    ],
    'Machine Learning': [
      {
        title: 'Machine Learning A-Z',
        platform: 'Udemy',
        rating: 4.5,
        duration: '42 hours',
        skill: 'Machine Learning',
        url: 'https://www.udemy.com/course/machinelearning/',
        instructor: 'Kirill Eremenko',
        price: '$19.99'
      },
      {
        title: 'Machine Learning Specialization',
        platform: 'Coursera',
        rating: 4.9,
        duration: '3 months',
        skill: 'Machine Learning',
        url: 'https://www.coursera.org/specializations/machine-learning-introduction',
        instructor: 'Stanford & DeepLearning.AI',
        price: 'Free to audit'
      }
    ],
    'Data Science': [
      {
        title: 'Data Science Bootcamp',
        platform: 'Udemy',
        rating: 4.6,
        duration: '31 hours',
        skill: 'Data Science',
        url: 'https://www.udemy.com/course/the-data-science-course-complete-data-science-bootcamp/',
        instructor: '365 Careers',
        price: '$19.99'
      }
    ],
    'UI/UX Design': [
      {
        title: 'Google UX Design Professional Certificate',
        platform: 'Coursera',
        rating: 4.8,
        duration: '6 months',
        skill: 'UI/UX Design',
        url: 'https://www.coursera.org/professional-certificates/google-ux-design',
        instructor: 'Google',
        price: 'Free to audit'
      }
    ],
    'default': [
      {
        title: 'Full Stack Web Development Bootcamp',
        platform: 'Udemy',
        rating: 4.7,
        duration: '65 hours',
        skill: 'Full Stack',
        url: 'https://www.udemy.com/course/the-complete-web-development-bootcamp/',
        instructor: 'Dr. Angela Yu',
        price: '$19.99'
      },
      {
        title: 'Meta Full-Stack Engineer Certificate',
        platform: 'Coursera',
        rating: 4.6,
        duration: '7 months',
        skill: 'Full Stack',
        url: 'https://www.coursera.org/professional-certificates/meta-full-stack-engineer',
        instructor: 'Meta',
        price: 'Free to audit'
      }
    ]
  };

  // Try to find matching courses
  const normalizedSkill = skill.toLowerCase();
  for (const [key, courses] of Object.entries(courseDatabase)) {
    if (normalizedSkill.includes(key.toLowerCase())) {
      return courses;
    }
  }

  return courseDatabase['default'];
};

// Salary data API (using a free API or mock data with realistic ranges)
export interface SalaryData {
  min: number;
  max: number;
  median: number;
  currency: string;
  location: string;
}

// Realistic salary data based on Indian market research
export const getSalaryData = (jobTitle: string, location: string = 'India'): SalaryData => {
  const salaryDatabase: Record<string, SalaryData> = {
    'software engineer': { min: 800000, max: 2500000, median: 1500000, currency: '₹', location },
    'frontend developer': { min: 600000, max: 2000000, median: 1200000, currency: '₹', location },
    'backend developer': { min: 700000, max: 2200000, median: 1400000, currency: '₹', location },
    'full stack developer': { min: 800000, max: 2500000, median: 1600000, currency: '₹', location },
    'react developer': { min: 700000, max: 2000000, median: 1300000, currency: '₹', location },
    'node.js developer': { min: 750000, max: 2100000, median: 1400000, currency: '₹', location },
    'python developer': { min: 800000, max: 2400000, median: 1500000, currency: '₹', location },
    'data scientist': { min: 900000, max: 3000000, median: 1800000, currency: '₹', location },
    'machine learning engineer': { min: 1200000, max: 3500000, median: 2200000, currency: '₹', location },
    'devops engineer': { min: 850000, max: 2800000, median: 1700000, currency: '₹', location },
    'cloud architect': { min: 1500000, max: 4000000, median: 2500000, currency: '₹', location },
    'product manager': { min: 1000000, max: 3000000, median: 1800000, currency: '₹', location },
    'ux designer': { min: 600000, max: 1800000, median: 1100000, currency: '₹', location },
    'ui designer': { min: 500000, max: 1500000, median: 900000, currency: '₹', location },
    'product designer': { min: 700000, max: 2000000, median: 1200000, currency: '₹', location },
    'data analyst': { min: 450000, max: 1200000, median: 700000, currency: '₹', location },
    'cybersecurity analyst': { min: 700000, max: 2000000, median: 1200000, currency: '₹', location },
    'mobile developer': { min: 700000, max: 2200000, median: 1400000, currency: '₹', location },
    'ios developer': { min: 800000, max: 2500000, median: 1500000, currency: '₹', location },
    'android developer': { min: 750000, max: 2200000, median: 1400000, currency: '₹', location },
  };

  const normalizedTitle = jobTitle.toLowerCase();
  
  // Find matching job title
  for (const [key, data] of Object.entries(salaryDatabase)) {
    if (normalizedTitle.includes(key)) {
      return data;
    }
  }

  // Default salary data
  return { min: 60000, max: 150000, median: 95000, currency: 'USD', location };
};

// Enhanced Skills database with live data and road map
export interface Skill {
  name: string;
  level: number;
  category: string;
  prerequisites?: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  timeToLearn: string;
  demandScore: number;
  trending: boolean;
  resources?: SkillResource[];
}

export interface SkillResource {
  type: 'course' | 'tutorial' | 'documentation' | 'project';
  title: string;
  url: string;
  duration?: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface RoadMapStep {
  id: string;
  title: string;
  description: string;
  skills: Skill[];
  duration: string;
  completed: boolean;
  dependencies?: string[];
  projects?: Project[];
}

export interface Project {
  title: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  skills: string[];
  githubUrl?: string;
}

// Live market data simulation (in real app, this would come from APIs)
export const getMarketDemandData = async (skillName: string) => {
  // Simulate API call to get real-time demand data
  const demandData: Record<string, number> = {
    'JavaScript': 95,
    'JavaScript/TypeScript': 93,
    'TypeScript': 88,
    'React': 92,
    'Node.js': 85,
    'Python': 94,
    'AWS': 87,
    'Docker': 78,
    'GraphQL': 73,
    'Machine Learning': 91,
    'Kubernetes': 76,
    'Next.js': 82,
  };
  
  return {
    skill: skillName,
    demandScore: demandData[skillName] || 70,
    trend: Math.random() > 0.5 ? 'up' : 'stable',
    jobPostings: Math.floor(Math.random() * 5000) + 500, // Indian job market
    averageSalary: Math.floor(Math.random() * 2000000) + 800000, // Indian salary range in ₹
  };
};

export const getSkillsForRole = (role: string): Skill[] => {
  const skillsDatabase: Record<string, Skill[]> = {
    'software engineer': [
      { 
        name: 'JavaScript/TypeScript', 
        level: 80, 
        category: 'Language',
        prerequisites: [],
        difficulty: 'Intermediate',
        timeToLearn: '3-6 months',
        demandScore: 92,
        trending: true,
        resources: [
          {
            type: 'course',
            title: 'JavaScript: The Complete Guide',
            url: 'https://example.com/js-course',
            duration: '40 hours',
            difficulty: 'Beginner'
          }
        ]
      },
      { 
        name: 'React/Vue/Angular', 
        level: 85, 
        category: 'Frontend',
        prerequisites: ['JavaScript/TypeScript', 'HTML/CSS'],
        difficulty: 'Intermediate',
        timeToLearn: '2-4 months',
        demandScore: 88,
        trending: true
      },
      { 
        name: 'Node.js', 
        level: 80, 
        category: 'Backend',
        prerequisites: ['JavaScript/TypeScript'],
        difficulty: 'Intermediate',
        timeToLearn: '2-3 months',
        demandScore: 85,
        trending: false
      },
      { 
        name: 'Git/GitHub', 
        level: 85, 
        category: 'Tools',
        prerequisites: [],
        difficulty: 'Beginner',
        timeToLearn: '2-4 weeks',
        demandScore: 95,
        trending: false
      },
      { 
        name: 'SQL/Databases', 
        level: 75, 
        category: 'Database',
        prerequisites: [],
        difficulty: 'Intermediate',
        timeToLearn: '2-3 months',
        demandScore: 78,
        trending: false
      },
      { 
        name: 'System Design', 
        level: 70, 
        category: 'Architecture',
        prerequisites: ['Node.js', 'SQL/Databases'],
        difficulty: 'Advanced',
        timeToLearn: '6-12 months',
        demandScore: 82,
        trending: true
      },
    ],
    'frontend developer': [
      { 
        name: 'JavaScript/TypeScript', 
        level: 95, 
        category: 'Language',
        prerequisites: [],
        difficulty: 'Intermediate',
        timeToLearn: '3-6 months',
        demandScore: 94,
        trending: true
      },
      { 
        name: 'React', 
        level: 90, 
        category: 'Framework',
        prerequisites: ['JavaScript/TypeScript', 'HTML/CSS'],
        difficulty: 'Intermediate',
        timeToLearn: '2-4 months',
        demandScore: 92,
        trending: true
      },
      { 
        name: 'HTML/CSS', 
        level: 95, 
        category: 'Core',
        prerequisites: [],
        difficulty: 'Beginner',
        timeToLearn: '1-2 months',
        demandScore: 88,
        trending: false
      },
      { 
        name: 'State Management', 
        level: 80, 
        category: 'Architecture',
        prerequisites: ['React', 'JavaScript/TypeScript'],
        difficulty: 'Intermediate',
        timeToLearn: '1-2 months',
        demandScore: 75,
        trending: false
      },
      { 
        name: 'Responsive Design', 
        level: 85, 
        category: 'Design',
        prerequisites: ['HTML/CSS'],
        difficulty: 'Beginner',
        timeToLearn: '2-4 weeks',
        demandScore: 82,
        trending: false
      },
      { 
        name: 'Build Tools', 
        level: 75, 
        category: 'Tools',
        prerequisites: ['JavaScript/TypeScript'],
        difficulty: 'Intermediate',
        timeToLearn: '2-4 weeks',
        demandScore: 78,
        trending: false
      },
    ],
    'backend developer': [
      { 
        name: 'Node.js/Python/Java', 
        level: 90, 
        category: 'Language',
        prerequisites: [],
        difficulty: 'Intermediate',
        timeToLearn: '4-6 months',
        demandScore: 87,
        trending: false
      },
      { 
        name: 'REST APIs', 
        level: 90, 
        category: 'API',
        prerequisites: ['Node.js/Python/Java'],
        difficulty: 'Intermediate',
        timeToLearn: '2-3 months',
        demandScore: 89,
        trending: false
      },
      { 
        name: 'SQL/NoSQL', 
        level: 85, 
        category: 'Database',
        prerequisites: [],
        difficulty: 'Intermediate',
        timeToLearn: '2-3 months',
        demandScore: 83,
        trending: false
      },
      { 
        name: 'Microservices', 
        level: 75, 
        category: 'Architecture',
        prerequisites: ['REST APIs', 'Docker/Kubernetes'],
        difficulty: 'Advanced',
        timeToLearn: '4-6 months',
        demandScore: 79,
        trending: true
      },
      { 
        name: 'Docker/Kubernetes', 
        level: 70, 
        category: 'DevOps',
        prerequisites: [],
        difficulty: 'Advanced',
        timeToLearn: '3-4 months',
        demandScore: 82,
        trending: true
      },
      { 
        name: 'Message Queues', 
        level: 65, 
        category: 'Backend',
        prerequisites: ['REST APIs'],
        difficulty: 'Intermediate',
        timeToLearn: '1-2 months',
        demandScore: 72,
        trending: false
      },
    ],
    'full stack developer': [
      { 
        name: 'React/Next.js', 
        level: 85, 
        category: 'Frontend',
        prerequisites: ['JavaScript/TypeScript', 'HTML/CSS'],
        difficulty: 'Intermediate',
        timeToLearn: '3-5 months',
        demandScore: 90,
        trending: true
      },
      { 
        name: 'Node.js', 
        level: 80, 
        category: 'Backend',
        prerequisites: ['JavaScript/TypeScript'],
        difficulty: 'Intermediate',
        timeToLearn: '2-3 months',
        demandScore: 85,
        trending: false
      },
      { 
        name: 'TypeScript', 
        level: 80, 
        category: 'Language',
        prerequisites: ['JavaScript'],
        difficulty: 'Intermediate',
        timeToLearn: '1-2 months',
        demandScore: 88,
        trending: true
      },
      { 
        name: 'Databases', 
        level: 75, 
        category: 'Database',
        prerequisites: [],
        difficulty: 'Intermediate',
        timeToLearn: '2-3 months',
        demandScore: 78,
        trending: false
      },
      { 
        name: 'API Design', 
        level: 75, 
        category: 'API',
        prerequisites: ['REST APIs', 'Node.js'],
        difficulty: 'Intermediate',
        timeToLearn: '2-3 months',
        demandScore: 81,
        trending: false
      },
      { 
        name: 'Cloud Services', 
        level: 70, 
        category: 'DevOps',
        prerequisites: [],
        difficulty: 'Intermediate',
        timeToLearn: '3-4 months',
        demandScore: 84,
        trending: true
      },
    ],
    'data scientist': [
      { 
        name: 'Python', 
        level: 95, 
        category: 'Language',
        prerequisites: [],
        difficulty: 'Intermediate',
        timeToLearn: '3-4 months',
        demandScore: 94,
        trending: true
      },
      { 
        name: 'Machine Learning', 
        level: 90, 
        category: 'ML',
        prerequisites: ['Python', 'Statistics'],
        difficulty: 'Advanced',
        timeToLearn: '6-12 months',
        demandScore: 91,
        trending: true
      },
      { 
        name: 'SQL', 
        level: 85, 
        category: 'Database',
        prerequisites: [],
        difficulty: 'Beginner',
        timeToLearn: '1-2 months',
        demandScore: 83,
        trending: false
      },
      { 
        name: 'Data Visualization', 
        level: 80, 
        category: 'Visualization',
        prerequisites: ['Python'],
        difficulty: 'Intermediate',
        timeToLearn: '2-3 months',
        demandScore: 86,
        trending: true
      },
      { 
        name: 'Statistics', 
        level: 85, 
        category: 'Math',
        prerequisites: [],
        difficulty: 'Intermediate',
        timeToLearn: '3-4 months',
        demandScore: 88,
        trending: false
      },
      { 
        name: 'Deep Learning', 
        level: 70, 
        category: 'ML',
        prerequisites: ['Machine Learning', 'Python'],
        difficulty: 'Advanced',
        timeToLearn: '6-8 months',
        demandScore: 89,
        trending: true
      },
    ],
    'product designer': [
      { 
        name: 'Figma/Sketch', 
        level: 95, 
        category: 'Design',
        prerequisites: [],
        difficulty: 'Beginner',
        timeToLearn: '1-2 months',
        demandScore: 91,
        trending: true
      },
      { 
        name: 'User Research', 
        level: 85, 
        category: 'UX',
        prerequisites: [],
        difficulty: 'Intermediate',
        timeToLearn: '2-3 months',
        demandScore: 84,
        trending: false
      },
      { 
        name: 'Prototyping', 
        level: 90, 
        category: 'Design',
        prerequisites: ['Figma/Sketch'],
        difficulty: 'Intermediate',
        timeToLearn: '1-2 months',
        demandScore: 87,
        trending: false
      },
      { 
        name: 'Design Systems', 
        level: 80, 
        category: 'Design',
        prerequisites: ['Figma/Sketch', 'Prototyping'],
        difficulty: 'Advanced',
        timeToLearn: '3-4 months',
        demandScore: 82,
        trending: true
      },
      { 
        name: 'Visual Design', 
        level: 85, 
        category: 'UI',
        prerequisites: ['Figma/Sketch'],
        difficulty: 'Intermediate',
        timeToLearn: '2-3 months',
        demandScore: 86,
        trending: false
      },
      { 
        name: 'HTML/CSS Basics', 
        level: 60, 
        category: 'Frontend',
        prerequisites: [],
        difficulty: 'Beginner',
        timeToLearn: '2-4 weeks',
        demandScore: 75,
        trending: false
      },
    ],
    'devops engineer': [
      { 
        name: 'Docker/Kubernetes', 
        level: 90, 
        category: 'Container',
        prerequisites: [],
        difficulty: 'Advanced',
        timeToLearn: '4-6 months',
        demandScore: 88,
        trending: true
      },
      { 
        name: 'AWS/Azure/GCP', 
        level: 85, 
        category: 'Cloud',
        prerequisites: [],
        difficulty: 'Intermediate',
        timeToLearn: '3-5 months',
        demandScore: 90,
        trending: true
      },
      { 
        name: 'CI/CD Pipelines', 
        level: 90, 
        category: 'Automation',
        prerequisites: ['Docker/Kubernetes'],
        difficulty: 'Intermediate',
        timeToLearn: '2-3 months',
        demandScore: 86,
        trending: false
      },
      { 
        name: 'Linux', 
        level: 85, 
        category: 'OS',
        prerequisites: [],
        difficulty: 'Intermediate',
        timeToLearn: '2-3 months',
        demandScore: 83,
        trending: false
      },
      { 
        name: 'Terraform/IaC', 
        level: 80, 
        category: 'Infrastructure',
        prerequisites: ['AWS/Azure/GCP'],
        difficulty: 'Intermediate',
        timeToLearn: '2-3 months',
        demandScore: 85,
        trending: true
      },
      { 
        name: 'Monitoring', 
        level: 75, 
        category: 'Observability',
        prerequisites: ['CI/CD Pipelines'],
        difficulty: 'Intermediate',
        timeToLearn: '1-2 months',
        demandScore: 81,
        trending: false
      },
    ],
    'default': [
      { 
        name: 'JavaScript', 
        level: 80, 
        category: 'Language',
        prerequisites: [],
        difficulty: 'Beginner',
        timeToLearn: '2-3 months',
        demandScore: 90,
        trending: false
      },
      { 
        name: 'React', 
        level: 75, 
        category: 'Frontend',
        prerequisites: ['JavaScript', 'HTML/CSS'],
        difficulty: 'Intermediate',
        timeToLearn: '2-4 months',
        demandScore: 92,
        trending: true
      },
      { 
        name: 'Node.js', 
        level: 70, 
        category: 'Backend',
        prerequisites: ['JavaScript'],
        difficulty: 'Intermediate',
        timeToLearn: '2-3 months',
        demandScore: 85,
        trending: false
      },
      { 
        name: 'Git', 
        level: 85, 
        category: 'Tools',
        prerequisites: [],
        difficulty: 'Beginner',
        timeToLearn: '1-2 weeks',
        demandScore: 95,
        trending: false
      },
      { 
        name: 'SQL', 
        level: 70, 
        category: 'Database',
        prerequisites: [],
        difficulty: 'Beginner',
        timeToLearn: '1-2 months',
        demandScore: 83,
        trending: false
      },
      { 
        name: 'Problem Solving', 
        level: 90, 
        category: 'Soft Skills',
        prerequisites: [],
        difficulty: 'Advanced',
        timeToLearn: 'Ongoing',
        demandScore: 98,
        trending: false
      },
    ]
  };

  const normalizedRole = role.toLowerCase();
  
  for (const [key, skills] of Object.entries(skillsDatabase)) {
    if (normalizedRole.includes(key)) {
      return skills;
    }
  }

  return skillsDatabase['default'];
};

// Generate personalized road map based on skills
export const generateRoadMap = async (role: string): Promise<RoadMapStep[]> => {
  const skills = getSkillsForRole(role);
  
  // Group skills by difficulty and prerequisites to create learning path
  const roadMap: RoadMapStep[] = [
    {
      id: 'foundation',
      title: 'Foundation Skills',
      description: 'Build the fundamental knowledge required for your career path',
      skills: skills.filter(skill => skill.difficulty === 'Beginner'),
      duration: '2-3 months',
      completed: false,
      projects: [
        {
          title: 'Personal Portfolio Website',
          description: 'Create a responsive portfolio website showcasing your projects',
          difficulty: 'Beginner',
          duration: '2 weeks',
          skills: ['HTML/CSS', 'JavaScript'],
          githubUrl: 'https://github.com/example/portfolio'
        }
      ]
    },
    {
      id: 'core',
      title: 'Core Development',
      description: 'Master the essential technologies and frameworks',
      skills: skills.filter(skill => skill.difficulty === 'Intermediate'),
      duration: '4-6 months',
      completed: false,
      dependencies: ['foundation'],
      projects: [
        {
          title: 'Full-Stack Web Application',
          description: 'Build a complete web application with database integration',
          difficulty: 'Intermediate',
          duration: '4 weeks',
          skills: ['React', 'Node.js', 'Database'],
          githubUrl: 'https://github.com/example/webapp'
        }
      ]
    },
    {
      id: 'advanced',
      title: 'Advanced Topics',
      description: 'Learn advanced concepts and specialized skills',
      skills: skills.filter(skill => skill.difficulty === 'Advanced'),
      duration: '6-12 months',
      completed: false,
      dependencies: ['core'],
      projects: [
        {
          title: 'Enterprise-Level System',
          description: 'Design and implement a scalable enterprise system',
          difficulty: 'Advanced',
          duration: '8 weeks',
          skills: ['System Design', 'Cloud Services', 'Microservices'],
          githubUrl: 'https://github.com/example/enterprise'
        }
      ]
    }
  ];

  return roadMap;
};

// Get live skill trends from market data
export const getSkillTrends = async (): Promise<any[]> => {
  // Simulate real-time trend data
  return [
    { skill: 'React', trend: 'up', change: '+12%', demand: 'Very High' },
    { skill: 'TypeScript', trend: 'up', change: '+18%', demand: 'High' },
    { skill: 'Python', trend: 'stable', change: '+5%', demand: 'Very High' },
    { skill: 'AWS', trend: 'up', change: '+15%', demand: 'High' },
    { skill: 'Docker', trend: 'stable', change: '+8%', demand: 'Medium' },
    { skill: 'GraphQL', trend: 'up', change: '+22%', demand: 'Growing' },
  ];
};

// Search suggestions based on popular roles
export const getSearchSuggestions = (): string[] => [
  'Software Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'React Developer',
  'Node.js Developer',
  'Python Developer',
  'Data Scientist',
  'Machine Learning Engineer',
  'DevOps Engineer',
  'Cloud Architect',
  'Product Manager',
  'UX Designer',
  'UI Designer',
  'Product Designer',
  'Data Analyst',
  'Cybersecurity Analyst',
  'Mobile Developer',
  'iOS Developer',
  'Android Developer',
];
