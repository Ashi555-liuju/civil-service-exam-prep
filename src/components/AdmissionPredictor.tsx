import React, { useState, useEffect } from 'react';
import { Sparkles, Calculator, UserCheck, TrendingUp, History, LineChart, Database, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

interface Prediction {
  id: string;
  username: string;
  major: string;
  level: string;
  score: number;
  ratio: string;
  percentile: number;
  probability: string;
  date: string;
}

export default function AdmissionPredictor() {
  // 表单输入状态：用户、专业、岗位层级、模考分数和岗位竞争比。
  const [username, setUsername] = useState('李华'); // default to Dev B
  const [major, setMajor] = useState('法学类');
  const [level, setLevel] = useState('省级');
  const [score, setScore] = useState(135);
  const [ratio, setRatio] = useState('1:70');
  
  // predictions 保存历史预测记录，来自数据库 collection=predictions。
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  // currentAnalysis 保存本次预测结果，用于渲染概率、雷达图和说明文字。
  const [currentAnalysis, setCurrentAnalysis] = useState<any | null>(null);
  // isAnalyzing 用于控制按钮 loading 状态，防止重复提交。
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // 从数据库读取历史预测记录，页面加载和新增预测后都会调用。
  const loadHistory = async () => {
    try {
      const res = await fetch('/api/predictions');
      if (res.ok) {
        const data = await res.json();
        setPredictions(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  // 提交预测表单：根据岗位层级和分数差计算进面概率，并保存结果。
  const handlePredict = async (e: React.FormEvent) => {
    // 阻止表单默认刷新页面，保持 SPA 交互体验。
    e.preventDefault();
    setIsAnalyzing(true);

    // 使用 setTimeout 模拟“分析中”的过程，让用户能感知系统正在计算。
    setTimeout(async () => {
      // 根据报考层级设置参考进面线：层级越高，参考线越高。
      const baseEntryLine = level === '中央' ? 140 : level === '省级' ? 132 : level === '市级' ? 125 : level === '县区级' ? 118 : 110;
      // margin 是用户分数与参考线的差值，是风险判断的核心变量。
      const margin = score - baseEntryLine;
      
      // percentile 表示模拟百分位，probability 是给用户看的风险描述。
      let percentile = 50;
      let probability = "中等偏低风险";
      let color = "text-red-600";

      if (margin > 15) {
        // 明显高于参考线：判定为极高进面可能。
        percentile = 94 + Math.min(5, margin - 15);
        probability = "极高进面可能性 (95%)";
      } else if (margin > 5) {
        // 高于参考线 5 分以上：判定为高概率进面。
        percentile = 80 + (margin - 5) * 1.4;
        probability = "高概率进面 (82%)";
      } else if (margin >= 0) {
        // 刚好达到或略高于参考线：判定为基本持平。
        percentile = 60 + margin * 4;
        probability = "基本持平 (65%)";
      } else {
        // 低于参考线：给出竞争预警，并按差值降低百分位。
        percentile = Math.max(10, 50 - Math.abs(margin) * 4);
        probability = "高竞争预警/分数线不足 (35%)";
      }

      // reportData 是本次预测的完整分析结果，既用于页面展示，也用于图表。
      const reportData = {
        percentile: Math.round(percentile),
        probability,
        baseEntryLine,
        margin,
        competitivenessRating: margin > 10 ? '优异' : margin >= 0 ? '良好' : '需要极速提分',
        // radarData 将多个能力维度转成 0-100 的数值，用于 Recharts 雷达图。
        radarData: [
          { subject: '分值溢出度', A: Math.min(100, 50 + margin * 3.5) },
          { subject: '岗位层级避险', A: level === '乡镇级' ? 95 : level === '县区级' ? 85 : level === '市级' ? 70 : 50 },
          { subject: '专业优势比', A: major.includes('三不限') ? 25 : 85 },
          { subject: '备考韧性得分', A: 88 },
          { subject: '政策对齐度', A: 90 }
        ]
      };

      setCurrentAnalysis(reportData);

      // 保存预测记录到数据库，便于刷新后仍能查看历史预测。
      try {
        await fetch('/api/predictions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username,
            major,
            level,
            score,
            ratio,
            percentile: reportData.percentile,
            probability: reportData.probability
          })
        });
        // 保存成功后重新读取历史记录，右侧列表立即显示最新预测。
        loadHistory();
      } catch (err) {
        console.error(err);
      } finally {
        setIsAnalyzing(false);
      }
    }, 1200);
  };

  // Preset curves chart data (simulating standard Bell Curve or score distributions)
  const bellCurveData = [
    { score: 90, count: 5 },
    { score: 100, count: 15 },
    { score: 110, count: 35 },
    { score: 120, count: 70 },
    { score: 130, count: 95 },
    { score: 135, count: 85 },
    { score: 140, count: 48 },
    { score: 150, count: 12 },
    { score: 160, count: 2 }
  ];

  return (
    <div id="admission-predictor-and-analysis" className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
      
      {/* Input settings */}
      <div className="lg:col-span-1 bg-violet-50/40 border border-violet-200/50 rounded-xl p-5 space-y-5">
        <div className="flex items-center gap-1.5 text-violet-900 font-bold">
          <Calculator className="w-5 h-5 text-violet-700" />
          <h3 className="font-sans font-semibold text-base">名次与进面线预测引擎</h3>
        </div>
        <p className="text-xs text-violet-850 leading-relaxed">
          基于历年国政与各直属部门最低面试分数线规律，输入您的考公测验数据，智能预测所报岗位的竞争热度及上岸成功几率。
        </p>

        <form onSubmit={handlePredict} className="space-y-4 text-xs font-medium text-violet-950">
          <div className="space-y-1.5">
            <label className="block font-semibold">预测学员 (小组成员)</label>
            <input 
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="李华"
              className="w-full text-xs p-2.5 rounded-lg border border-violet-200 bg-white outline-none focus:border-violet-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-semibold">报考对应专业分类</label>
            <select
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              className="w-full text-xs p-2.5 rounded-lg border border-violet-200 bg-white outline-none focus:border-violet-500 cursor-pointer"
            >
              <option value="法学类">法学类 (多岗，面线一般)</option>
              <option value="计算机类">计算机类 (多岗，中规中矩)</option>
              <option value="经济学与金融学">经济与金融类 (热门，竞争大)</option>
              <option value="三不限专业">三不限岗位 (千人坑，极高竞争)</option>
              <option value="中国语言文学类">中国语言文学类 (多岗)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-semibold">招录部门层级</label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full text-xs p-2.5 rounded-lg border border-violet-200 bg-white outline-none focus:border-violet-500 cursor-pointer"
            >
              <option value="中央">中央直属部委 (预测面线约 138-142+)</option>
              <option value="省级">省级机关单位 (预测面线约 130-135)</option>
              <option value="市级">市直辖局机关 (预测面线约 122-128)</option>
              <option value="县区级">县区执法直管部门 (预测面线约 115-122)</option>
              <option value="乡镇级">乡镇基层党委 (预测面线约100-112)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-semibold">当前真题模考成绩 (行测+申论)</label>
            <input 
              type="number"
              min="30"
              max="200"
              value={score}
              onChange={(e) => setScore(parseInt(e.target.value) || 0)}
              className="w-full text-xs p-2.5 rounded-lg border border-violet-200 bg-white outline-none focus:border-violet-500 font-mono font-bold"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-semibold">往年报录竞争比估值</label>
            <select
              value={ratio}
              onChange={(e) => setRatio(e.target.value)}
              className="w-full text-xs p-2.5 rounded-lg border border-violet-200 bg-white outline-none focus:border-violet-500 cursor-pointer"
            >
              <option value="1:15">1:15 (低竞争)</option>
              <option value="1:40">1:40 (中等)</option>
              <option value="1:85">1:85 (高竞争)</option>
              <option value="1:300">1:300 (极热岗位)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isAnalyzing}
            className="w-full bg-violet-750 hover:bg-violet-850 text-white font-semibold py-2.5 rounded-lg transition disabled:opacity-45 shadow-sm flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
            <span>{isAnalyzing ? '大数据模型精算中...' : '开始模拟计算进面概率 📊'}</span>
          </button>
        </form>
      </div>

      {/* Probability output area */}
      <div className="lg:col-span-2 space-y-6">
        {currentAnalysis ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-stone-200 rounded-xl p-5 space-y-5 shadow-xs"
          >
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-stone-100 pb-3">
              <div>
                <h4 className="font-sans font-bold text-stone-900 text-sm flex items-center gap-1">
                  <TrendingUp className="w-4 h-4 text-violet-600" />
                  对齐岗位：{level} (模拟考生：{username})
                </h4>
                <p className="text-stone-400 text-[10px] mt-0.5">参考标准线：{currentAnalysis.baseEntryLine} 分 | 我的模考得分：{score} 分</p>
              </div>

              <div className="bg-violet-50 px-3 py-1.5 rounded-lg text-xs font-bold text-violet-800">
                面线溢出度: {currentAnalysis.margin >= 0 ? `+${currentAnalysis.margin}` : currentAnalysis.margin} 分
              </div>
            </div>

            {/* Metric widgets */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-stone-50 p-4 rounded-xl space-y-1">
                <span className="text-[10px] text-stone-400 font-medium block">公考群体分段百分位排名</span>
                <span className="text-2xl font-bold font-mono text-stone-900">{currentAnalysis.percentile}%</span>
                <p className="text-[10px] text-stone-500 leading-relaxed">
                  超越了全国约 <strong className="text-violet-700">{currentAnalysis.percentile}%</strong> 的备考学员。
                </p>
              </div>

              <div className="bg-stone-50 p-4 rounded-xl space-y-1">
                <span className="text-[10px] text-stone-400 font-medium block">名次概率估算结论</span>
                <span className="text-base font-bold text-violet-850 block mt-1">{currentAnalysis.probability}</span>
                <p className="text-[10px] text-stone-500">
                  根据 {level} 平均面试起步线，您当前的做题精度处于 <strong className="text-stone-700">{currentAnalysis.competitivenessRating}</strong> 水平。
                </p>
              </div>
            </div>

            {/* Recharts visualisation cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              {/* Radar map */}
              <div className="border border-stone-200 rounded-xl p-3 h-52 flex flex-col justify-between">
                <span className="text-[10px] font-bold text-stone-500">综合竞争力穿透分析图</span>
                <div className="w-full h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="75%" data={currentAnalysis.radarData}>
                      <PolarGrid stroke="#e5e5e5" />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9, fill: '#737373' }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 8 }} />
                      <Radar name="优势比例" dataKey="A" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.3} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Bell Curve distribution chart */}
              <div className="border border-stone-200 rounded-xl p-3 h-52 flex flex-col justify-between">
                <span className="text-[10px] font-bold text-stone-500">全网模考考生分布段 & 您的定位坐标</span>
                <div className="w-full h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={bellCurveData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                      <XAxis dataKey="score" tick={{ fontSize: 8, fill: '#888888' }} />
                      <YAxis tick={{ fontSize: 8, fill: '#888888' }} />
                      <Tooltip labelStyle={{ fontSize: 10 }} contentStyle={{ fontSize: 10 }} />
                      <Area type="monotone" dataKey="count" stroke="#7c3aed" fill="#e0e7ff" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="bg-stone-50 border border-stone-200 rounded-xl py-12 flex flex-col items-center justify-center gap-3">
            <LineChart className="w-10 h-10 text-stone-300" />
            <div>
              <h4 className="text-stone-700 font-semibold text-sm">暂无当前精排精算分析</h4>
              <p className="text-xs text-stone-400 mt-1">在左侧设置模考情况并点击预测，即刻展现公考精算报告模型。</p>
            </div>
          </div>
        )}

        {/* Database records */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 text-left space-y-3">
          <div className="flex items-center justify-between border-b border-stone-100 pb-2">
            <h4 className="font-sans font-bold text-stone-900 text-xs flex items-center gap-1.5">
              <History className="w-4 h-4 text-stone-500" />
              历次公考分数建模 & 进面排练存档 (已持久化)
            </h4>
            <span className="text-[10px] text-stone-400 flex items-center gap-1">
              <Database className="w-3 h-3 text-emerald-500" />
              本地 DB
            </span>
          </div>

          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {predictions.map((p) => (
              <div key={p.id} className="bg-stone-50 rounded-lg p-2.5 flex items-center justify-between text-xs text-stone-600">
                <div>
                  <span className="font-bold text-stone-800">{p.username}</span> 在 <span className="font-mono text-stone-500">{p.date}</span> 对比了：
                  <span className="bg-violet-100 text-violet-800 px-1 py-0.2 rounded font-sans scale-90 mx-1">{p.level}</span>
                  <span className="font-medium text-stone-700">【{p.major}】</span>
                </div>

                <div className="text-right">
                  <span className="font-mono font-bold text-stone-900">{p.score}分</span>
                  <p className="text-[10px] text-stone-400 font-medium">超越率 {p.percentile}%</p>
                </div>
              </div>
            ))}

            {predictions.length === 0 && (
              <p className="text-[10px] text-stone-400 text-center py-4">无历史公考估分预测记录，点击模拟自动入库</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
