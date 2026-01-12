import { useState } from 'react';
import MemberCard from './MemberCard';

const ITEMS_PER_PAGE = 20;

export default function OutreachQueue({ members, onSelectMember }) {
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  const visibleMembers = members.slice(0, visibleCount);
  const hasMore = visibleCount < members.length;

  const loadMore = () => {
    setVisibleCount((prev) => Math.min(prev + ITEMS_PER_PAGE, members.length));
  };

  if (members.length === 0) {
    return (
      <div className="bg-white rounded-lg border p-8 text-center">
        <div className="text-gray-400 text-4xl mb-2">🔍</div>
        <h3 className="text-lg font-medium text-gray-900 mb-1">No members found</h3>
        <p className="text-gray-500">Try adjusting your filters to see more results.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Quick Stats Bar */}
      <div className="flex items-center gap-4 mb-4 text-sm">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-green-500" />
          <span className="text-gray-600">
            Active: {members.filter((m) => m.status === 'Active').length}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-gray-400" />
          <span className="text-gray-600">
            Former: {members.filter((m) => m.status === 'Former').length}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-red-500" />
          <span className="text-gray-600">
            High Risk: {members.filter((m) => m.risk_tier === 'high').length}
          </span>
        </div>
      </div>

      {/* Member Cards */}
      <div className="space-y-3">
        {visibleMembers.map((member, index) => (
          <MemberCard
            key={member.member_id}
            member={member}
            rank={index + 1}
            onClick={() => onSelectMember(member)}
          />
        ))}
      </div>

      {/* Load More */}
      {hasMore && (
        <div className="mt-6 text-center">
          <button
            onClick={loadMore}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Load More ({members.length - visibleCount} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
