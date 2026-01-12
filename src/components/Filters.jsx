export default function Filters({ filters, setFilters, sortBy, setSortBy, resultCount }) {
  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-white rounded-lg border p-4 mb-6">
      <div className="flex flex-wrap gap-4 items-end">
        {/* Search */}
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
          <input
            type="text"
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            placeholder="Name, city, or member ID..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select
            value={filters.status}
            onChange={(e) => updateFilter('status', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Members</option>
            <option value="Active">Active Only</option>
            <option value="Former">Former Only</option>
          </select>
        </div>

        {/* Risk Tier Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Risk Tier</label>
          <select
            value={filters.riskTier}
            onChange={(e) => updateFilter('riskTier', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Risk Levels</option>
            <option value="high">High Risk</option>
            <option value="medium">Medium Risk</option>
            <option value="low">Low Risk</option>
          </select>
        </div>

        {/* Ticket Plan Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ticket Plan</label>
          <select
            value={filters.ticketPlan}
            onChange={(e) => updateFilter('ticketPlan', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Plans</option>
            <option value="Full Season">Full Season</option>
            <option value="Half Season">Half Season</option>
            <option value="Quarter Season">Quarter Season</option>
          </select>
        </div>

        {/* Seat Location Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Seat Location</label>
          <select
            value={filters.seatLocation}
            onChange={(e) => updateFilter('seatLocation', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Locations</option>
            <option value="Club Level">Club Level</option>
            <option value="Lower Bowl">Lower Bowl</option>
            <option value="Upper Bowl">Upper Bowl</option>
          </select>
        </div>

        {/* Sort By */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="priority">Priority Score</option>
            <option value="spend">Total Spend</option>
            <option value="tenure">Tenure</option>
            <option value="name">Name</option>
          </select>
        </div>
      </div>

      {/* Result Count */}
      <div className="mt-3 text-sm text-gray-600">
        Showing <span className="font-semibold">{resultCount.toLocaleString()}</span> members
        {filters.status !== 'all' || filters.riskTier !== 'all' || filters.ticketPlan !== 'all' || filters.seatLocation !== 'all' || filters.search ? (
          <button
            onClick={() => setFilters({ status: 'all', riskTier: 'all', ticketPlan: 'all', seatLocation: 'all', search: '' })}
            className="ml-2 text-blue-600 hover:text-blue-800 underline"
          >
            Clear filters
          </button>
        ) : null}
      </div>
    </div>
  );
}
