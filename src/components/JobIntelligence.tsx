import { useState, useEffect } from 'react';
import { MOCK_JOBS } from '../mockData';
import { JobPosition } from '../types';
import { 
  Search, Filter, MapPin, School, UserCheck, Briefcase, TrendingUp, 
  ArrowLeftRight, Heart, HeartOff, Trash2, Calendar, FileSpreadsheet, Check, X, Database
} from 'lucide-react';

export default function JobIntelligence() {
  // searchQuery 保存用户输入的关键词，用于匹配部门、职位、地区和岗位代码。
  const [searchQuery, setSearchQuery] = useState('');
  // 以下筛选条件共同组成岗位筛选算法的输入。
  const [selectedLevel, setSelectedLevel] = useState<string>('全部');
  const [selectedMajor, setSelectedMajor] = useState<string>('全部');
  const [partyMemberOnly, setPartyMemberOnly] = useState<boolean>(false);
  const [grassrootsLimit, setGrassrootsLimit] = useState<boolean>(false);
  
  // dbFavorites 与 MySQL 的 favorite_jobs 表同步，只保存岗位 job.id。
  const [dbFavorites, setDbFavorites] = useState<string[]>([]);
  const [dbStatus, setDbStatus] = useState<string>("正在连接...");

  // comparedJobs 是前端临时对比篮，用于多岗位横向比较，不直接写数据库。
  const [comparedJobs, setComparedJobs] = useState<JobPosition[]>([]);

  // 同步收藏列表和数据库状态：用于页面爱心按钮状态和顶部数据库提示。
  const refreshFavoritesAndStatus = async () => {
    try {
      const favRes = await fetch('/api/jobs/favorites');
      if (favRes.ok) {
        // 返回值是 favorite_jobs 表中的岗位 id 列表。
        const list = await favRes.json();
        setDbFavorites(list);
      }
      const statusRes = await fetch('/api/db/status');
      if (statusRes.ok) {
        // 数据库状态接口会返回收藏数、打卡数、经验数等统计信息。
        const info = await statusRes.json();
        setDbStatus(`🟢 数据库运行中 (已收藏 ${info.stats.favoritesCount} 个职位)`);
      }
    } catch (e) {
      console.error("Database connection refused", e);
      setDbStatus("🔴 云端数据库离线");
    }
  };

  useEffect(() => {
    refreshFavoritesAndStatus();
  }, []);

  // 切换岗位收藏状态：已收藏则删除，未收藏则新增，最终都同步到 MySQL。
  const handleToggleFavorite = async (jobId: string) => {
    // exists 用于判断当前点击是“收藏”还是“取消收藏”。
    const exists = dbFavorites.includes(jobId);
    try {
      if (exists) {
        // DELETE /api/jobs/favorites/{jobId} 会从 favorite_jobs 表删除记录。
        const res = await fetch(`/api/jobs/favorites/${jobId}`, {
          method: 'DELETE'
        });
        if (res.ok) {
          const data = await res.json();
          setDbFavorites(data.list || []);
        }
      } else {
        // POST /api/jobs/favorites 会向 favorite_jobs 表插入岗位 id。
        const res = await fetch('/api/jobs/favorites', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jobId })
        });
        if (res.ok) {
          const data = await res.json();
          setDbFavorites(data.list || []);
        }
      }
      // 操作完成后重新拉取收藏列表，保证页面状态与数据库一致。
      refreshFavoritesAndStatus();
    } catch (error) {
      console.error("同步收藏岗位至数据库失败:", error);
    }
  };

  // 从岗位数据中提取所有专业要求，并用 Set 去重生成专业下拉框。
  const allMajorsSet = new Set<string>();
  allMajorsSet.add('全部');
  MOCK_JOBS.forEach(j => {
    j.major.forEach(m => allMajorsSet.add(m));
  });
  const uniqueMajors = Array.from(allMajorsSet);


  // 多条件岗位筛选算法：关键词、层级、专业、党员、基层经历全部满足才展示。
  const filteredJobs = MOCK_JOBS.filter(job => {
    // 1. 关键词检索：同时匹配部门、职位名称、地区和岗位代码。
    const matchesSearch = 
      job.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.code.includes(searchQuery);

    // 2. 层级筛选：选择“全部”时不过滤，否则岗位层级必须一致。
    const matchesLevel = selectedLevel === '全部' || job.level === selectedLevel;

    // 3. 专业筛选：既支持用户专业精确匹配，也兼容“不限专业”岗位。
    const matchesMajor = selectedMajor === '全部' || 
                         job.major.includes(selectedMajor) || 
                         job.major.includes('不限专业') || 
                         job.major.includes('不限');

    // 4. 党员条件：只有用户勾选党员限制时才启用该过滤。
    const matchesParty = !partyMemberOnly || job.partyMemberReq;

    // 5. 基层经历：勾选后仅保留有基层年限要求的岗位。
    const matchesGrassroots = !grassrootsLimit || job.grassrootsReqYears > 0;

    // 五个布尔条件全部为 true，说明岗位完全符合当前筛选条件。
    return matchesSearch && matchesLevel && matchesMajor && matchesParty && matchesGrassroots;
  });

  // 横向对比：同一岗位再次点击会移除，最多允许 4 个岗位同时比较。
  const handleToggleComparison = (job: JobPosition) => {
    if (comparedJobs.some(j => j.id === job.id)) {
      setComparedJobs(prev => prev.filter(j => j.id !== job.id));
    } else {
      if (comparedJobs.length >= 4) {
        alert('最多可同时对 4 个心仪岗位进行横向严谨对比！');
        return;
      }
      setComparedJobs(prev => [...prev, job]);
    }
  };

  const clearComparedJobs = () => {
    setComparedJobs([]);
  };

  return (
    <div id="job-intelligence-container" className="space-y-6">
      
      {/* 1. Header descriptive banner */}
      <div className="border-b border-stone-100 pb-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-left">
        <div>
          <h2 className="text-xl font-sans font-bold text-stone-900 tracking-tight">招录岗位竞争情报站 📊</h2>
          <p className="text-xs text-stone-500 mt-0.5">多维智能化检索国考、省考大表竞争比、进面线，助力避开重置热门，锁定性价比高岗位。</p>
        </div>
        <div className="flex items-center gap-2 bg-stone-100 border border-stone-200 px-3 py-1.5 rounded-lg text-xs font-mono font-bold text-stone-700">
          <Database className="w-4 h-4 text-emerald-600 animate-pulse" />
          <span>{dbStatus}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        
        {/* Sidenav Search/Filters */}
        <div className="xl:col-span-1 bg-stone-50 border border-stone-200 rounded-xl p-5 space-y-5 h-fit text-left">
          
          {/* Query input */}
          <div className="space-y-1.5">
            <label className="text-stone-800 font-bold text-xs">搜索机关/职位/代码</label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="如深圳税务、1010..."
                className="w-full bg-white border border-stone-300 rounded-lg py-1.5 pl-8 pr-3 text-xs outline-none focus:border-stone-900 transition"
              />
              <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-stone-400" />
            </div>
          </div>

          <div className="border-t border-stone-200 my-1" />

          {/* Sorters / Multidimensional filters */}
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-stone-800 font-bold text-xs flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5" /> 招录机构级别
              </label>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="w-full bg-white border border-stone-300 rounded-lg p-1.5 text-xs outline-none focus:border-stone-900 transition"
              >
                <option value="全部">全部层级 ({MOCK_JOBS.length})</option>
                <option value="中央">中央直属</option>
                <option value="省级">省级机关</option>
                <option value="市级">市直辖部门</option>
                <option value="县区级">县区行政执法</option>
                <option value="乡镇级">基层乡镇岗位</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-800 font-bold text-xs flex items-center gap-1.5">
                <School className="w-3.5 h-3.5" /> 报考对应专业
              </label>
              <select
                value={selectedMajor}
                onChange={(e) => setSelectedMajor(e.target.value)}
                className="w-full bg-white border border-stone-300 rounded-lg p-1.5 text-xs outline-none focus:border-stone-900 transition"
              >
                {uniqueMajors.map((major) => (
                  <option key={major} value={major}>{major}</option>
                ))}
              </select>
            </div>

            <div className="border-t border-stone-200 my-1" />

            {/* Boolean Toggles */}
            <div className="space-y-2">
              <label className="text-stone-800 font-bold text-xs">附加限制排查</label>
              <div className="flex flex-col gap-2 pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-stone-600 hover:text-stone-900">
                  <input
                    type="checkbox"
                    checked={partyMemberOnly}
                    onChange={(e) => setPartyMemberOnly(e.target.checked)}
                    className="rounded border-stone-300 text-stone-900 focus:ring-stone-900"
                  />
                  <span>仅看中共党员可报岗位</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs text-stone-600 hover:text-stone-900">
                  <input
                    type="checkbox"
                    checked={grassrootsLimit}
                    onChange={(e) => setGrassrootsLimit(e.target.checked)}
                    className="rounded border-stone-300 text-stone-900 focus:ring-stone-900"
                  />
                  <span>仅看需基层工作经验岗位</span>
                </label>
              </div>
            </div>
          </div>

          {comparedJobs.length > 0 && (
            <div className="border-t border-stone-200 pt-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-900">岗位横向比对篮 ({comparedJobs.length}/4)</span>
                <button onClick={clearComparedJobs} className="text-[10px] text-stone-400 hover:text-stone-600">清除</button>
              </div>
              <div className="flex flex-col gap-1.5">
                {comparedJobs.map(j => (
                  <div key={j.id} className="bg-white border border-stone-200 rounded p-2 text-[10px] flex items-center justify-between">
                    <span className="truncate font-sans font-medium text-stone-700 max-w-[120px]">{j.department}</span>
                    <button 
                      onClick={() => handleToggleComparison(j)}
                      className="text-stone-400 hover:text-red-500 font-bold"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Pos List & Multi-year comparison table */}
        <div className="xl:col-span-3 space-y-6">
          
          {/* Main position list table */}
          <div className="bg-white border border-stone-200 rounded-xl shadow-xs overflow-hidden">
            <div className="flex items-center justify-between p-4 bg-stone-50 border-b border-stone-200">
              <span className="text-xs font-bold text-stone-700">检索结果: 已为您筛选到 <strong className="text-stone-900">{filteredJobs.length}</strong> 个完全符合条件的空缺岗</span>
              <span className="text-[10px] text-stone-400 font-mono">数据周期 2023 - 2025</span>
            </div>

            {filteredJobs.length === 0 ? (
              <div className="text-center py-16 flex flex-col items-center justify-center gap-3">
                <FileSpreadsheet className="w-12 h-12 text-stone-300" />
                <h3 className="text-stone-600 font-semibold text-sm">抱歉，未找到符合筛选限制度的岗位</h3>
                <p className="text-xs text-stone-400">可以尝试放宽附加限制，或更换招考层级查看其他空缺</p>
              </div>
            ) : (
              <div className="divide-y divide-stone-100 overflow-x-auto">
                {filteredJobs.map((job) => {
                  const isAddedToCompare = comparedJobs.some(j => j.id === job.id);
                  // Calculate latest competitor ratio and latest min score for visual metrics
                  const history2025 = job.history.find(h => h.year === 2025);

                  return (
                    <div key={job.id} className="p-4 sm:p-5 hover:bg-stone-50/50 transition flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-2 text-left md:max-w-xl">
                        
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] border border-stone-300 text-stone-700 font-mono font-bold px-1.5 py-0.5 rounded leading-none">
                            考区：{job.location}
                          </span>
                          <span className="text-[10px] w-fit font-bold bg-stone-900 text-stone-50 rounded px-1.5 py-0.5 font-mono leading-none">
                            国考岗：{job.code}
                          </span>
                          <span className="text-[10px] font-semibold border border-red-200 bg-red-50 text-red-700 px-1.5 py-0.5 rounded leading-none">
                            级别：{job.level}
                          </span>
                        </div>

                        <div>
                          <h4 className="font-sans font-bold text-stone-900 text-sm leading-tight">
                            {job.department}
                          </h4>
                          <h5 className="font-sans font-medium text-stone-500 text-xs mt-0.5 leading-relaxed">
                            职位名: <span className="text-stone-800">{job.name}</span>
                          </h5>
                        </div>

                        {/* Limit and conditions list */}
                        <div className="text-[11px] text-stone-400 leading-relaxed flex flex-wrap gap-x-4">
                          <span>学位：<strong className="text-stone-600 font-medium">{job.degree}</strong></span>
                          <span>党员限制：<strong className="text-stone-600 font-medium">{job.partyMemberReq ? '是(限党员)' : '否(不限)'}</strong></span>
                          <span>基层经验要求：<strong className="text-stone-600 font-medium">{job.grassrootsReqYears > 0 ? `${job.grassrootsReqYears} 年` : '无限制'}</strong></span>
                        </div>

                        {/* Professional Major requirements */}
                        <div className="text-[11px] text-stone-400">
                          专业限制：<span className="text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded font-medium">{job.major.join(' / ')}</span>
                        </div>
                      </div>

                      {/* Right statistics panels */}
                      <div className="flex sm:items-center justify-between md:justify-end gap-4 md:gap-6 shrink-0 border-t border-dashed border-stone-200 md:border-t-0 pt-3 md:pt-0">
                        
                        {/* 2025 score snapshot */}
                        {history2025 && (
                          <div className="flex divide-x divide-stone-200">
                            <div className="px-3 text-right">
                              <span className="text-[10px] text-stone-400 font-medium block">2025最低面线</span>
                              <strong className="text-sm font-mono text-stone-950 font-bold block">{history2025.minEntryScore}</strong>
                            </div>
                            <div className="px-3 text-right">
                              <span className="text-[10px] text-stone-400 font-medium block">2025竞争比</span>
                              <strong className="text-sm font-mono text-amber-600 font-bold block">1:{history2025.competitionRatio}</strong>
                            </div>
                          </div>
                        )}

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleFavorite(job.id)}
                            className={`p-1.5 rounded-lg border transition ${
                              dbFavorites.includes(job.id) ? 'bg-pink-100 border-pink-300 text-pink-700 font-bold' : 'bg-white border-stone-300 text-stone-400 hover:text-pink-600'
                            }`}
                            title="收藏至国家数据库"
                          >
                            <Heart className={`w-4 h-4 ${dbFavorites.includes(job.id) ? 'fill-pink-500' : ''}`} />
                          </button>

                          <button
                            onClick={() => handleToggleComparison(job)}
                            className={`flex items-center gap-1 text-[11px] font-semibold px-3 py-1.5 rounded-lg border transition ${
                              isAddedToCompare 
                                ? 'bg-stone-150 border-stone-300 text-stone-850 hover:bg-stone-200' 
                                : 'bg-white border-stone-300 text-stone-700 hover:border-stone-950 hover:bg-stone-50'
                            }`}
                          >
                            <ArrowLeftRight className="w-3.5 h-3.5 text-stone-500" />
                            <span>{isAddedToCompare ? '移出对比' : '加入对比'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Comparative analysis drawer side-by-side matrices */}
          {comparedJobs.length > 0 && (
            <div className="bg-stone-50 border border-stone-200 rounded-xl p-5 space-y-4 text-left">
              <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                <div className="flex items-center gap-2">
                  <ArrowLeftRight className="w-4 h-4 text-stone-700" />
                  <h3 className="font-sans font-bold text-stone-900 text-sm">岗位横向对比网格 (Side-by-Side Matrix)</h3>
                </div>
                <button
                  onClick={clearComparedJobs}
                  className="text-xs text-stone-500 hover:text-stone-800 flex items-center gap-1 font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>清空全部对比</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
                {comparedJobs.map((job) => (
                  <div key={job.id} className="bg-white border border-stone-250 rounded-xl p-4 space-y-3 relative">
                    <button
                      onClick={() => handleToggleComparison(job)}
                      className="absolute top-2 right-2 text-stone-300 hover:text-red-500 font-bold text-xs"
                    >
                      ×
                    </button>
                    <div>
                      <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 bg-stone-100 text-stone-600 rounded">
                        代码：{job.code}
                      </span>
                      <h4 className="font-sans font-bold text-stone-900 text-xs mt-1.5 truncate" title={job.department}>
                        {job.department}
                      </h4>
                      <h5 className="font-sans font-medium text-stone-500 text-[10px] mt-0.5 truncate">
                        职位: {job.name}
                      </h5>
                    </div>

                    <div className="border-t border-stone-100 pt-2 space-y-1.5 text-[11px] text-stone-600">
                      <div>专业: <span className="font-semibold text-stone-850 block truncate">{job.major.join(', ')}</span></div>
                      <div>学位: <span className="font-medium text-stone-800 block">{job.degree}</span></div>
                      <div>党员要求: <span className="font-medium text-stone-800">{job.partyMemberReq ? '是' : '无'}</span></div>
                      <div>工作经验: <span className="font-medium text-stone-800">{job.grassrootsReqYears > 0 ? `${job.grassrootsReqYears}年` : '无限制'}</span></div>
                    </div>

                    {/* Historical ratios comparison lists */}
                    <div className="border-t border-stone-100 pt-2 space-y-1 bg-stone-50 p-2 rounded">
                      <span className="text-[10px] text-stone-400 font-bold block mb-1">近3年面线趋势:</span>
                      <div className="space-y-1">
                        {job.history.map(h => (
                          <div key={h.year} className="flex justify-between items-center text-[10px] text-stone-500">
                            <span className="font-mono">{h.year}年：</span>
                            <span className="font-semibold font-mono text-stone-800">{h.minEntryScore} 分 / 1:{h.competitionRatio}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
