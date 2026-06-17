import { useState } from 'react';
import {
  BarChart3,
  Users,
  TrendingUp,
  Target,
  Bell,
  Download,
  Calendar,
  Trophy,
  PieChart,
  LineChart,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPie,
  Pie,
  Cell,
  LineChart as RechartsLine,
  Line,
  Legend,
} from 'recharts';
import { useAppStore } from '../store/useAppStore';
import { formatDate } from '../utils';
import { cn } from '../lib/utils';

const COLORS = ['#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444'];

export default function Dashboard() {
  const {
    getOverviewStats,
    getConsultantStats,
    getPurposeDistribution,
    getDailyVisits,
    visitRecords,
    visitors,
    consultants,
    followUpRecords,
  } = useAppStore();

  const [dateRange, setDateRange] = useState<'7' | '30' | '90'>('30');

  const stats = getOverviewStats();
  const consultantStats = getConsultantStats();
  const purposeData = getPurposeDistribution();
  const dailyData = getDailyVisits(Number(dateRange));

  const handleExport = () => {
    const headers = [
      '访客姓名',
      '手机号码',
      '来访时间',
      '来访事由',
      '对接顾问',
      '状态',
      '意向等级',
      '跟进次数',
    ];

    const rows = visitRecords.map((record) => {
      const visitor = visitors.find((v) => v.id === record.visitorId);
      const consultant = consultants.find(
        (c) => c.id === record.salesConsultantId
      );
      const followUps = followUpRecords.filter(
        (f) => f.visitRecordId === record.id
      );

      return [
        visitor?.name || '-',
        visitor?.phone || '-',
        formatDate(record.visitTime),
        record.purpose === 'consultation'
          ? '咨询'
          : record.purpose === 'aftersale'
          ? '售后'
          : '商务洽谈',
        consultant?.name || '-',
        record.status === 'pending'
          ? '待跟进'
          : record.status === 'following'
          ? '跟进中'
          : record.status === 'converted'
          ? '已成交'
          : '已流失',
        record.intentionLevel || '-',
        followUps.length,
      ];
    });

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join(
      '\n'
    );
    const blob = new Blob(['\uFEFF' + csvContent], {
      type: 'text/csv;charset=utf-8;',
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `访客分析报表_${formatDate(new Date().toISOString())}.csv`;
    link.click();
  };

  const statCards = [
    {
      label: '今日访客',
      value: stats.todayVisits,
      icon: Users,
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
      trend: '+12%',
      trendUp: true,
    },
    {
      label: '本周访客',
      value: stats.weekVisits,
      icon: Calendar,
      color: 'from-amber-500 to-orange-500',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-600',
      trend: '+8%',
      trendUp: true,
    },
    {
      label: '总转化率',
      value: `${stats.conversionRate}%`,
      icon: Target,
      color: 'from-emerald-500 to-teal-500',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-600',
      trend: '+2.3%',
      trendUp: true,
    },
    {
      label: '待跟进数',
      value: stats.pendingFollowUps,
      icon: Bell,
      color: 'from-rose-500 to-pink-500',
      bgColor: 'bg-rose-50',
      textColor: 'text-rose-600',
      trend: '-5%',
      trendUp: false,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">数据看板</h1>
          <p className="text-slate-500">门店访客数据概览与销售业绩分析</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-white rounded-xl p-1 border border-slate-200">
            {([
              { key: '7', label: '7天' },
              { key: '30', label: '30天' },
              { key: '90', label: '90天' },
            ] as const).map((item) => (
              <button
                key={item.key}
                onClick={() => setDateRange(item.key)}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                  dateRange === item.key
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md'
                    : 'text-slate-600 hover:bg-slate-100'
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-medium hover:from-emerald-600 hover:to-teal-600 transition-all shadow-lg shadow-emerald-500/30"
          >
            <Download className="w-4 h-4" />
            导出报表
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-8">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className={cn(
                    'w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center shadow-lg',
                    card.color
                  )}
                >
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <span
                  className={cn(
                    'flex items-center gap-0.5 text-sm font-medium px-2 py-1 rounded-lg',
                    card.trendUp
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-red-50 text-red-600'
                  )}
                >
                  {card.trendUp ? (
                    <ArrowUpRight className="w-4 h-4" />
                  ) : (
                    <ArrowDownRight className="w-4 h-4" />
                  )}
                  {card.trend}
                </span>
              </div>
              <div className="text-3xl font-bold text-slate-800 mb-1">
                {card.value}
              </div>
              <div className="text-sm text-slate-500">{card.label}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2">
              <LineChart className="w-5 h-5 text-blue-500" />
              访客趋势
            </h3>
            <span className="text-sm text-slate-400">近 {dateRange} 天</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsLine data={dailyData}>
                <defs>
                  <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                  labelStyle={{ color: '#334155', fontWeight: 600 }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  name="访客数"
                  stroke="#f59e0b"
                  strokeWidth={3}
                  dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: 'white', strokeWidth: 2 }}
                  fill="url(#colorVisits)"
                />
              </RechartsLine>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2 mb-6">
            <PieChart className="w-5 h-5 text-purple-500" />
            来访事由分布
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPie>
                <Pie
                  data={purposeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="count"
                  nameKey="label"
                >
                  {purposeData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                  }}
                />
              </RechartsPie>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-4">
            {purposeData.map((item, index) => (
              <div key={item.purpose} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="text-slate-600">{item.label}</span>
                </div>
                <span className="font-semibold text-slate-700">
                  {item.count} 人
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <h3 className="font-semibold text-slate-800 flex items-center gap-2 mb-6">
          <Trophy className="w-5 h-5 text-amber-500" />
          销售顾问排行
        </h3>
        <div className="space-y-4">
          {consultantStats.map((stat, index) => (
            <div
              key={stat.consultantId}
              className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
            >
              <div
                className={cn(
                  'w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg',
                  index === 0
                    ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white'
                    : index === 1
                    ? 'bg-gradient-to-br from-slate-300 to-slate-400 text-white'
                    : index === 2
                    ? 'bg-gradient-to-br from-amber-600 to-amber-700 text-white'
                    : 'bg-slate-200 text-slate-600'
                )}
              >
                {index + 1}
              </div>
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 flex items-center justify-center text-white font-bold">
                {stat.consultantName.charAt(0)}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-slate-800">
                  {stat.consultantName}
                </div>
                <div className="text-sm text-slate-500 flex items-center gap-3">
                  <span>接待 {stat.totalVisits} 位</span>
                  <span>成交 {stat.convertedCount} 位</span>
                  <span>待跟进 {stat.pendingCount} 位</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-emerald-600">
                  {stat.conversionRate}%
                </div>
                <div className="text-xs text-slate-500">转化率</div>
              </div>
              <div className="w-32">
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(stat.conversionRate * 2, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
