import { useState } from 'react';
import {
  Users,
  Search,
  Clock,
  MessageSquare,
  Calendar,
  ChevronRight,
  Send,
  Star,
  Phone as PhoneIcon,
  UserCheck,
  Plus,
  TrendingUp,
  CheckCircle2,
  XCircle,
  DollarSign,
  FileText,
  X,
  Save,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import {
  purposeLabels,
  statusLabels,
  intentionLabels,
  purposeColors,
  statusColors,
  intentionColors,
  formatDateTime,
  formatRelativeTime,
  formatDate,
} from '../utils';
import { cn } from '../lib/utils';
import type {
  VisitRecordWithDetails,
  IntentionLevel,
  VisitStatus,
  VisitPurpose,
} from '../types';

type ModalType = 'convert' | 'lost' | null;

export default function SalesPanel() {
  const {
    currentUser,
    getVisitRecordsByConsultant,
    addFollowUp,
    markVisitConverted,
    markVisitLost,
    getVisitRecordById,
  } = useAppStore();

  const [selectedVisit, setSelectedVisit] = useState<VisitRecordWithDetails | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<VisitStatus | 'all'>('all');
  const [purposeFilter, setPurposeFilter] = useState<VisitPurpose | 'all'>('all');
  const [modalType, setModalType] = useState<ModalType>(null);

  const [followUpContent, setFollowUpContent] = useState('');
  const [selectedIntention, setSelectedIntention] = useState<IntentionLevel | ''>('');
  const [nextFollowDate, setNextFollowDate] = useState('');
  const [nextFollowTime, setNextFollowTime] = useState('');

  const [dealAmount, setDealAmount] = useState('');
  const [dealDate, setDealDate] = useState('');
  const [dealNotes, setDealNotes] = useState('');
  const [lostReason, setLostReason] = useState('');

  const consultantId = currentUser?.id || 'consultant-1';
  const allVisits = getVisitRecordsByConsultant(consultantId);

  const filteredVisits = allVisits.filter((visit) => {
    const matchSearch =
      visit.visitorName.includes(searchTerm) ||
      visit.visitorPhone.includes(searchTerm);
    const matchStatus = statusFilter === 'all' || visit.status === statusFilter;
    const matchPurpose = purposeFilter === 'all' || visit.purpose === purposeFilter;
    return matchSearch && matchStatus && matchPurpose;
  });

  const refreshSelectedVisit = () => {
    if (selectedVisit) {
      const refreshed = getVisitRecordById(selectedVisit.id);
      setSelectedVisit(refreshed || null);
    }
  };

  const handleSelectVisit = (visit: VisitRecordWithDetails) => {
    setSelectedVisit(visit);
    setFollowUpContent('');
    setSelectedIntention('');
    setNextFollowDate('');
    setNextFollowTime('');
  };

  const handleAddFollowUp = () => {
    if (!selectedVisit || !followUpContent.trim()) return;

    let nextFollowTimeStr: string | undefined;
    if (nextFollowDate && nextFollowTime) {
      nextFollowTimeStr = new Date(`${nextFollowDate}T${nextFollowTime}`).toISOString();
    }

    addFollowUp({
      visitRecordId: selectedVisit.id,
      content: followUpContent,
      intentionLevel: selectedIntention || undefined,
      nextFollowTime: nextFollowTimeStr,
      createdBy: consultantId,
    });

    refreshSelectedVisit();

    setFollowUpContent('');
    setSelectedIntention('');
    setNextFollowDate('');
    setNextFollowTime('');
  };

  const handleOpenModal = (type: ModalType) => {
    setModalType(type);
    if (type === 'convert') {
      const now = new Date();
      setDealDate(formatDate(now.toISOString()));
      setDealAmount('');
      setDealNotes('');
    } else {
      setLostReason('');
    }
  };

  const handleCloseModal = () => {
    setModalType(null);
  };

  const handleConfirmConvert = () => {
    if (!selectedVisit || !dealAmount) return;
    const dealTime = dealDate ? new Date(dealDate).toISOString() : undefined;
    markVisitConverted(selectedVisit.id, {
      dealAmount: Number(dealAmount),
      dealTime,
      dealNotes: dealNotes || undefined,
    });
    refreshSelectedVisit();
    handleCloseModal();
  };

  const handleConfirmLost = () => {
    if (!selectedVisit || !lostReason.trim()) return;
    markVisitLost(selectedVisit.id, { lostReason });
    refreshSelectedVisit();
    handleCloseModal();
  };

  const stats = {
    total: allVisits.length,
    pending: allVisits.filter((v) => v.status === 'pending').length,
    following: allVisits.filter((v) => v.status === 'following').length,
    converted: allVisits.filter((v) => v.status === 'converted').length,
    lost: allVisits.filter((v) => v.status === 'lost').length,
    totalAmount: allVisits
      .filter((v) => v.status === 'converted' && v.dealAmount)
      .reduce((sum, v) => sum + (v.dealAmount || 0), 0),
  };

  return (
    <div className="h-[calc(100vh-4rem)] -m-8">
      <div className="h-full flex">
        <div className="w-96 bg-white border-r border-slate-200 flex flex-col">
          <div className="p-6 border-b border-slate-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h1 className="text-xl font-bold text-slate-800">我的访客</h1>
                <p className="text-sm text-slate-500">共 {stats.total} 位访客</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="text-center p-3 rounded-xl bg-slate-50">
                <div className="text-lg font-bold text-slate-700">{stats.pending}</div>
                <div className="text-xs text-slate-500">待跟进</div>
              </div>
              <div className="text-center p-3 rounded-xl bg-blue-50">
                <div className="text-lg font-bold text-blue-600">{stats.following}</div>
                <div className="text-xs text-blue-500">跟进中</div>
              </div>
              <div className="text-center p-3 rounded-xl bg-emerald-50">
                <div className="text-lg font-bold text-emerald-600">
                  {stats.converted}
                </div>
                <div className="text-xs text-emerald-500">已成交</div>
              </div>
              <div className="text-center p-3 rounded-xl bg-amber-50">
                <div className="text-lg font-bold text-amber-600">
                  ¥{(stats.totalAmount / 10000).toFixed(1)}万
                </div>
                <div className="text-xs text-amber-500">成交金额</div>
              </div>
            </div>

            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索访客姓名或电话"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm"
              />
            </div>

            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as VisitStatus | 'all')}
                className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-blue-500 focus:outline-none bg-white"
              >
                <option value="all">全部状态</option>
                <option value="pending">待跟进</option>
                <option value="following">跟进中</option>
                <option value="converted">已成交</option>
                <option value="lost">已流失</option>
              </select>
              <select
                value={purposeFilter}
                onChange={(e) => setPurposeFilter(e.target.value as VisitPurpose | 'all')}
                className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-blue-500 focus:outline-none bg-white"
              >
                <option value="all">全部事由</option>
                <option value="consultation">咨询</option>
                <option value="aftersale">售后</option>
                <option value="business">商务</option>
              </select>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filteredVisits.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>暂无访客</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredVisits.map((visit) => (
                  <button
                    key={visit.id}
                    onClick={() => handleSelectVisit(visit)}
                    className={cn(
                      'w-full p-4 text-left transition-all duration-200 hover:bg-slate-50',
                      selectedVisit?.id === visit.id &&
                        'bg-blue-50/50 border-l-4 border-l-blue-500'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 flex items-center justify-center text-white font-bold flex-shrink-0">
                        {visit.visitorName.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-slate-800 truncate">
                            {visit.visitorName}
                          </span>
                          <span
                            className={cn(
                              'text-xs px-2 py-0.5 rounded-full flex-shrink-0 ml-2',
                              statusColors[visit.status]
                            )}
                          >
                            {statusLabels[visit.status]}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span
                            className={cn(
                              'text-xs px-2 py-0.5 rounded-full',
                              purposeColors[visit.purpose]
                            )}
                          >
                            {purposeLabels[visit.purpose]}
                          </span>
                          {visit.intentionLevel && (
                            <span
                              className={cn(
                                'text-xs px-2 py-0.5 rounded-full',
                                intentionColors[visit.intentionLevel]
                              )}
                            >
                              {intentionLabels[visit.intentionLevel]}
                            </span>
                          )}
                          {visit.dealAmount && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                              ¥{visit.dealAmount.toLocaleString()}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatRelativeTime(visit.visitTime)}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0 mt-1" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 bg-slate-50 flex flex-col">
          {selectedVisit ? (
            <>
              <div className="bg-white border-b border-slate-200 p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-600 to-slate-800 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                      {selectedVisit.visitorName.charAt(0)}
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-800">
                        {selectedVisit.visitorName}
                      </h2>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-sm text-slate-500 flex items-center gap-1">
                          <PhoneIcon className="w-4 h-4" />
                          {selectedVisit.visitorPhone}
                        </span>
                        <span className="text-sm text-slate-500 flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {formatDateTime(selectedVisit.visitTime)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        'px-3 py-1.5 rounded-full text-sm font-medium',
                        statusColors[selectedVisit.status]
                      )}
                    >
                      {statusLabels[selectedVisit.status]}
                    </span>
                    <span
                      className={cn(
                        'px-3 py-1.5 rounded-full text-sm font-medium',
                        purposeColors[selectedVisit.purpose]
                      )}
                    >
                      {purposeLabels[selectedVisit.purpose]}
                    </span>
                    {selectedVisit.intentionLevel && (
                      <span
                        className={cn(
                          'px-3 py-1.5 rounded-full text-sm font-medium',
                          intentionColors[selectedVisit.intentionLevel]
                        )}
                      >
                        {intentionLabels[selectedVisit.intentionLevel]}
                      </span>
                    )}

                    {selectedVisit.status !== 'converted' &&
                      selectedVisit.status !== 'lost' && (
                        <div className="flex gap-2 ml-2">
                          <button
                            onClick={() => handleOpenModal('convert')}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-medium hover:from-emerald-600 hover:to-teal-600 transition-all shadow-md shadow-emerald-500/30"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            标记成交
                          </button>
                          <button
                            onClick={() => handleOpenModal('lost')}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 text-slate-600 text-sm font-medium hover:bg-slate-200 transition-all border border-slate-200"
                          >
                            <XCircle className="w-4 h-4" />
                            标记流失
                          </button>
                        </div>
                      )}
                  </div>
                </div>

                {(selectedVisit.dealAmount || selectedVisit.lostReason) && (
                  <div
                    className={cn(
                      'mt-5 p-4 rounded-xl',
                      selectedVisit.status === 'converted'
                        ? 'bg-emerald-50 border border-emerald-100'
                        : 'bg-red-50 border border-red-100'
                    )}
                  >
                    {selectedVisit.status === 'converted' ? (
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <div className="text-xs text-emerald-600 mb-1 flex items-center gap-1">
                            <DollarSign className="w-3.5 h-3.5" />
                            成交金额
                          </div>
                          <div className="text-xl font-bold text-emerald-700">
                            ¥{selectedVisit.dealAmount?.toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-emerald-600 mb-1 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            成交时间
                          </div>
                          <div className="text-sm font-medium text-emerald-700">
                            {selectedVisit.dealTime
                              ? formatDateTime(selectedVisit.dealTime)
                              : '-'}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-emerald-600 mb-1 flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5" />
                            成交备注
                          </div>
                          <div className="text-sm text-emerald-700">
                            {selectedVisit.dealNotes || '-'}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="text-xs text-red-600 mb-1 flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5" />
                          流失原因
                        </div>
                        <div className="text-sm text-red-700 font-medium">
                          {selectedVisit.lostReason}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-3xl mx-auto">
                  <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-blue-500" />
                    跟进记录
                    <span className="text-sm font-normal text-slate-400">
                      ({selectedVisit.followUps.length} 条)
                    </span>
                  </h3>

                  {selectedVisit.followUps.length === 0 ? (
                    <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-slate-200">
                      <MessageSquare className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                      <p className="text-slate-400">暂无跟进记录</p>
                      <p className="text-sm text-slate-300 mt-1">
                        添加第一条跟进记录开始跟进
                      </p>
                    </div>
                  ) : (
                    <div className="relative">
                      <div className="absolute left-6 top-2 bottom-2 w-0.5 bg-slate-200" />
                      <div className="space-y-6">
                        {selectedVisit.followUps.map((followUp, index) => (
                          <div
                            key={followUp.id}
                            className="relative flex gap-4"
                          >
                            <div
                              className={cn(
                                'w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 z-10',
                                index === 0
                                  ? 'bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg'
                                  : 'bg-slate-200'
                              )}
                            >
                              <UserCheck
                                className={cn(
                                  'w-5 h-5',
                                  index === 0 ? 'text-white' : 'text-slate-500'
                                )}
                              />
                            </div>
                            <div className="flex-1 bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-slate-700">
                                    {selectedVisit.consultantName}
                                  </span>
                                  {followUp.intentionLevel && (
                                    <span
                                      className={cn(
                                        'text-xs px-2 py-0.5 rounded-full',
                                        intentionColors[followUp.intentionLevel]
                                      )}
                                    >
                                      {intentionLabels[followUp.intentionLevel]}
                                    </span>
                                  )}
                                </div>
                                <span className="text-xs text-slate-400">
                                  {formatDateTime(followUp.followTime)}
                                </span>
                              </div>
                              <p className="text-slate-600 leading-relaxed">
                                {followUp.content}
                              </p>
                              {followUp.nextFollowTime && (
                                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2 text-sm">
                                  <Calendar className="w-4 h-4 text-amber-500" />
                                  <span className="text-slate-500">下次回访：</span>
                                  <span className="text-amber-600 font-medium">
                                    {formatDateTime(followUp.nextFollowTime)}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {selectedVisit.status !== 'converted' &&
                selectedVisit.status !== 'lost' && (
                  <div className="bg-white border-t border-slate-200 p-6">
                    <div className="max-w-3xl mx-auto">
                      <h4 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
                        <Plus className="w-5 h-5 text-blue-500" />
                        添加跟进记录
                      </h4>
                      <textarea
                        value={followUpContent}
                        onChange={(e) => setFollowUpContent(e.target.value)}
                        placeholder="请输入跟进内容，如沟通情况、客户反馈等..."
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none text-sm"
                        rows={3}
                      />

                      <div className="flex items-center gap-4 mt-4 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-slate-500">意向等级：</span>
                          <div className="flex gap-1">
                            {(['A', 'B', 'C', 'D'] as IntentionLevel[]).map(
                              (level) => (
                                <button
                                  key={level}
                                  type="button"
                                  onClick={() =>
                                    setSelectedIntention(
                                      selectedIntention === level ? '' : level
                                    )
                                  }
                                  className={cn(
                                    'w-8 h-8 rounded-lg text-sm font-bold transition-all',
                                    selectedIntention === level
                                      ? level === 'A'
                                        ? 'bg-red-500 text-white'
                                        : level === 'B'
                                        ? 'bg-orange-500 text-white'
                                        : level === 'C'
                                        ? 'bg-yellow-500 text-white'
                                        : 'bg-slate-500 text-white'
                                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                  )}
                                >
                                  {level}
                                </button>
                              )
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          <input
                            type="date"
                            value={nextFollowDate}
                            onChange={(e) => setNextFollowDate(e.target.value)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:border-blue-500 focus:outline-none"
                          />
                          <input
                            type="time"
                            value={nextFollowTime}
                            onChange={(e) => setNextFollowTime(e.target.value)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:border-blue-500 focus:outline-none"
                          />
                        </div>

                        <div className="flex-1" />

                        <button
                          onClick={handleAddFollowUp}
                          disabled={!followUpContent.trim()}
                          className={cn(
                            'px-6 py-2.5 rounded-xl font-medium text-white transition-all flex items-center gap-2',
                            followUpContent.trim()
                              ? 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 shadow-lg shadow-blue-500/30'
                              : 'bg-slate-300 cursor-not-allowed'
                          )}
                        >
                          <Send className="w-4 h-4" />
                          提交跟进
                        </button>
                      </div>
                    </div>
                  </div>
                )}
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                  <TrendingUp className="w-12 h-12 text-slate-300" />
                </div>
                <h3 className="text-xl font-semibold text-slate-600 mb-2">
                  选择一位访客
                </h3>
                <p className="text-slate-400">
                  从左侧列表选择访客查看详情和跟进记录
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {modalType && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl animate-bounce-in overflow-hidden">
            {modalType === 'convert' ? (
              <>
                <div className="bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">
                        标记成交
                      </h3>
                      <p className="text-white/80 text-sm">
                        记录成交信息：{selectedVisit?.visitorName}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleCloseModal}
                    className="text-white/80 hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-6 space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      成交金额（元） *
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">
                        ¥
                      </span>
                      <input
                        type="number"
                        value={dealAmount}
                        onChange={(e) => setDealAmount(e.target.value)}
                        placeholder="请输入成交金额"
                        className="w-full pl-8 pr-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-lg font-medium"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      成交日期
                    </label>
                    <input
                      type="date"
                      value={dealDate}
                      onChange={(e) => setDealDate(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      成交备注
                    </label>
                    <textarea
                      value={dealNotes}
                      onChange={(e) => setDealNotes(e.target.value)}
                      placeholder="可填写产品型号、付款方式等信息..."
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 resize-none text-sm"
                    />
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={handleCloseModal}
                      className="flex-1 px-4 py-3 rounded-xl bg-slate-100 text-slate-600 font-medium hover:bg-slate-200 transition-colors"
                    >
                      取消
                    </button>
                    <button
                      onClick={handleConfirmConvert}
                      disabled={!dealAmount}
                      className={cn(
                        'flex-1 px-4 py-3 rounded-xl font-medium text-white transition-all flex items-center justify-center gap-2',
                        dealAmount
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-lg shadow-emerald-500/30'
                          : 'bg-slate-300 cursor-not-allowed'
                      )}
                    >
                      <Save className="w-4 h-4" />
                      确认成交
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="bg-gradient-to-r from-slate-600 to-slate-700 px-6 py-5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                      <XCircle className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">标记流失</h3>
                      <p className="text-white/80 text-sm">
                        记录流失原因：{selectedVisit?.visitorName}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleCloseModal}
                    className="text-white/80 hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-6 space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      流失原因 *
                    </label>
                    <textarea
                      value={lostReason}
                      onChange={(e) => setLostReason(e.target.value)}
                      placeholder="请简要描述客户流失的原因，帮助后续改进..."
                      rows={5}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-500/20 resize-none text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {['价格过高', '选择竞品', '需求不符', '预算不足', '联系不上'].map(
                      (reason) => (
                        <button
                          key={reason}
                          type="button"
                          onClick={() => setLostReason(reason)}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-sm hover:bg-slate-200 transition-colors"
                        >
                          {reason}
                        </button>
                      )
                    )}
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={handleCloseModal}
                      className="flex-1 px-4 py-3 rounded-xl bg-slate-100 text-slate-600 font-medium hover:bg-slate-200 transition-colors"
                    >
                      取消
                    </button>
                    <button
                      onClick={handleConfirmLost}
                      disabled={!lostReason.trim()}
                      className={cn(
                        'flex-1 px-4 py-3 rounded-xl font-medium text-white transition-all flex items-center justify-center gap-2',
                        lostReason.trim()
                          ? 'bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 shadow-lg shadow-slate-500/30'
                          : 'bg-slate-300 cursor-not-allowed'
                      )}
                    >
                      <Save className="w-4 h-4" />
                      确认流失
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
