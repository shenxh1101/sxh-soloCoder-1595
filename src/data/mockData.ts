import type {
  SalesConsultant,
  Visitor,
  VisitRecord,
  FollowUpRecord,
  Reminder,
} from '../types';

const generateId = () => Math.random().toString(36).substring(2, 11);

export const consultants: SalesConsultant[] = [
  {
    id: 'consultant-1',
    name: '张晓明',
    role: 'sales',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhang',
  },
  {
    id: 'consultant-2',
    name: '李雪婷',
    role: 'sales',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=li',
  },
  {
    id: 'consultant-3',
    name: '王建国',
    role: 'sales',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wang',
  },
  {
    id: 'reception-1',
    name: '陈美丽',
    role: 'reception',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=chen',
  },
  {
    id: 'manager-1',
    name: '刘经理',
    role: 'manager',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=liu',
  },
];

const visitorNames = [
  '赵伟', '钱多多', '孙丽华', '周杰', '吴敏',
  '郑浩', '王芳', '冯磊', '陈静', '褚瑶',
  '卫东', '蒋琳', '沈涛', '韩雪', '杨帆',
  '朱军', '秦雨', '尤勇', '许晴', '何强',
];

const phoneNumbers = [
  '13800138001', '13900139002', '13700137003', '13600136004', '13500135005',
  '13400134006', '13300133007', '13200132008', '13100131009', '13000130010',
  '15900159011', '15800158012', '15700157013', '15600156014', '15500155015',
  '18800188016', '18700187017', '18600186018', '18500185019', '18900189020',
];

export const visitors: Visitor[] = visitorNames.map((name, index) => ({
  id: `visitor-${index + 1}`,
  name,
  phone: phoneNumbers[index],
  createdAt: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000).toISOString(),
}));

const purposes: ('consultation' | 'aftersale' | 'business')[] = ['consultation', 'aftersale', 'business'];
const statuses: ('pending' | 'following' | 'converted' | 'lost')[] = ['pending', 'following', 'converted', 'lost'];
const intentionLevels: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];

function randomDateWithinDays(days: number): string {
  const now = new Date();
  const randomMs = Math.random() * days * 24 * 60 * 60 * 1000;
  return new Date(now.getTime() - randomMs).toISOString();
}

function randomDateFromNow(hoursMin: number, hoursMax: number): string {
  const now = new Date();
  const randomMs = hoursMin * 60 * 60 * 1000 + Math.random() * (hoursMax - hoursMin) * 60 * 60 * 1000;
  return new Date(now.getTime() + randomMs).toISOString();
}

export const visitRecords: VisitRecord[] = [];
export const followUpRecords: FollowUpRecord[] = [];
export const reminders: Reminder[] = [];

visitors.forEach((visitor, visitorIndex) => {
  const visitCount = Math.floor(Math.random() * 3) + 1;
  
  for (let i = 0; i < visitCount; i++) {
    const visitId = `visit-${visitorIndex}-${i}`;
    const consultantId = consultants.filter(c => c.role === 'sales')[Math.floor(Math.random() * 3)].id;
    const purpose = purposes[Math.floor(Math.random() * purposes.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const intentionLevel = status !== 'pending' ? intentionLevels[Math.floor(Math.random() * intentionLevels.length)] : undefined;
    
    const visitTime = randomDateWithinDays(i === 0 ? 30 : 20);
    
    const dealAmount = status === 'converted'
      ? Math.floor(Math.random() * 200000) + 30000
      : undefined;
    const dealTime = status === 'converted'
      ? new Date(new Date(visitTime).getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
      : undefined;
    const dealNotes = status === 'converted'
      ? ['购买旗舰套餐', '基础版+扩展服务', '企业定制方案', '年度VIP会员', '全套产品组合'][Math.floor(Math.random() * 5)]
      : undefined;
    const lostReason = status === 'lost'
      ? ['价格过高', '选择竞品', '需求不符', '预算不足', '联系不上'][Math.floor(Math.random() * 5)]
      : undefined;
    
    visitRecords.push({
      id: visitId,
      visitorId: visitor.id,
      visitTime,
      purpose,
      salesConsultantId: consultantId,
      status,
      intentionLevel,
      notes: '',
      dealAmount,
      dealTime,
      dealNotes,
      lostReason,
    });

    if (status !== 'pending') {
      const followUpCount = Math.floor(Math.random() * 3) + 1;
      for (let j = 0; j < followUpCount; j++) {
        const followUpId = `followup-${visitorIndex}-${i}-${j}`;
        const followTime = new Date(new Date(visitTime).getTime() + (j + 1) * 24 * 60 * 60 * 1000).toISOString();
        
        const followContents = [
          '初次电话沟通，客户对产品感兴趣，约定下周来店详谈。',
          '客户到店体验产品，对性能表示满意，价格需要再考虑。',
          '跟进客户反馈，客户表示预算有限，推荐了性价比更高的方案。',
          '客户确认购买意向，进入合同洽谈阶段。',
          '客户已签约，感谢信任，后续做好服务跟进。',
          '客户表示近期暂不考虑，保持联系，后续再跟进。',
        ];
        
        const nextFollowTime = status === 'following' && j === followUpCount - 1 
          ? randomDateFromNow(24, 72) 
          : undefined;
        
        followUpRecords.push({
          id: followUpId,
          visitRecordId: visitId,
          content: followContents[Math.floor(Math.random() * followContents.length)],
          followTime,
          intentionLevel: intentionLevels[Math.floor(Math.random() * intentionLevels.length)],
          nextFollowTime,
          createdBy: consultantId,
        });

        if (nextFollowTime) {
          reminders.push({
            id: `reminder-${visitorIndex}-${i}-${j}`,
            visitRecordId: visitId,
            visitorName: visitor.name,
            visitorPhone: visitor.phone,
            remindTime: nextFollowTime,
            isCompleted: false,
            createdAt: followTime,
            note: '定期回访',
          });
        }
      }
    }
  }
});

const todayVisitors = 5;
for (let i = 0; i < todayVisitors; i++) {
  const visitId = `visit-today-${i}`;
  const visitorIndex = Math.floor(Math.random() * visitors.length);
  const visitor = visitors[visitorIndex];
  const consultantId = consultants.filter(c => c.role === 'sales')[Math.floor(Math.random() * 3)].id;
  
  const now = new Date();
  now.setHours(9 + i, Math.floor(Math.random() * 60), 0, 0);
  
  visitRecords.push({
    id: visitId,
    visitorId: visitor.id,
    visitTime: now.toISOString(),
    purpose: purposes[Math.floor(Math.random() * purposes.length)],
    salesConsultantId: consultantId,
    status: 'pending',
    intentionLevel: undefined,
  });
}
