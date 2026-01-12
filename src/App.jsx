import { useState, useMemo } from 'react';
import Dashboard from './components/Dashboard';
import OutreachQueue from './components/OutreachQueue';
import MemberDetail from './components/MemberDetail';
import Filters from './components/Filters';
import membersData from './data/members.json';
import { filterMembers, sortMembers, getStats } from './utils/prioritization';

function App() {
  const [filters, setFilters] = useState({
    status: 'all',
    riskTier: 'all',
    ticketPlan: 'all',
    seatLocation: 'all',
    search: '',
  });
  const [sortBy, setSortBy] = useState('priority');
  const [selectedMember, setSelectedMember] = useState(null);
  const [activeTab, setActiveTab] = useState('queue');

  const filteredMembers = useMemo(() => {
    return sortMembers(filterMembers(membersData, filters), sortBy);
  }, [filters, sortBy]);

  const stats = useMemo(() => {
    return getStats(membersData);
  }, []);

  const filteredStats = useMemo(() => {
    return getStats(filteredMembers);
  }, [filteredMembers]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-900 to-blue-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-3xl">🦥</div>
              <div>
                <h1 className="text-xl font-bold">Fighting Sloths</h1>
                <p className="text-blue-200 text-sm">Next Best Action Tool</p>
              </div>
            </div>
            <div className="text-right text-sm">
              <div className="text-blue-200">Season Ticket Members</div>
              <div className="text-2xl font-bold">{membersData.length.toLocaleString()}</div>
            </div>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="flex gap-1">
            <button
              onClick={() => setActiveTab('queue')}
              className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                activeTab === 'queue'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Outreach Queue
            </button>
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                activeTab === 'dashboard'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Analytics Dashboard
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'dashboard' ? (
          <Dashboard stats={stats} />
        ) : (
          <>
            <Filters
              filters={filters}
              setFilters={setFilters}
              sortBy={sortBy}
              setSortBy={setSortBy}
              resultCount={filteredMembers.length}
            />
            <OutreachQueue
              members={filteredMembers}
              onSelectMember={setSelectedMember}
            />
          </>
        )}
      </main>

      {/* Member Detail Modal */}
      {selectedMember && (
        <MemberDetail
          member={selectedMember}
          onClose={() => setSelectedMember(null)}
        />
      )}
    </div>
  );
}

export default App;
