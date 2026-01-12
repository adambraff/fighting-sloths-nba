/**
 * Utility functions for member prioritization and filtering.
 */

export function filterMembers(members, filters) {
  return members.filter(member => {
    // Status filter
    if (filters.status !== 'all' && member.status !== filters.status) {
      return false;
    }

    // Risk tier filter (active members only)
    if (filters.riskTier !== 'all' && member.status === 'Active' && member.risk_tier !== filters.riskTier) {
      return false;
    }

    // Ticket plan filter
    if (filters.ticketPlan !== 'all' && member.ticket_plan !== filters.ticketPlan) {
      return false;
    }

    // Seat location filter
    if (filters.seatLocation !== 'all' && member.seat_location !== filters.seatLocation) {
      return false;
    }

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const nameMatch = member.full_name.toLowerCase().includes(searchLower);
      const cityMatch = member.city.toLowerCase().includes(searchLower);
      const idMatch = member.member_id.toLowerCase().includes(searchLower);
      if (!nameMatch && !cityMatch && !idMatch) {
        return false;
      }
    }

    return true;
  });
}

export function sortMembers(members, sortBy) {
  const sorted = [...members];

  switch (sortBy) {
    case 'priority':
      sorted.sort((a, b) => b.priority_score - a.priority_score);
      break;
    case 'spend':
      sorted.sort((a, b) => (b.total_spend_last_12_months || 0) - (a.total_spend_last_12_months || 0));
      break;
    case 'tenure':
      sorted.sort((a, b) => b.tenure_years - a.tenure_years);
      break;
    case 'name':
      sorted.sort((a, b) => a.full_name.localeCompare(b.full_name));
      break;
    default:
      break;
  }

  return sorted;
}

export function getStats(members) {
  const active = members.filter(m => m.status === 'Active');
  const former = members.filter(m => m.status === 'Former');

  const activeHighRisk = active.filter(m => m.risk_tier === 'high').length;
  const activeMediumRisk = active.filter(m => m.risk_tier === 'medium').length;
  const activeLowRisk = active.filter(m => m.risk_tier === 'low').length;

  const totalRevenue = active.reduce((sum, m) => sum + (m.total_spend_last_12_months || 0), 0);

  const churnReasons = {};
  former.forEach(m => {
    const reason = m.reason_for_churn || 'Unknown';
    churnReasons[reason] = (churnReasons[reason] || 0) + 1;
  });

  const cities = {};
  members.forEach(m => {
    cities[m.city] = (cities[m.city] || 0) + 1;
  });

  const topCities = Object.entries(cities)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([city, count]) => ({ city, count }));

  return {
    totalActive: active.length,
    totalFormer: former.length,
    activeHighRisk,
    activeMediumRisk,
    activeLowRisk,
    totalRevenue,
    churnReasons: Object.entries(churnReasons).map(([reason, count]) => ({ reason, count })),
    topCities,
  };
}
