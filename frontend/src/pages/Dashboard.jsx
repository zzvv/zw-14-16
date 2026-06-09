import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useRecruit } from '../context/RecruitContext'
import {
  Briefcase,
  Users,
  UserCheck,
  CalendarDays,
  Database,
  UserX,
  RefreshCw,
  Settings,
  Clock,
} from 'lucide-react'
import {
  ResponsiveContainer,
  FunnelChart,
  Funnel,
  Tooltip,
  LabelList,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Cell,
} from 'recharts'

const stageLabels = [
  '简历筛选',
  '初试',
  '复试',
  'HR面',
  'Offer',
  '入职',
]

const stageKeys = [
  'resumeScreen',
  'firstInterview',
  'secondInterview',
  'hrInterview',
  'offer',
  'onboard',
]

const FUNNEL_COLORS = [
  '#6366f1',
  '#8b5cf6',
  '#a855f7',
  '#d946ef',
  '#ec4899',
  '#f43f5e',
]

const AUTO_REFRESH_OPTIONS = [
  { value: 0, label: '关闭' },
  { value: 30, label: '30秒' },
  { value: 60, label: '1分钟' },
  { value: 300, label: '5分钟' },
]

function buildFunnelData(stats) {
  if (!stats) return []
  return stageKeys.map((key, i) => ({
    name: stageLabels[i],
    value: stats[key] || 0,
    fill: FUNNEL_COLORS[i],
  }))
}

function buildSourceData(stats) {
  if (!stats || !stats.sourceEffect) return []
  return Object.entries(stats.sourceEffect).map(([name, value]) => ({
    name,
    value,
  }))
}

function formatLastUpdate(date) {
  if (!date) return ''
  const now = new Date()
  const diff = Math.floor((now - date) / 1000)
  if (diff < 5) return '刚刚'
  if (diff < 60) return `${diff}秒前`
  if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`
  return date.toLocaleTimeString('zh-CN')
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { stats, loading, fetchStats } = useRecruit()
  const [lastUpdate, setLastUpdate] = useState(null)
  const [autoRefresh, setAutoRefresh] = useState(60)
  const [showRefreshMenu, setShowRefreshMenu] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const handleRefresh = useCallback(async () => {
    setRefreshing(true)
    try {
      await fetchStats()
      setLastUpdate(new Date())
    } finally {
      setRefreshing(false)
    }
  }, [fetchStats])

  useEffect(() => {
    handleRefresh()
  }, [handleRefresh])

  useEffect(() => {
    if (autoRefresh <= 0) return
    const timer = setInterval(() => {
      handleRefresh()
    }, autoRefresh * 1000)
    return () => clearInterval(timer)
  }, [autoRefresh, handleRefresh])

  const funnelData = buildFunnelData(stats)
  const sourceData = buildSourceData(stats)

  const handleCardClick = (card) => {
    if (!card.targetPath) return
    const params = new URLSearchParams()
    if (card.filters) {
      Object.entries(card.filters).forEach(([k, v]) => {
        if (v) params.append(k, v)
      })
    }
    const query = params.toString()
    navigate(query ? `${card.targetPath}?${query}` : card.targetPath)
  }

  const handleFunnelClick = (entry) => {
    if (!entry || !entry.name) return
    const params = new URLSearchParams()
    params.append('currentStage', entry.name)
    params.append('flowStatus', '进行中')
    navigate(`/candidates?${params.toString()}`)
  }

  const cards = [
    {
      title: '开放职位',
      value: stats?.openPositions ?? 0,
      icon: Briefcase,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      targetPath: '/positions',
      filters: { status: '已发布' },
    },
    {
      title: '活跃候选人',
      value: stats?.activeCandidates ?? 0,
      icon: Users,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      targetPath: '/candidates',
      filters: { flowStatus: '进行中' },
    },
    {
      title: '已录用',
      value: stats?.hired ?? 0,
      icon: UserCheck,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
      targetPath: '/candidates',
      filters: { flowStatus: '已录用' },
    },
    {
      title: '即将面试',
      value: stats?.upcomingInterviews ?? 0,
      icon: CalendarDays,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      targetPath: '/interviews',
      filters: { upcoming: 'true' },
    },
    {
      title: '人才库',
      value: stats?.talentPoolCount ?? 0,
      icon: Database,
      color: 'text-cyan-600',
      bg: 'bg-cyan-50',
      targetPath: '/talent-pool',
      filters: {},
    },
    {
      title: '已淘汰',
      value: stats?.rejected ?? 0,
      icon: UserX,
      color: 'text-rose-600',
      bg: 'bg-rose-50',
      targetPath: '/candidates',
      filters: { flowStatus: '已淘汰' },
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">招聘仪表盘</h1>
          <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
            <Clock className="h-3.5 w-3.5" />
            <span>
              上次更新：
              {lastUpdate ? formatLastUpdate(lastUpdate) : '加载中...'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 relative">
          <div className="relative">
            <button
              onClick={() => setShowRefreshMenu(!showRefreshMenu)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <Settings className="h-4 w-4" />
              {AUTO_REFRESH_OPTIONS.find((o) => o.value === autoRefresh)?.label}
            </button>
            {showRefreshMenu && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowRefreshMenu(false)}
                />
                <div className="absolute right-0 mt-1 z-20 w-32 rounded-md border border-gray-200 bg-white py-1 shadow-lg">
                  {AUTO_REFRESH_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => {
                        setAutoRefresh(opt.value)
                        setShowRefreshMenu(false)
                      }}
                      className={`block w-full text-left px-3 py-1.5 text-sm ${
                        autoRefresh === opt.value
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
            />
            {refreshing ? '刷新中...' : '刷新'}
          </button>
        </div>
      </div>

      {loading && !stats && (
        <div className="text-sm text-gray-500">加载中...</div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon
          const clickable = !!card.targetPath
          return (
            <div
              key={card.title}
              onClick={() => clickable && handleCardClick(card)}
              className={`rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all ${
                clickable
                  ? 'cursor-pointer hover:shadow-md hover:border-indigo-300 hover:-translate-y-0.5'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.title}</p>
                  <p className="mt-1 text-3xl font-semibold text-gray-900">
                    {card.value}
                  </p>
                </div>
                <div className={`rounded-lg ${card.bg} p-3`}>
                  <Icon className={`h-6 w-6 ${card.color}`} />
                </div>
              </div>
              {clickable && (
                <p className="mt-3 text-xs text-indigo-600 flex items-center gap-1">
                  点击查看详情
                </p>
              )}
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">招聘漏斗</h2>
            <p className="text-xs text-gray-500">点击阶段查看候选人</p>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <FunnelChart>
                <Tooltip
                  formatter={(value) => [`${value} 人`, '数量']}
                  cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }}
                />
                <Funnel
                  dataKey="value"
                  data={funnelData}
                  isAnimationActive
                  onClick={handleFunnelClick}
                >
                  {funnelData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.fill}
                      className="cursor-pointer transition-opacity hover:opacity-80"
                    />
                  ))}
                  <LabelList
                    position="inside"
                    fill="#fff"
                    stroke="none"
                    dataKey="name"
                    fontSize={12}
                  />
                  <LabelList
                    position="right"
                    fill="#374151"
                    stroke="none"
                    dataKey="value"
                    formatter={(v) => `${v}人`}
                    fontSize={12}
                  />
                </Funnel>
              </FunnelChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">渠道效果</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sourceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar
                  dataKey="value"
                  fill="#4f46e5"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
