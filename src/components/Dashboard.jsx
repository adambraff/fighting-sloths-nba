import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

const RISK_COLORS = {
  high: '#ef4444',
  medium: '#f59e0b',
  low: '#22c55e',
};

const CHART_COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

function StatCard({ label, value, subtext, color = 'blue' }) {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200',
    red: 'bg-red-50 border-red-200',
    yellow: 'bg-yellow-50 border-yellow-200',
    green: 'bg-green-50 border-green-200',
  };

  return (
    <div className={`rounded-lg border p-4 ${colorClasses[color]}`}>
      <div className="text-sm text-gray-600">{label}</div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      {subtext && <div className="text-xs text-gray-500 mt-1">{subtext}</div>}
    </div>
  );
}

export default function Dashboard({ stats }) {
  const riskData = [
    { name: 'High Risk', value: stats.activeHighRisk, color: RISK_COLORS.high },
    { name: 'Medium Risk', value: stats.activeMediumRisk, color: RISK_COLORS.medium },
    { name: 'Low Risk', value: stats.activeLowRisk, color: RISK_COLORS.low },
  ];

  const revenueAtRisk = Math.round(stats.totalRevenue * (stats.activeHighRisk / stats.totalActive));

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Active Members"
          value={stats.totalActive.toLocaleString()}
          subtext="Current season ticket holders"
          color="blue"
        />
        <StatCard
          label="At Risk (High)"
          value={stats.activeHighRisk.toLocaleString()}
          subtext={`${Math.round((stats.activeHighRisk / stats.totalActive) * 100)}% of active members`}
          color="red"
        />
        <StatCard
          label="Former Members"
          value={stats.totalFormer.toLocaleString()}
          subtext="Win-back opportunities"
          color="yellow"
        />
        <StatCard
          label="Total Revenue (12mo)"
          value={`$${(stats.totalRevenue / 1000000).toFixed(1)}M`}
          subtext={`$${(revenueAtRisk / 1000).toFixed(0)}K at risk`}
          color="green"
        />
      </div>

      {/* Charts Row */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Risk Distribution Pie Chart */}
        <div className="bg-white rounded-lg border p-4">
          <h3 className="font-semibold text-gray-900 mb-4">Active Member Risk Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {riskData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [value.toLocaleString(), 'Members']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-2">
            {riskData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5 text-sm">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-gray-600">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Churn Reasons Bar Chart */}
        <div className="bg-white rounded-lg border p-4">
          <h3 className="font-semibold text-gray-900 mb-4">Churn Reasons (Former Members)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.churnReasons} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                <XAxis type="number" />
                <YAxis dataKey="reason" type="category" width={100} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [value.toLocaleString(), 'Members']} />
                <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Geographic Distribution */}
      <div className="bg-white rounded-lg border p-4">
        <h3 className="font-semibold text-gray-900 mb-4">Top Cities by Member Count</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.topCities}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="city"
                tick={{ fontSize: 11 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis />
              <Tooltip formatter={(value) => [value.toLocaleString(), 'Members']} />
              <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Insights */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">Key Insights</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>
            • <strong>{stats.activeHighRisk}</strong> active members are at high risk of not renewing
            — prioritize these for immediate outreach
          </li>
          <li>
            • <strong>{stats.churnReasons.find(r => r.reason === 'Cost')?.count || 0}</strong> former
            members left due to cost — consider win-back offers with discounts
          </li>
          <li>
            • <strong>{stats.churnReasons.find(r => r.reason === 'Schedule/Time')?.count || 0}</strong> former
            members cited schedule conflicts — promote flexible ticket exchange options
          </li>
          <li>
            • <strong>{stats.topCities[0]?.city}</strong> has the most members ({stats.topCities[0]?.count})
            — consider local appreciation events
          </li>
        </ul>
      </div>
    </div>
  );
}
