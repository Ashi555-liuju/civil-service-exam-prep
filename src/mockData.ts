import { Hotspot, QuizQuestion, InterviewQuestion, JobPosition, ExperienceTimelineItem } from './types';

// 1. 时政热点 mock数据
export const MOCK_HOTSPOTS: Hotspot[] = [
  {
    id: 'hs-1',
    title: '加快发展新质生产力 重塑中国高质量增长引擎',
    date: '2026-03-12',
    source: '人民日报深度时评',
    category: '科技创新',
    summary: '新质生产力由技术革命性突破、生产要素创新性配置、产业深度转型升级而催生，以劳动者、劳动资料、劳动对象及其优化组合的跃升为基本内涵，以全要素生产率大幅提升为核心标志，其本质是绿色和先进生产力。',
    keyPoints: [
      '核心标志：全要素生产率（TFP）的大幅提升。',
      '本质特征：高科技、高效能、高质量，符合新发展理念，本质是先进绿色生产力。',
      '三大动力：技术革命性突破、生产要素创新性配置、产业深度转型升级。',
      '实践要求：因地制宜，统筹传统产业升级、新兴产业壮大以及未来产业布局，避开一哄而上。'
    ],
    content: '发展新质生产力是推动高质量发展的内在要求和重要着力点。进入2026年，我国科技自立自强取得重要阶段性进展，以人工智能、绿色低碳、高端制造为代表的未来产业加速成型。必须继续做好创新这篇大文章，推动新质生产力加快发展。这需要我们在高水平对外开放中激发创新，深化体制改革打破制约创新的各种条条框框，畅通教育、科技、人才的良性循环。'
  },
  {
    id: 'hs-2',
    title: '中央一号文件强调高水平建设农业强国 稳住“三农”基本盘',
    date: '2026-02-05',
    source: '求是网',
    category: '乡村振兴',
    summary: '2026年中央一号文件聚焦全面推进乡村振兴。突出把握两条底线：确保国家粮食安全、确保不发生规模性返贫。着力提升乡村数字化治理水平，构建多元、现代、绿色兼备的乡村产业发展体系。',
    keyPoints: [
      '核心底线：确保国家粮食安全、确保不发生规模性返贫。',
      '重点抓手：大力推广高标准农田建设，提高农业防灾减灾救灾能力。',
      '乡村治理：深入推广“积分制”、“清单制”，利用数字化赋能基层政务。',
      '土地制度：稳步推进第二轮土地承包到期后再延长30年试点工作。'
    ],
    content: '强国必先强农，农强方能国强。文件强调，要学习运用“千万工程”经验，结合各地实际因地制宜推进农村人居环境改造。要牢牢守住耕地红线，严厉克制耕地非农化、非粮化，增加重要农产品多元化供给，培育多业态并存的现代家庭农场。'
  },
  {
    id: 'hs-3',
    title: '《数字中国建设整体布局规划》深入推进行政审批“一次不用跑”',
    date: '2026-04-20',
    source: '新华社',
    category: '大政方针',
    summary: '我国全面推广以大模型政务助手、区块链存证、多模态智能审批为核心的高效办事流程。推进政务数据共治、普惠便民服务无断点下沉，力争打通国家治理数字化转型的“最后一公里”。',
    keyPoints: [
      '总体构架：统筹“数字党建、数字政府、数字社会、数字文化、数字生态”协同推进。',
      '数据底座：建设高容量全国一体化算力体系（即“东数西算”纵深演进）。',
      '政务便民：全面推进高效一件事集成办理，打通部委数据孤岛。'
    ],
    content: '数字化转型是党和国家机构现代化的关键。各地方政府依托智能技术精简繁冗审批流程，这不仅提高了行政效能，也极具针对性地压缩了违规创租的空间。要警惕形式主义向数字领域转移，坚决杜绝“空壳App”和“指尖浮夸”。'
  },
  {
    id: 'hs-4',
    title: '推进“人口高质量发展” 促进生育、养老、创新生态协同落地',
    date: '2026-01-18',
    source: '国家统计局及光明日报',
    category: '民生保障',
    summary: '当前我国人口发展呈现出少子化、老龄化、区域人口增减分化的显著特征。要以“人口高质量发展”支撑中国式现代化，必须从纯粹的红利数量观转变为质量和红利并重的科学支撑逻辑。',
    keyPoints: [
      '核心转变：由“数量红利（劳动力供给粗放）”全面升级为“质量红利（高素质、高专业技能）”。',
      '政策抓手：完善普惠性托育、托幼保障体系；全要素实施积极应对人口老龄化国家战略。',
      '教育保障：统筹普职协调，延长国民平均受教育年限和终身学习水平。'
    ],
    content: '人口素质是决定生产力素质和民族持久创新潜能的核心基石。为了稳固生育底仓，应当加快推动生育医疗补贴、弹性产假和优质学区资源分配机制的实质性改革，最大化减轻年轻一代的后顾之忧。'
  }
];

// 2. 时政配套练习题
export const MOCK_QUIZZES: QuizQuestion[] = [
  {
    id: 'q-1',
    hotspotId: 'hs-1',
    type: 'select-single',
    question: '发展新质生产力的核心标志是什么？',
    options: [
      'A. 劳动力人口的净增长',
      'B. 传统重资产化工的大力扩张',
      'C. 全要素生产率的大幅提升',
      'D. 流通领域金融衍生品的多样化'
    ],
    correctAnswer: 'C',
    explanation: '根据中央最新精神，发展新质生产力要以全要素生产率（TFP）的大幅提升为必然和核心标志，体现了由数量红利向质量效率驱动的质变。',
    tag: '新质生产力'
  },
  {
    id: 'q-2',
    hotspotId: 'hs-1',
    type: 'select-single',
    question: '关于新质生产力，以下表述不正确的是：',
    options: [
      'A. 其本质是先进绿色生产力',
      'B. 其关键在于要全面取消传统手工制造业，完全由AI接管',
      'C. 催生动力包含技术革命性突破和生产要素创新性配置',
      'D. 需要因地制宜，避免不顾实际情况一哄而上'
    ],
    correctAnswer: 'B',
    explanation: '催生新质生产力并不代表盲目将传统手工业、制造业全盘消灭，而应当因地制宜推动其升级和技术赋能，全面替代传统属于极其激进的极端形式，是不科学的。',
    tag: '新质生产力'
  },
  {
    id: 'q-3',
    hotspotId: 'hs-2',
    type: 'select-single',
    question: '2026年中央一号文件强调底线思维。突出把握的“两条底线”是指什么？',
    options: [
      'A. 乡村产业多元化、严禁农村居民迁入城市',
      'B. 确保国家粮食安全、确保不发生规模性返贫',
      'C. 普及农村高等教育、确保土地完全公有化',
      'D. 开展美丽乡村卫生评比、确保农产品全部走电商渠道'
    ],
    correctAnswer: 'B',
    explanation: '中央一号文件一贯指明，三农工作的底仓和防线是：不仅口粮安全必须确保（守耕地、足粮食），也必须坚实确保不发生规模性群体复贫返贫。',
    tag: '乡村振兴'
  },
  {
    id: 'q-4',
    hotspotId: 'hs-3',
    type: 'fill-blank',
    question: '在《数字中国建设整体布局规划》中，旨在协调东部算力资源与中西部能源优势，重点协同推进的全国智能基础设施战略是“_____”。',
    correctAnswer: '东数西算',
    explanation: '“东数西算”正如南水北调、西气东输般将数字中国的庞大承载和高算力业务导向中西部富足的风光能源地区，优化要素分配。',
    tag: '数字政府'
  },
  {
    id: 'q-5',
    hotspotId: 'hs-4',
    type: 'select-single',
    question: '伴随着少子化和老龄化深化，我国人口红利的关键应当转变为：',
    options: [
      'A. 限制育龄青年城市化比例以保护农村留守劳力',
      'B. 快速放任落后产业大搞资本密集而牺牲劳动力福利',
      'C. 人才红利，即质量红利和高技能、知识型产业大转型',
      'D. 加大海外低端劳务工人引进以维持廉价人工优势'
    ],
    correctAnswer: 'C',
    explanation: '人口发展由传统的纯体力、低门槛“规模红利”，进阶为“人才、知识、效率质量红利”，是支撑中国式高质量和精细化现代化的客观需要。',
    tag: '民生保障'
  }
];

// 3. 面试真题 mock数据
export const MOCK_INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'it-1',
    category: '综合分析',
    system: '综合通用',
    title: '“一刀切”不仅会严重损害基层群众的切身利益，还会诱发形式主义和官僚主义蔓延，在一定程度上消磨政策生命力。对此，请结合实际谈谈你对治理基层治理中“一刀切”现象的看法。',
    thinkingTime: 180,
    answeringTime: 240,
    scoringKeyPoints: [
      '找准根源：说明“一刀切”的成因在于功利政绩观、责任推诿、懒政思维与考评导向偏失。',
      '阐明危害：伤害政民互信，扭曲中央好政策，增加群众办事负担。',
      '给出对策：树立以人民为中心的发展思想，精细考评机制，建立容错纠错清单，坚持实事求是。'
    ]
  },
  {
    id: 'it-2',
    category: '组织协调',
    system: '税务系统',
    title: '近两年，为了贯彻普惠性减税降费优惠红利，我局计划在辖区内工业园举办主题为“税惠赋能科技企业，惠企红利精准落袋”的宣讲会。局领导让你负责，并在宣讲会中增设“现场答辩”和“一对一精准诊治”环节。请问你会如何筹划并确保活动效果？',
    thinkingTime: 180,
    answeringTime: 240,
    scoringKeyPoints: [
      '前期调研：精准梳理工业园区高新技术企业的特征与高频涉税痛点。',
      '流程掌控：活动分为预热匹配、集中亮点宣讲、现场多向互动诊疗三个精细阶段。',
      '创新环节：“一对一精准诊治”中合理配置资深业务骨干，避免拥堵和敷衍。',
      '效果转化：建立后续一对一跟进台账，收集企业评议回执，保持红利常态供给。'
    ]
  },
  {
    id: 'it-3',
    category: '应急应变',
    system: '海关系统',
    title: '在某口岸大厅中，有多名出入境旅客因排队办理加急检疫报关时间过长而情绪激动。此时，突遇窗口业务系统突发断电黑屏故障，现场一片混乱，有旅客掏出手机拍视频准备传到网上。作为当班值班组长，请问你该如何处置？',
    thinkingTime: 150,
    answeringTime: 180,
    scoringKeyPoints: [
      '稳定情绪：立即对大厅进行紧急广播、分区安抚，解释系统属于突发断电故障，正核实处置。',
      '双轨协同：通知技术部门1分钟内切换副电源，或迅速开启临时“手工应急登记窗口”，防止积压。',
      '舆论引导：对拍照旅客做好情绪疏导与合规警示，重在以高效透明现场行动展示公信和透明度。',
      '长效复盘：分析故障起因，升级物理线路冗余，保障下不为例。'
    ]
  },
  {
    id: 'it-4',
    category: '情景模拟',
    system: '综合通用',
    title: '基层社区积极推行“垃圾精准分类，定时定点投放”政策。但有部分居民在晚上下班后图省事，偷偷把装有油污杂物的普通垃圾袋丢在绿色湿垃圾桶甚至丢在路口，导致气味难闻刺鼻，引来楼道居民邻里矛盾和反复投诉。作为网格工作员，请问你会如何登门沟通并劝解这些“图省事”的居民？请现场模拟。',
    thinkingTime: 180,
    answeringTime: 240,
    scoringKeyPoints: [
      '角色带入：语气要温和、切身站在对方作息角度着眼（在职下班太晚，垃圾门岗已关）。',
      '有情有理：解释垃圾任意抛掷的恶劣环境影响，及邻里投诉造成的实际关系矛盾。',
      '软硬兼顾：给出兼顾工作弹性的“出路”对策，如调整定点投放时间浮动，或联系网格流动垃圾车。',
      '模拟互动：体现亲和有理，不教条、不斥责，以服务者姿态切入获得其长效配合。'
    ]
  }
];

// 4. 真实参考岗位数据 (国考+省考)
export const MOCK_JOBS: JobPosition[] = [
  {
    id: 'job-1',
    code: '101001004',
    department: '国家税务总局深圳市税务局',
    name: '一级行政执法员（税费征收与管理）',
    level: '市级',
    location: '广东深圳',
    major: ['财政学类', '经济学类', '公共管理类', '工商管理类'],
    degree: '本科及以上',
    partyMemberReq: false,
    grassrootsReqYears: 0,
    history: [
      { year: 2025, headcount: 3, applicants: 450, competitionRatio: 150, minEntryScore: 132.5 },
      { year: 2024, headcount: 2, applicants: 360, competitionRatio: 180, minEntryScore: 135.2 },
      { year: 2023, headcount: 3, applicants: 512, competitionRatio: 170, minEntryScore: 130.8 }
    ]
  },
  {
    id: 'job-2',
    code: '202305012',
    department: '国家移民管理局深圳出入境边防检查总站',
    name: '深圳口岸边防检查一级警员',
    level: '市级',
    location: '广东深圳',
    major: ['计算机类', '法学类', '外语类'],
    degree: '仅限本科',
    partyMemberReq: true, // 限制党员
    grassrootsReqYears: 2, // 需要2年工作经验
    history: [
      { year: 2025, headcount: 5, applicants: 150, competitionRatio: 30, minEntryScore: 121.2 },
      { year: 2024, headcount: 4, applicants: 168, competitionRatio: 42, minEntryScore: 124.6 },
      { year: 2023, headcount: 6, applicants: 210, competitionRatio: 35, minEntryScore: 119.5 }
    ]
  },
  {
    id: 'job-3',
    code: '304106001',
    department: '中华人民共和国黄埔海关',
    name: '海关业务监管一级行政执法员',
    level: '市级',
    location: '广东广州',
    major: ['法学类', '交通运输类', '机械类'],
    degree: '本科及以上',
    partyMemberReq: false,
    grassrootsReqYears: 0,
    history: [
      { year: 2025, headcount: 1, applicants: 320, competitionRatio: 320, minEntryScore: 138.4 },
      { year: 2024, headcount: 1, applicants: 290, competitionRatio: 290, minEntryScore: 139.1 },
      { year: 2023, headcount: 2, applicants: 440, competitionRatio: 220, minEntryScore: 134.5 }
    ]
  },
  {
    id: 'job-4',
    code: '411210080',
    department: '中共北京市朝阳区委组织部',
    name: '一站式党建业务统筹主任科员',
    level: '县区级',
    location: '北京朝阳',
    major: ['公共管理类', '中国语言文学类', '社会学类'],
    degree: '研究生及以上',
    partyMemberReq: true,
    grassrootsReqYears: 2,
    history: [
      { year: 2025, headcount: 1, applicants: 85, competitionRatio: 85, minEntryScore: 128.5 },
      { year: 2024, headcount: 1, applicants: 92, competitionRatio: 92, minEntryScore: 131.2 },
      { year: 2023, headcount: 1, applicants: 104, competitionRatio: 104, minEntryScore: 125.4 }
    ]
  },
  {
    id: 'job-5',
    code: '520801004',
    department: '成都市武海区市场监督管理局',
    name: '食品药品稽查监察一级行政执法员',
    level: '县区级',
    location: '四川成都',
    major: ['食品科学与工程类', '药学类', '化学类', '法学类'],
    degree: '本科及以上',
    partyMemberReq: false,
    grassrootsReqYears: 0,
    history: [
      { year: 2025, headcount: 2, applicants: 280, competitionRatio: 140, minEntryScore: 129.2 },
      { year: 2024, headcount: 2, applicants: 310, competitionRatio: 155, minEntryScore: 131.6 },
      { year: 2023, headcount: 1, applicants: 195, competitionRatio: 195, minEntryScore: 126.8 }
    ]
  },
  {
    id: 'job-6',
    code: '610204001',
    department: '国家税务总局上海市浦东新区税务局',
    name: '基层税收精细化治理一科',
    level: '县区级',
    location: '上海浦东',
    major: ['数学类', '统计学类', '计算机类', '经济学类'],
    degree: '仅限硕士',
    partyMemberReq: false,
    grassrootsReqYears: 0,
    history: [
      { year: 2025, headcount: 4, applicants: 190, competitionRatio: 47.5, minEntryScore: 126.3 },
      { year: 2024, headcount: 3, applicants: 180, competitionRatio: 60, minEntryScore: 129.5 },
      { year: 2023, headcount: 3, applicants: 210, competitionRatio: 70, minEntryScore: 124.9 }
    ]
  },
  {
    id: 'job-7',
    code: '725102030',
    department: '长沙市芙蓉区发展和改革局',
    name: '产业投资统筹发展科科员',
    level: '县区级',
    location: '湖南长沙',
    major: ['不限专业', '不限'],
    degree: '本科及以上',
    partyMemberReq: false,
    grassrootsReqYears: 0,
    history: [
      { year: 2025, headcount: 1, applicants: 890, competitionRatio: 890, minEntryScore: 144.5 },
      { year: 2024, headcount: 1, applicants: 920, competitionRatio: 920, minEntryScore: 146.2 },
      { year: 2023, headcount: 1, applicants: 810, competitionRatio: 810, minEntryScore: 140.9 }
    ]
  }
];

// 5. 众包上岸经验 timeline
export const MOCK_EXPERIENCES: ExperienceTimelineItem[] = [
  {
    id: 'exp-1',
    author: '上岸老学长（税务138.5分）',
    title: '在职备考！每天3小时，我是如何做到在税务千军万马拔得头筹的',
    examType: '国考',
    stats: '行测 76.5 | 申论 62.0 | 面试 88.5',
    tags: ['在职备考', '半年战役', '行测75+', '税务系统'],
    overallTips: '在职的关键是时间切片管理与框架深度感悟。千万不要陷在题海里打疲劳战，要对各模块的必考经典模型烂熟于心。此外，税务面试非常注重精细化税惠服务，要在真题模拟中将专业术语和具体业务高度融合。',
    milestones: [
      {
        stage: '基础阶段',
        months: '前3个月',
        schedule: '每日晚8:00 - 11:00，雷打不动。行测方面重点突破五大板块：主旨分析、数量常用方程、逻辑削弱加强、资料速算估算。申论则精读真题的“单一题”（做法、原因、对策等）。',
        materials: ['《深圳市考行测经典500题合集》', '《二十大思想政策摘抄汇编》'],
        traps: ['狂看通俗鸡汤或基础精讲视频却不自己动笔算，到场提笔时脑中一片糨糊。']
      },
      {
        stage: '强化练习',
        months: '第4-5个月',
        schedule: '分模块高频练习，行测坚持“错题分析”，错一遍算一遍直到可以用自己的逻辑解释得合情合理。申论开始练习综合分析和公文写作，强记官方热词。',
        materials: ['粉笔公考行测/申论真题集', '学习强国App的“时评文章”板块'],
        traps: ['不重视错题，只是机械地对答案。答案能看懂但自己仍旧可能做错。']
      },
      {
        stage: '模考冲刺',
        months: '最后一个月',
        schedule: '周六周日严格实行全真模考演练（按国考规定时间：上午9点行测，下午2点申论）。复查自己的时政热词薄，并开始录音锻炼结构化面试的“答题张口感”。',
        materials: ['《历年国考省考时政预测填空选择》', '手机录音机（用于自录模拟）'],
        traps: ['不计时模考。到场时发现135题行测根本做不完，直接心态爆炸放弃申论。']
      }
    ],
    materialRatings: [
      { name: '粉笔公考精品网课', rating: 4, comment: '逻辑链条扎实周到，适合初学体系，后期建议减少依赖直接开始真题实操。', isTrap: false },
      { name: '学习强国APP（时评文章）', rating: 5, comment: '公考绝对的神级存在。行测的主旨题和申论的句子、小作文的用字几乎都能从这里汲取极致营养。', isTrap: false },
      { name: '某机构所谓“保过密卷”', rating: 1, comment: '题目质量粗糙，错题频频，全是凑数旧考点，白白浪费绝佳冲刺时间，千万避雷！', isTrap: true }
    ]
  },
  {
    id: 'exp-2',
    author: '申论小考霸（江苏A类 申论81分）',
    title: '摆脱申论“无话可说”，申论80+分的心得：万用表达法与结构逻辑突破',
    examType: '省考',
    stats: '行测 71.0 | 申论 81.0 | 面试 85.2',
    tags: ['全职备考', '3个月白手起家', '申论80+', '非在职'],
    overallTips: '申论的本质是以客观事实为基础的“代入式说理与表达”。摒弃夸娇无物的辞藻堆砌，核心一是以政府立场找准题干主旨，二是利用“并列、转折、递进”句式将材料信息高密度、高还原地提取出来。',
    milestones: [
      {
        stage: '基础阶段',
        months: '第1个月',
        schedule: '每天花2小时精抠10篇人民日报社论，并摘抄其结构：开篇揭示何为乱象、中局透视多维深埋因脉、终盘托举系统解法。掌握“总分总”的核心逻辑。',
        materials: ['《新华网时政速评100期》', '《中国式现代化政府高频词白皮书》'],
        traps: ['盲目背诵“万能模板”和大话套话（如“高瞻远瞩，风帆正扬”），导致阅卷官看到生厌。']
      },
      {
        stage: '强化练习',
        months: '第2个月',
        schedule: '狂做近5年江浙沪鲁申论真题。每道归纳概括题至少推敲改稿3遍，精炼到200字内字字精准咬合得分点。',
        materials: ['江浙沪近五年申论真题及精细纠错解析集'],
        traps: ['只看答案写。觉得“差不多是这意思”，不亲自动笔规划田字格，最后卷面字迹潦草且疯狂超字数。']
      },
      {
        stage: '模考冲刺',
        months: '第3个月',
        schedule: '高强度大文章模拟，对近3月内产生的“中央一号文件”、“数字中国”、“绿色先进生产力”做专门句段重组，打磨个人精练的金句，直接考点命中。',
        materials: ['《公考近期大政方针核心提炼精读》', 'AI 申论批改工具'],
        traps: ['一味背金句而脱离材料。如果不认真审题对准材料回答，背再多漂亮句段也是零分。']
      }
    ],
    materialRatings: [
      { name: '《求是》杂志时政述评', rating: 5, comment: '深刻剖析行业治理难题、国家政策出发点，属于申论深度和大文章拔高神级读物，含金量十足！', isTrap: false },
      { name: '某宝高分申论模板套作', rating: 2, comment: '极其模式化，几乎全是不粘泥的水话和万能假词。现在阅卷官反模板能力极强，直接被判入低档分。建议自行总结框架。', isTrap: true }
    ]
  }
];
