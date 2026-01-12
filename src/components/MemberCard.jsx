function RiskBadge({ riskTier, status }) {
  if (status === 'Former') {
    return (
      <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-purple-100 text-purple-800">
        Win-Back
      </span>
    );
  }

  const colors = {
    high: 'bg-red-100 text-red-800',
    medium: 'bg-yellow-100 text-yellow-800',
    low: 'bg-green-100 text-green-800',
    unknown: 'bg-gray-100 text-gray-800',
  };

  const labels = {
    high: 'High Risk',
    medium: 'Medium Risk',
    low: 'Low Risk',
    unknown: 'Unknown',
  };

  return (
    <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${colors[riskTier]}`}>
      {labels[riskTier]}
    </span>
  );
}

function StatusIndicator({ status }) {
  return (
    <span
      className={`inline-block w-2 h-2 rounded-full ${
        status === 'Active' ? 'bg-green-500' : 'bg-gray-400'
      }`}
    />
  );
}

export default function MemberCard({ member, onClick, rank }) {
  const formatCurrency = (amount) => {
    if (!amount || amount === 0) return '$0';
    return `$${amount.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  };

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg border border-gray-200 p-4 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between gap-3">
        {/* Left side - Main info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-medium text-gray-400">#{rank}</span>
            <StatusIndicator status={member.status} />
            <h3 className="font-semibold text-gray-900 truncate">{member.full_name}</h3>
          </div>

          <div className="flex items-center gap-2 mb-2">
            <RiskBadge riskTier={member.risk_tier} status={member.status} />
            <span className="text-xs text-gray-500">{member.member_id}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1 text-sm">
            <div>
              <span className="text-gray-500">Tenure:</span>{' '}
              <span className="font-medium">{member.tenure_years} yrs</span>
            </div>
            <div>
              <span className="text-gray-500">Plan:</span>{' '}
              <span className="font-medium">{member.ticket_plan}</span>
            </div>
            <div>
              <span className="text-gray-500">Seats:</span>{' '}
              <span className="font-medium">{member.num_seats} ({member.seat_location})</span>
            </div>
            {member.status === 'Active' ? (
              <div>
                <span className="text-gray-500">Spend:</span>{' '}
                <span className="font-medium">{formatCurrency(member.total_spend_last_12_months)}</span>
              </div>
            ) : (
              <div>
                <span className="text-gray-500">Reason:</span>{' '}
                <span className="font-medium">{member.reason_for_churn || 'Unknown'}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right side - Priority score */}
        <div className="text-right flex-shrink-0">
          <div className="text-xs text-gray-500 uppercase tracking-wide">Priority</div>
          <div className="text-2xl font-bold text-blue-600">{member.priority_score}</div>
        </div>
      </div>

      {/* Offer Preview */}
      <div className="mt-3 pt-3 border-t border-gray-100">
        <div className="flex items-start gap-2">
          <span className="text-xs font-medium text-gray-500 uppercase tracking-wide flex-shrink-0">
            {member.offer_type === 'loyalty' ? 'Loyalty Offer' : 'Win-Back Offer'}:
          </span>
          <p className="text-sm text-gray-600 line-clamp-2">{member.personalized_offer}</p>
        </div>
      </div>
    </div>
  );
}
