import { useState, useMemo } from 'react';
import {
  Users,
  TrendingUp,
  Award,
  DollarSign,
  Calendar,
  Download,
  User,
  Clock,
  CheckCircle2,
  XCircle,
  BarChart3,
  PieChart as PieChartIcon,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useAppStore, getDefaultDateRange } from '../store/useAppStore';
import {
  purposeLabels,
  formatCurrency,
  formatPercent,
  formatDate,
  exportToCSV,
} from '../utils';
import { cn } from '../lib/utils';
import type { DateRange } from '../types';

const RANGE_PRESETS = [
  { label: '近7天', days: 7 },
  { label: '近30天', days: 30 },
  { label: '近90天', days: 90 },
];

const PIE_COLORS = ['#3B82F6', '#F59E0B', '#8B5CF6'];

function buildDateRange(days: number): DateRange {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - days);
  return {
    start: start.toISOString(),
    end: end.toISOString(),
  };
}

export default function Dashboard() {
  const {
    getOverviewStatsByRange,
    getConsultantStatsByRange,
    getPurposeDistributionByRange,
    getDailyVisitsByRange,
    getExportDataByRange,
  } = useAppStore();

  const [dateRange, setDateRange] = useState<DateRange>(() => buildDateRange(30));
  const [startInput, setStartInput] = useState(formatDate(buildDateRange(30).start));
  const [endInput, setEndInput] = useState(formatDate(buildDateRange(30).end));
  const [activePreset, setActivePreset] = useState<number | null>(30);

  const stats = useMemo(
    () => getOverviewStatsByRange(dateRange),
    [dateRange, getOverviewStatsByRange]
  );
  const consultantStats = useMemo(
    () => getConsultantStatsByRange(dateRange),
    [dateRange, getConsultantStatsByRange]
  );
  const purposeDist = useMemo(
    () => getPurposeDistributionByRange(dateRange),
    [dateRange, getPurposeDistributionByRange]
  );
  const dailyData = useMemo(
    () => getDailyVisitsByRange(dateRange),
    [dateRange, getDailyVisitsByRange]
  );

  const handlePresetClick = (days: number) => {
    const range = buildDateRange(days);
    setDateRange(range);
    setStartInput(formatDate(range.start));
    setEndInput(formatDate(range.end));
    setActivePreset(days);
  };

  const handleCustomDate = () => {
    if (!startInput || !endInput) return;
    const start = new Date(startInput);
    const end = new Date(endInput + 'T23:59:59');
    if (start > end) {
      alert('开始日期不能大于结束日期');
      return;
    }
    setDateRange({
      start: start.toISOString(),
      end: end.toISOString(),
    });
    setActivePreset(null);
  };

  const handleExport = () => {
    const data = getExportDataByRange(dateRange);
    const suffix = `${formatDate(dateRange.start)}_${formatDate(dateRange.end)}`;
    exportToCSV(data, `访客分析报表_${suffix}.csv`);
  };

  const avgDealAmount =
    stats.convertedCount > 0 && stats.totalDealAmount > 0
      ? stats.totalDealAmount / stats.convertedCount
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 mb-1">数据看板</h1>
          <p className="text-slate-500 text-sm">
            {formatDate(dateRange.start)} 至 {formatDate(dateRange.end)} 期间的数据统计
          </p>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center bg-white rounded-xl p-1 shadow-sm border border-slate-200">
            {RANGE_PRESETS.map((preset) => (
              <button
                key={preset.days}
                onClick={() => handlePresetClick(preset.days)}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                  activePreset === preset.days
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md'
                    : 'text-slate-600 hover:bg-slate-50'
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 bg-white rounded-xl p-2 shadow-sm border border-slate-200">
            <Calendar className="w-4 h-4 text-slate-400 ml-1" />
            <input
              type="date"
              value={startInput}
              onChange={(e) => setStartInput(e.target.value)}
              className="px-2 py-1 rounded-lg text-sm border border-slate-200 focus:border-blue-500 focus:outline-none"
            />
            <span className="text-slate-400">至</span>
            <input
              type="date"
              value={endInput}
              onChange={(e) => setEndInput(e.target.value)}
              className="px-2 py-1 rounded-lg text-sm border border-slate-200 focus:border-blue-500 focus:outline-none"
            />
            <button
              onClick={handleCustomDate}
              className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-sm font-medium hover:bg-slate-200 transition-colors"
            >
              应用
            </button>
          </div>

          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-slate-700 to-slate-900 text-white text-sm font-medium hover:from-slate-800 hover:to-black transition-all shadow-lg shadow-slate-700/30"
          >
            <Download className="w-4 h-4" />
            导出报表
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-xl shadow-blue-500/20">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <div className="flex items-center gap-1 text-white/70 text-sm">
              <ArrowUp className="w-3.5 h-3.5" />
              来访总数
            </div>
          </div>
          <div className="text-4xl font-bold mb-1">{stats.totalVisits}</div>
          <div className="text-white/70 text-sm">访客总数</div>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-xl shadow-emerald-500/20">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="flex items-center gap-1 text-white/70 text-sm">
              <TrendingUp className="w-3.5 h-3.5" />
              已成交
            </div>
          </div>
          <div className="text-4xl font-bold mb-1">{stats.convertedCount}</div>
          <div className="text-white/70 text-sm">转化率 {formatPercent(stats.conversionRate)}</div>
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-xl shadow-amber-500/20">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <DollarSign className="w-6 h-6" />
            </div>
            <div className="flex items-center gap-1 text-white/70 text-sm">
              <Award className="w-3.5 h-3.5" />
              总成交额
            </div>
          </div>
          <div className="text-4xl font-bold mb-1">
            ¥{(stats.totalDealAmount / 10000).toFixed(1)}万
          </div>
          <div className="text-white/70 text-sm">
            客单价 {formatCurrency(avgDealAmount)}
          </div>
        </div>

        <div className="bg-gradient-to-br from-rose-500 to-red-600 rounded-2xl p-6 text-white shadow-xl shadow-rose-500/20">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <XCircle className="w-6 h-6" />
            </div>
            <div className="flex items-center gap-1 text-white/70 text-sm">
              <ArrowDown className="w-3.5 h-3.5" />
              已流失
            </div>
          </div>
          <div className="text-4xl font-bold mb-1">{stats.lostCount}</div>
          <div className="text-white/70 text-sm">
            流失率 {formatPercent(stats.totalVisits > 0 ? stats.lostCount / stats.totalVisits : 0)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-500" />
              来访 & 成交趋势
            </h3>
            <span className="text-xs text-slate-400">每日数据</span>
          </div>
          <div className="h-72">
            {dailyData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400">
                暂无数据
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#94A3B8' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="count" name="来访数" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="converted" name="成交数" fill="#10B981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <PieChartIcon className="w-5 h-5 text-purple-500" />
              来访事由分布
            </h3>
          </div>
          <div className="h-64">
            {purposeDist.length === 0 || purposeDist.every((p) => p.count === 0) ? (
              <div className="h-full flex items-center justify-center text-slate-400">
                暂无数据
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={purposeDist}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={2}
                    dataKey="count"
                  >
                    {purposeDist.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="grid grid-cols-1 gap-2 mt-4">
            {purposeDist.map((item, index) => (
              <div key={item.purpose} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
                  />
                  <span className="text-slate-600">
                    {purposeLabels[item.purpose as keyof typeof purposeLabels]}
                  </span>
                </div>
                <span className="font-medium text-slate-800">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            顾问业绩排行
          </h3>
          <span className="text-xs text-slate-400">共 {consultantStats.length} 位顾问</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  排名
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  销售顾问
                </th>
                <th className="px-6 py-3.5 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  接待量
                </th>
                <th className="px-6 py-3.5 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  跟进中
                </th>
                <th className="px-6 py-3.5 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  成交数
                </th>
                <th className="px-6 py-3.5 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  转化率
                </th>
                <th className="px-6 py-3.5 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  流失数
                </th>
                <th className="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  成交金额
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {consultantStats.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    暂无数据
                  </td>
                </tr>
              ) : (
                consultantStats.map((stat, index) => (
                  <tr key={stat.consultantId} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={cn(
                          'inline-flex w-8 h-8 rounded-lg items-center justify-center text-sm font-bold',
                          index === 0
                            ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white'
                            : index === 1
                            ? 'bg-gradient-to-br from-slate-300 to-slate-400 text-white'
                            : index === 2
                            ? 'bg-gradient-to-br from-amber-600 to-amber-700 text-white'
                            : 'bg-slate-100 text-slate-500'
                        )}
                      >
                        {index + 1}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 flex items-center justify-center text-white font-bold flex-shrink-0">
                          {stat.consultantName.charAt(0)}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-800">
                            {stat.consultantName}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className="font-semibold text-slate-700 text-lg">
                        {stat.totalVisits}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className="inline-flex px-2.5 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-700">
                        {stat.followingCount}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className="inline-flex px-2.5 py-1 rounded-full text-sm font-medium bg-emerald-100 text-emerald-700">
                        {stat.convertedCount}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span
                        className={cn(
                          'font-semibold text-lg',
                          stat.conversionRate >= 0.3
                            ? 'text-emerald-600'
                            : stat.conversionRate >= 0.15
                            ? 'text-blue-600'
                            : 'text-slate-500'
                        )}
                      >
                        {formatPercent(stat.conversionRate)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className="inline-flex px-2.5 py-1 rounded-full text-sm font-medium bg-red-100 text-red-700">
                        {stat.lostCount}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <span className="font-bold text-amber-600 text-lg">
                        {formatCurrency(stat.totalDealAmount)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
