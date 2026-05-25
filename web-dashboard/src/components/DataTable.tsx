// src/components/DataTable.tsx
'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import styles from '../styles/components.module.css';

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

export interface Column<T> {
  /** Unique key for the column – must correspond to a key in T or a custom accessor */
  key: string;
  /** Column header label */
  label: string;
  /** If true the column can be sorted */
  sortable?: boolean;
  /** Custom render function for the cell */
  render?: (row: T, index: number) => React.ReactNode;
  /** Width hint (CSS value) */
  width?: string;
  /** Text alignment */
  align?: 'left' | 'center' | 'right';
}

export interface DataTableProps<T extends Record<string, unknown>> {
  /** Column definitions */
  columns: Column<T>[];
  /** Row data */
  data: T[];
  /** Unique key field in T */
  rowKey: keyof T;
  /** Rows per page (default 10) */
  pageSize?: number;
  /** Show search bar */
  searchable?: boolean;
  /** Placeholder for the search bar */
  searchPlaceholder?: string;
  /** Fields to search against (defaults to all string fields) */
  searchFields?: (keyof T)[];
  /** Called when a row is clicked */
  onRowClick?: (row: T) => void;
  /** External search term (controlled mode) */
  externalSearch?: string;
  /** Empty state message */
  emptyMessage?: string;
}

type SortDirection = 'asc' | 'desc' | null;

/* ------------------------------------------------------------------ */
/*  Component                                                         */
/* ------------------------------------------------------------------ */

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  rowKey,
  pageSize = 10,
  searchable = false,
  searchPlaceholder = 'Search records…',
  searchFields,
  onRowClick,
  externalSearch,
  emptyMessage = 'No records found.',
}: DataTableProps<T>) {
  /* ---- local state ---- */
  const [internalSearch, setInternalSearch] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>(null);
  const [page, setPage] = useState(0);

  const search = externalSearch ?? internalSearch;

  /* ---- filtering ---- */
  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const lc = search.toLowerCase();
    return data.filter((row) => {
      const fields = searchFields ?? (Object.keys(row) as (keyof T)[]);
      return fields.some((f) => {
        const val = row[f];
        if (val == null) return false;
        return String(val).toLowerCase().includes(lc);
      });
    });
  }, [data, search, searchFields]);

  /* ---- sorting ---- */
  const sorted = useMemo(() => {
    if (!sortKey || !sortDir) return filtered;
    return [...filtered].sort((a, b) => {
      const aVal = a[sortKey as keyof T];
      const bVal = b[sortKey as keyof T];
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
      }
      const cmp = String(aVal).localeCompare(String(bVal));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  /* ---- pagination ---- */
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const pageData = sorted.slice(safePage * pageSize, (safePage + 1) * pageSize);

  /* ---- handlers ---- */
  const handleSort = useCallback(
    (key: string) => {
      if (sortKey === key) {
        if (sortDir === 'asc') setSortDir('desc');
        else if (sortDir === 'desc') {
          setSortKey(null);
          setSortDir(null);
        }
      } else {
        setSortKey(key);
        setSortDir('asc');
      }
      setPage(0);
    },
    [sortKey, sortDir],
  );

  const SortIcon = ({ colKey }: { colKey: string }) => {
    if (sortKey !== colKey) return <ChevronsUpDown size={13} style={{ opacity: 0.35 }} />;
    if (sortDir === 'asc') return <ChevronUp size={13} style={{ color: '#C9A84C' }} />;
    return <ChevronDown size={13} style={{ color: '#C9A84C' }} />;
  };

  /* ---- render ---- */
  return (
    <div style={{ width: '100%' }}>
      {/* Search bar (optional) */}
      {searchable && externalSearch === undefined && (
        <div style={{ marginBottom: '16px', position: 'relative', maxWidth: '400px' }}>
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={internalSearch}
            onChange={(e) => {
              setInternalSearch(e.target.value);
              setPage(0);
            }}
            style={{
              width: '100%',
              padding: '10px 14px',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-glow)',
              borderRadius: '8px',
              color: 'var(--text-primary)',
              fontSize: '14px',
              outline: 'none',
              transition: 'border-color 0.2s',
            }}
            onFocus={(e) => (e.currentTarget.style.borderColor = '#C9A84C')}
            onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--border-glow)')}
          />
        </div>
      )}

      {/* Table */}
      <div className={`glass-panel ${styles.tableContainer}`}>
        <table className={styles.table}>
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={styles.th}
                  style={{
                    width: col.width,
                    textAlign: col.align ?? 'left',
                    cursor: col.sortable ? 'pointer' : 'default',
                    userSelect: 'none',
                  }}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    {col.label}
                    {col.sortable && <SortIcon colKey={col.key} />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  style={{
                    padding: '40px 20px',
                    textAlign: 'center',
                    color: 'var(--text-secondary)',
                    fontSize: '14px',
                  }}
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              pageData.map((row, idx) => (
                <tr
                  key={String(row[rowKey])}
                  className={styles.tr}
                  style={{ cursor: onRowClick ? 'pointer' : 'default' }}
                  onClick={() => onRowClick?.(row)}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={styles.td}
                      style={{ textAlign: col.align ?? 'left' }}
                    >
                      {col.render
                        ? col.render(row, safePage * pageSize + idx)
                        : (row[col.key as keyof T] as React.ReactNode) ?? '—'}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '16px',
            fontSize: '13px',
            color: 'var(--text-secondary)',
          }}
        >
          <span>
            Showing {safePage * pageSize + 1}–{Math.min((safePage + 1) * pageSize, sorted.length)} of{' '}
            {sorted.length} records
          </span>

          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <PaginationButton
              disabled={safePage === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              <ChevronLeft size={16} />
            </PaginationButton>

            {Array.from({ length: totalPages }, (_, i) => (
              <PaginationButton key={i} active={i === safePage} onClick={() => setPage(i)}>
                {i + 1}
              </PaginationButton>
            ))}

            <PaginationButton
              disabled={safePage >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            >
              <ChevronRight size={16} />
            </PaginationButton>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Pagination Button                                                 */
/* ------------------------------------------------------------------ */

function PaginationButton({
  children,
  active = false,
  disabled = false,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      style={{
        padding: '6px 10px',
        minWidth: '32px',
        borderRadius: '6px',
        border: active ? '1px solid #C9A84C' : '1px solid rgba(255,255,255,0.08)',
        background: active ? 'rgba(201,168,76,0.12)' : 'rgba(255,255,255,0.03)',
        color: active ? '#C9A84C' : disabled ? 'rgba(255,255,255,0.2)' : '#B0B0C0',
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontSize: '13px',
        fontWeight: active ? 600 : 400,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.2s ease',
      }}
    >
      {children}
    </button>
  );
}

export default DataTable;
