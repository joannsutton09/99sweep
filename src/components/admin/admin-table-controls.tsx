'use client';

import React from 'react';

export function TableControls({
  filterValue,
  onFilterChange,
  filterOptions,
  perPage,
  onPerPageChange,
  page,
  totalPages,
  totalItems,
  onPageChange,
}: {
  filterValue: string;
  onFilterChange: (v: string) => void;
  filterOptions: Array<{ value: string; label: string }>;
  perPage: number;
  onPerPageChange: (n: number) => void;
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (p: number) => void;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={filterValue}
          onChange={(e) => {
            onFilterChange(e.target.value);
            onPageChange(1);
          }}
          className="rounded-lg border border-slate-700/80 bg-[#111827] px-3 py-1.5 font-medium text-slate-200 focus:border-indigo-500 focus:outline-none"
        >
          {filterOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-1.5 text-slate-400">
          Rows:
          <select
            value={perPage}
            onChange={(e) => {
              onPerPageChange(Number(e.target.value));
              onPageChange(1);
            }}
            className="rounded-lg border border-slate-700/80 bg-[#111827] px-2 py-1.5 font-medium text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </label>
        <span className="rounded-md bg-slate-800/80 px-2 py-1 text-[11px] font-medium text-slate-400">
          {totalItems} total
        </span>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(Math.max(1, page - 1))}
            className="rounded-lg border border-slate-700/80 bg-[#111827] px-2.5 py-1 font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-40"
          >
            Prev
          </button>
          <span className="text-slate-400">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            className="rounded-lg border border-slate-700/80 bg-[#111827] px-2.5 py-1 font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
