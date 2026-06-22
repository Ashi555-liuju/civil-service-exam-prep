/**
 * Type declarations for Civil Service Prep & AI Interview Assistant
 */

// 1. Current Politics & Quizzes
export interface Hotspot {
  id: string;
  title: string;
  date: string;
  source: string;
  summary: string;
  keyPoints: string[]; // Highly-probable exam test points
  category: '经济发展' | '科技创新' | '生态文明' | '民生保障' | '大政方针' | '乡村振兴';
  content: string;
}

export interface QuizQuestion {
  id: string;
  hotspotId?: string;
  type: 'select-single' | 'fill-blank';
  question: string;
  options?: string[]; // Needed for select-single
  correctAnswer: string; // "A"/"B"/"C"/"D" or text for fill-in-the-blank
  explanation: string;
  tag: string;
}

export interface WrongRecord {
  id: string;
  questionId: string;
  questionText: string;
  userAnswer: string;
  correctAnswer: string;
  timestamp: number;
}

// 2. AI Interview Simulator
export interface InterviewQuestion {
  id: string;
  category: '综合分析' | '人际关系' | '组织协调' | '应急应变' | '情景模拟';
  system: '综合通用' | '税务系统' | '海关系统' | '铁路公安' | '海事局';
  title: string;
  material?: string; // Optional context background
  thinkingTime: number; // in seconds (e.g. 180)
  answeringTime: number; // in seconds (e.g. 240)
  scoringKeyPoints: string[]; // Standard evaluation keywords
}

export interface InterviewEvaluation {
  score: number;
  logicScore: number;
  policyScore: number; //政策理论 & 专业术语
  timeScore: number; //时间与控制
  generalFeedback: string;
  logicFeedback: string;
  policyFeedback: string;
  timeFeedback: string;
  exemplaryOutline: string; // Recommended outline
  policyTermsUsed: string[]; // Policy terms candidate used or should have
}

// 3. Job Competition
export interface JobPosition {
  id: string;
  code: string; // 岗位代码
  department: string; // 招录机关
  name: string; // 职位名称
  level: '中央' | '省级' | '市级' | '县区级' | '乡镇级';
  location: string; // 地区 (e.g. 北京, 深圳)
  major: string[]; // 限制专业
  degree: '大专及以上' | '本科及以上' | '仅限本科' | '研究生及以上' | '仅限硕士';
  partyMemberReq: boolean; // 是否党员限制
  grassrootsReqYears: number; // 基层工作经验最低年限 (0 means no limit)
  history: {
    year: number;
    headcount: number; // 招人数
    applicants: number; // 报名人数
    competitionRatio: number; // 竞争比
    minEntryScore: number; // 最小进面分数线
  }[];
}

// 4. Success Timeline
export interface ExperienceTimelineItem {
  id: string;
  author: string;
  title: string;
  examType: string; // 国考, 省考
  stats: string; // "行测83.5 申论76" or similar
  tags: string[]; // "在职备考", "三个月上岸", "二战上岸", "零基础"
  overallTips: string;
  milestones: {
    stage: '基础阶段' | '强化练习' | '模考冲刺' | '复试阶段';
    months: string;
    schedule: string; // Daily routine summary
    materials: string[]; // Effective books, apps, courses
    traps: string[]; // Pitfalls to avoid
  }[];
  materialRatings: {
    name: string;
    rating: 1 | 2 | 3 | 4 | 5;
    comment: string;
    isTrap: boolean; // 是否是“避坑课程/资料”
  }[];
}
