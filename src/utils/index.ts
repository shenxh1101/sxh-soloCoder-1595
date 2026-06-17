import type { VisitPurpose, VisitStatus, IntentionLevel } from '../types';

export const purposeLabels: Record<VisitPurpose, string> = {
  consultation: '咨询',
  aftersale: '售后',
  business: '商务洽谈',
};

export const statusLabels: Record<VisitStatus, string> = {
  pending: '待跟进',
  following: '跟进中',
  converted: '已成交',
  lost: '已流失',
};

export const intentionLabels: Record<IntentionLevel, string> = {
  A: '高意向',
  B: '中意向',
  C: '低意向',
  D: '无意向',
};

export const purposeColors: Record<VisitPurpose, string> = {
  consultation: 'bg-blue-100 text-blue-700',
  aftersale: 'bg-amber-100 text-amber-700',
  business: 'bg-purple-100 text-purple-700',
};

export const statusColors: Record<VisitStatus, string> = {
  pending: 'bg-slate-100 text-slate-600',
  following: 'bg-blue-100 text-blue-700',
  converted: 'bg-emerald-100 text-emerald-700',
  lost: 'bg-red-100 text-red-700',
};

export const intentionColors: Record<IntentionLevel, string> = {
  A: 'bg-red-100 text-red-700',
  B: 'bg-orange-100 text-orange-700',
  C: 'bg-yellow-100 text-yellow-700',
  D: 'bg-slate-100 text-slate-500',
};

export function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return '刚刚';
  if (diffMins < 60) return `${diffMins}分钟前`;
  if (diffHours < 24) return `${diffHours}小时前`;
  if (diffDays < 7) return `${diffDays}天前`;
  
  return formatDate(dateStr);
}

export function isOverdue(dateStr: string): boolean {
  return new Date(dateStr) < new Date();
}

export function maskPhone(phone: string): string {
  if (!phone || phone.length < 7) return phone;
  return phone.slice(0, 3) + '****' + phone.slice(-4);
}

export function getInitials(name: string): string {
  if (!name) return '';
  return name.charAt(0);
}

export function formatCurrency(value: number): string {
  if (!value || isNaN(value)) return '¥0';
  return '¥' + value.toLocaleString('zh-CN');
}

export function formatPercent(value: number): string {
  if (!value || isNaN(value)) return '0.0%';
  return (value * 100).toFixed(1) + '%';
}

export function exportToCSV(data: any[], filename: string): void {
  if (!data || data.length === 0) {
    alert('没有可导出的数据');
    return;
  }

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map((row) =>
      headers
        .map((h) => {
          let value = row[h] ?? '';
          if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
            value = '"' + value.replace(/"/g, '""') + '"';
          }
          return value;
        })
        .join(',')
    ),
  ].join('\n');

  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
