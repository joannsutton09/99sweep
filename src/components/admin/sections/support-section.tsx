'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import type { MessengerTicket, TeamMember } from '@/components/admin/admin-support-messenger';
import type { RunActionFn } from '@/components/admin/admin-types';

const AdminSupportMessenger = dynamic(
  () =>
    import('@/components/admin/admin-support-messenger').then(
      (m) => m.AdminSupportMessenger,
    ),
  { ssr: false },
);

export function SupportSection({
  tickets,
  teamMembers,
  actorId,
  ticketsHasMore,
  loadingMoreTickets,
  loadMoreTickets,
  runAction,
}: {
  tickets: MessengerTicket[];
  teamMembers: TeamMember[];
  actorId: string;
  ticketsHasMore: boolean;
  loadingMoreTickets: boolean;
  loadMoreTickets: () => Promise<void>;
  runAction: RunActionFn;
}) {
  return (
    <section className="mt-2">
      <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">
        Live Support Messenger ({tickets.length})
      </h2>
      <AdminSupportMessenger
        tickets={tickets}
        teamMembers={teamMembers}
        actorId={actorId}
        hasMore={ticketsHasMore}
        loadingMore={loadingMoreTickets}
        onLoadMore={() => void loadMoreTickets()}
        onAction={(body, msg) => runAction('/api/admin/support', body, msg)}
      />
    </section>
  );
}
