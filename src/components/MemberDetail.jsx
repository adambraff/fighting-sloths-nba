import { useState } from 'react';

function DetailRow({ label, value, highlight = false }) {
  return (
    <div className="flex justify-between py-2 border-b border-gray-100 last:border-0">
      <span className="text-gray-500 text-sm">{label}</span>
      <span className={`text-sm ${highlight ? 'font-semibold text-blue-600' : 'text-gray-900'}`}>
        {value || '—'}
      </span>
    </div>
  );
}

function RiskBadgeLarge({ riskTier, status }) {
  if (status === 'Former') {
    return (
      <span className="px-3 py-1 text-sm font-medium rounded-full bg-purple-100 text-purple-800">
        Win-Back Candidate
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
    high: 'High Churn Risk',
    medium: 'Medium Churn Risk',
    low: 'Low Churn Risk',
    unknown: 'Unknown Risk',
  };

  return (
    <span className={`px-3 py-1 text-sm font-medium rounded-full ${colors[riskTier]}`}>
      {labels[riskTier]}
    </span>
  );
}

export default function MemberDetail({ member, onClose }) {
  const [copied, setCopied] = useState(false);

  const formatCurrency = (amount) => {
    if (!amount || amount === 0) return '$0';
    return `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDate = (dateStr) => {
    if (!dateStr || dateStr === 'None' || dateStr === 'NaT') return '—';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const copyOffer = () => {
    navigator.clipboard.writeText(member.personalized_offer);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{member.full_name}</h2>
            <p className="text-sm text-gray-500">{member.member_id}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Status & Risk */}
          <div className="flex items-center gap-3 flex-wrap">
            <span className={`px-3 py-1 text-sm font-medium rounded-full ${
              member.status === 'Active'
                ? 'bg-green-100 text-green-800'
                : 'bg-gray-100 text-gray-800'
            }`}>
              {member.status}
            </span>
            <RiskBadgeLarge riskTier={member.risk_tier} status={member.status} />
            <span className="px-3 py-1 text-sm font-medium rounded-full bg-blue-100 text-blue-800">
              Priority Score: {member.priority_score}
            </span>
          </div>

          {/* Personalized Offer */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-blue-900">
                {member.offer_type === 'loyalty' ? '🎁 Loyalty Offer' : '🔄 Win-Back Offer'}
              </h3>
              <button
                onClick={copyOffer}
                className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
              >
                {copied ? '✓ Copied!' : 'Copy Offer'}
              </button>
            </div>
            <p className="text-blue-800 leading-relaxed">{member.personalized_offer}</p>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Contact Information</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <DetailRow label="City" value={member.city} />
              <DetailRow label="State" value={member.state} />
              <DetailRow label="ZIP Code" value={member.zip} />
              <DetailRow label="Distance to Arena" value={`${member.distance_to_arena_miles} miles`} />
              <DetailRow label="Preferred Contact" value={member.preferred_contact_channel} />
              <DetailRow label="Marketing Opt-In" value={member.marketing_opt_in ? 'Yes' : 'No'} />
            </div>
          </div>

          {/* Membership Details */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Membership Details</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <DetailRow label="Account Type" value={member.account_type} />
              <DetailRow label="Ticket Plan" value={member.ticket_plan} />
              <DetailRow label="Seat Location" value={member.seat_location} />
              <DetailRow label="Number of Seats" value={member.num_seats} />
              <DetailRow label="Games in Plan" value={member.games_in_plan} />
              <DetailRow label="Payment Plan" value={member.payment_plan} />
              <DetailRow label="Original Source" value={member.original_source} />
            </div>
          </div>

          {/* Engagement & History */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Engagement & History</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <DetailRow label="Tenure" value={`${member.tenure_years} years`} highlight />
              <DetailRow label="First Purchase" value={formatDate(member.date_first_purchase)} />
              <DetailRow label="Last Purchase" value={formatDate(member.date_last_purchase)} />
              {member.status === 'Former' && (
                <DetailRow label="Cancel Date" value={formatDate(member.cancel_date)} />
              )}
              {member.status === 'Active' && (
                <>
                  <DetailRow label="Games Attended (12mo)" value={`${member.attended_games_last_12_months} / ${member.games_in_plan}`} />
                  <DetailRow label="Attendance Rate" value={`${member.attendance_rate}%`} />
                  <DetailRow label="Total Spend (12mo)" value={formatCurrency(member.total_spend_last_12_months)} highlight />
                </>
              )}
            </div>
          </div>

          {/* Satisfaction & Support */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Satisfaction & Support</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <DetailRow
                label="Satisfaction Score"
                value={member.satisfaction_score_1_to_10 ? `${member.satisfaction_score_1_to_10} / 10` : '—'}
              />
              <DetailRow label="Service Cases (12mo)" value={member.customer_service_cases_last_12_months} />
              {member.status === 'Active' && (
                <DetailRow
                  label="Propensity to Renew"
                  value={member.propensity_to_renew_0_to_1 ? `${(member.propensity_to_renew_0_to_1 * 100).toFixed(0)}%` : '—'}
                  highlight
                />
              )}
              {member.status === 'Former' && (
                <DetailRow label="Reason for Churn" value={member.reason_for_churn} highlight />
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t px-6 py-4 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Close
          </button>
          <button
            onClick={copyOffer}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            {copied ? '✓ Copied!' : 'Copy Offer to Clipboard'}
          </button>
        </div>
      </div>
    </div>
  );
}
