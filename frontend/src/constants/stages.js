export const STAGE_LABELS = [
  '简历筛选',
  '电话初筛',
  '一面',
  '二面',
  'HR面',
  '录用审批',
  '发Offer',
  '入职',
]

export const STAGE_KEYS = [
  'resumeScreen',
  'phoneScreen',
  'firstInterview',
  'secondInterview',
  'hrInterview',
  'approval',
  'offer',
  'onboard',
]

export const FUNNEL_COLORS = [
  '#6366f1',
  '#8b5cf6',
  '#a855f7',
  '#d946ef',
  '#ec4899',
  '#f43f5e',
  '#f97316',
  '#10b981',
]

export const STAGE_BADGE = {
  简历筛选: 'bg-gray-100 text-gray-700',
  电话初筛: 'bg-sky-100 text-sky-700',
  一面: 'bg-blue-100 text-blue-700',
  二面: 'bg-indigo-100 text-indigo-700',
  HR面: 'bg-purple-100 text-purple-700',
  录用审批: 'bg-amber-100 text-amber-700',
  发Offer: 'bg-rose-100 text-rose-700',
  入职: 'bg-emerald-100 text-emerald-700',
}

export const STAGE_OPTIONS = [
  { value: '', label: '全部阶段' },
  ...STAGE_LABELS.map((label) => ({ value: label, label })),
]

export const INTERVIEW_STAGE_OPTIONS = [
  { value: '', label: '请选择' },
  ...STAGE_LABELS.map((label) => ({ value: label, label })),
]
