'use client'

import type { CSSProperties } from 'react'

/**
 * Mock UI representations of Arcline's "Meridian UI" design system.
 * These render simplified UI blocks, NOT screenshots, showing
 * the design-spec version vs. the drifted production version.
 *
 * Drifts are AMPLIFIED so they're visible at a glance when dragging the slider.
 */

/* ─── Shared styles ─── */
const cardBase: CSSProperties = {
  borderRadius: 8,
  overflow: 'hidden',
  fontFamily: 'var(--font-body)',
}

/* ─── Design Spec Panel ─── */
export function DesignSpecPanel() {
  return (
    <div
      className="absolute inset-0"
      style={{
        background: '#F8F9FB',
        padding: 32,
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
      }}
    >
      {/* Top nav mock */}
      <div
        style={{
          height: 48,
          background: '#FFFFFF',
          borderRadius: 8,
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          gap: 16,
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        }}
      >
        <div style={{ width: 24, height: 24, borderRadius: 6, background: '#4F46E5' }} />
        <div style={{ height: 10, width: 80, borderRadius: 4, background: '#111827' }} />
        <div style={{ flex: 1 }} />
        {['Dashboard', 'Transactions', 'Settings'].map((label) => (
          <div
            key={label}
            style={{ height: 8, width: 64, borderRadius: 4, background: '#6B7280' }}
          />
        ))}
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            background: '#E5E7EB',
            marginLeft: 8,
          }}
        />
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: 16 }}>
        {[
          { label: 'Total Balance', value: '$24,500', color: '#4F46E5' },
          { label: 'Income', value: '$12,800', color: '#10B981' },
          { label: 'Expenses', value: '$8,200', color: '#EF4444' },
        ].map((stat) => (
          <div
            key={stat.label}
            style={{
              ...cardBase,
              flex: 1,
              background: '#FFFFFF',
              padding: 16,
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            }}
          >
            <div style={{ fontSize: 12, color: '#6B7280', marginBottom: 8, fontWeight: 500 }}>
              {stat.label}
            </div>
            <div
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: '#111827',
                fontFamily: 'var(--font-mono)',
              }}
            >
              {stat.value}
            </div>
            <div
              style={{
                height: 4,
                borderRadius: 2,
                background: stat.color,
                marginTop: 12,
                opacity: 0.2,
              }}
            />
          </div>
        ))}
      </div>

      {/* Divider between stats and transactions */}
      <div style={{ height: 1, background: '#E5E7EB', marginTop: -8, marginBottom: -8 }} />

      {/* Transaction card, correct spec */}
      <div
        style={{
          ...cardBase,
          background: '#FFFFFF',
          padding: 16,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          flex: 1,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>Recent Transactions</div>
          <div style={{ fontSize: 12, color: '#4F46E5', fontWeight: 500, cursor: 'pointer' }}>
            View All →
          </div>
        </div>

        {[
          { name: 'Stripe Payment', amount: '+$2,400', positive: true },
          { name: 'AWS Services', amount: '-$840', positive: false },
          { name: 'Client Invoice', amount: '+$5,200', positive: true },
          { name: 'Figma License', amount: '-$45', positive: false },
        ].map((tx, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '8px 0',
              borderTop: i > 0 ? '1px solid #E5E7EB' : 'none',
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: tx.positive ? '#ECFDF5' : '#FEF2F2',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
                // The glyph had no color of its own and inherited the app ink
                // #F5F5F7, which measured 1.03:1 on the green tile and 1.00:1
                // on the red. The same value in both panels: this is not one of
                // the scan's deviations, so it must not read as one.
                color: tx.positive ? '#047857' : '#B91C1C',
              }}
            >
              {tx.positive ? '↑' : '↓'}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: '#111827' }}>{tx.name}</div>
              <div style={{ fontSize: 11, color: '#6B7280' }}>Mar 8, 2026</div>
            </div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                fontFamily: 'var(--font-mono)',
                color: tx.positive ? '#10B981' : '#EF4444',
              }}
            >
              {tx.amount}
            </div>
          </div>
        ))}
      </div>

      {/* Button row */}
      <div style={{ display: 'flex', gap: 12 }}>
        <button
          style={{
            padding: '8px 16px',
            borderRadius: 8,
            background: '#4F46E5',
            color: 'white',
            fontSize: 13,
            fontWeight: 600,
            border: 'none',
            cursor: 'pointer',
          }}
        >
          New Transaction
        </button>
        <button
          style={{
            padding: '8px 16px',
            borderRadius: 8,
            background: 'transparent',
            color: '#6B7280',
            fontSize: 13,
            fontWeight: 500,
            border: '1px solid #E5E7EB',
            cursor: 'pointer',
          }}
        >
          Export CSV
        </button>
      </div>
    </div>
  )
}

/* ─── Production (Drifted) Panel ─── */
export function ProductionPanel() {
  return (
    <div
      className="absolute inset-0"
      data-role="page-background"
      style={{
        background: '#F6F7F9', // DRIFT: slightly different from spec #F8F9FB
        padding: 32,
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
      }}
    >
      {/* Top nav, drifted: wrong padding, wrong border-radius */}
      <div
        data-role="nav-bar"
        style={{
          height: 52, // DRIFT: should be 48, shifts everything below
          background: '#FFFFFF',
          borderRadius: 4, // DRIFT: should be 8
          display: 'flex',
          alignItems: 'center',
          padding: '0 12px', // DRIFT: should be 16px
          gap: 16,
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        }}
      >
        <div
          data-role="logo-mark"
          style={{ width: 24, height: 24, borderRadius: 6, background: '#4F46E5' }}
        />
        <div
          data-role="wordmark"
          style={{ height: 10, width: 80, borderRadius: 4, background: '#111827' }}
        />
        <div style={{ flex: 1 }} />
        {['Dashboard', 'Transactions', 'Settings'].map((label) => (
          <div
            key={label}
            data-role="nav-link"
            style={{ height: 8, width: 64, borderRadius: 4, background: '#6B7280' }}
          />
        ))}
        <div
          data-role="avatar"
          style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            background: '#E5E7EB',
            marginLeft: 8,
          }}
        />
      </div>

      {/* Stats row, multiple dramatic drifts */}
      <div data-role="stat-card-row" style={{ display: 'flex', gap: 12 /* DRIFT: should be 16 */ }}>
        {[
          { label: 'Total Balance', value: '$24,500', color: '#4F46E5', tinted: true },
          { label: 'Income', value: '$12,800', color: '#10B981', tinted: false },
          { label: 'Expenses', value: '$8,200', color: '#EF4444', tinted: false },
        ].map((stat) => (
          <div
            key={stat.label}
            data-role="stat-card"
            style={{
              ...cardBase,
              flex: 1,
              // BREAKING: "Total Balance" has wrong tinted background, instant visual
              background: stat.tinted ? '#EEEEFF' : '#FFFFFF',
              padding: 12, // DRIFT: should be 16
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            }}
          >
            <div
              data-role="stat-label"
              style={{ fontSize: 12, color: '#6B7280', marginBottom: 6, fontWeight: 400 }}
            >
              {stat.label}
            </div>
            <div
              data-role="stat-value"
              style={{
                fontSize: 18, // DRIFT: should be 20
                fontWeight: 700,
                color: '#1C1C30', // DRIFT: should be #111827
                fontFamily: 'var(--font-mono)',
              }}
            >
              {stat.value}
            </div>
            <div
              data-role="stat-bar"
              style={{
                height: 4,
                borderRadius: 2,
                background: stat.color,
                marginTop: 10,
                opacity: 0.2,
              }}
            />
          </div>
        ))}
      </div>

      {/* BREAKING: Missing divider, spec has a 1px divider here, production omits it entirely */}

      {/* Transaction card, multiple dramatic drifts */}
      <div
        data-role="transaction-card"
        style={{
          ...cardBase,
          background: '#FFFFFF',
          padding: 12, // BREAKING: should be 16
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12, // DRIFT: should be 16
          flex: 1,
          borderRadius: 6, // DRIFT: should be 8
        }}
      >
        <div
          data-role="card-header"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <div data-role="card-title" style={{ fontSize: 14, fontWeight: 500, color: '#111827' }}>
            {/* DRIFT: fontWeight should be 600 */}
            Recent Transactions
          </div>
          <div
            data-role="card-link"
            style={{
              fontSize: 14, // DRIFT: should be 12, visibly chunkier
              color: '#6366F1', // DRIFT: should be #4F46E5
              fontWeight: 700, // DRIFT: should be 500, bold instead of medium
              cursor: 'pointer',
            }}
          >
            View All →
          </div>
        </div>

        {[
          { name: 'Stripe Payment', amount: '+$2,400', positive: true },
          { name: 'AWS Services', amount: '-$840', positive: false },
          { name: 'Client Invoice', amount: '+$5,200', positive: true },
          { name: 'Figma License', amount: '-$45', positive: false },
        ].map((tx, i) => (
          <div
            key={i}
            data-role="transaction-row"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8, // DRIFT: should be 12
              padding: '6px 0', // DRIFT: should be 8px
              borderTop: i > 0 ? '1px solid #E5E7EB' : 'none',
            }}
          >
            <div
              data-role="row-icon"
              style={{
                width: 32,
                height: 32,
                // BREAKING: first icon is circle (50%) instead of rounded-square (8px)
                borderRadius: i === 0 ? '50%' : 4,
                background: tx.positive ? '#ECFDF5' : '#FEF2F2',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
                // The glyph had no color of its own and inherited the app ink
                // #F5F5F7, which measured 1.03:1 on the green tile and 1.00:1
                // on the red. The same value in both panels: this is not one of
                // the scan's deviations, so it must not read as one.
                color: tx.positive ? '#047857' : '#B91C1C',
              }}
            >
              {tx.positive ? '↑' : '↓'}
            </div>
            <div data-role="row-text" style={{ flex: 1 }}>
              <div data-role="row-name" style={{ fontSize: 13, fontWeight: 500, color: '#111827' }}>
                {tx.name}
              </div>
              <div data-role="row-date" style={{ fontSize: 11, color: '#6B7280' }}>
                Mar 8, 2026
              </div>
            </div>
            <div
              data-role="row-amount"
              style={{
                fontSize: 13,
                fontWeight: 600,
                fontFamily: 'var(--font-mono)',
                color: tx.positive ? '#10B981' : '#EF4444',
              }}
            >
              {tx.amount}
            </div>
          </div>
        ))}
      </div>

      {/* Button row, dramatic color drift */}
      <div data-role="button-row" style={{ display: 'flex', gap: 8 /* DRIFT: should be 12 */ }}>
        <button
          data-role="button-primary"
          style={{
            padding: '8px 14px',
            borderRadius: 6, // DRIFT: should be 8
            background: '#7C3AED', // BREAKING: clearly purple, should be #4F46E5 indigo
            color: 'white',
            fontSize: 13,
            fontWeight: 600,
            border: 'none',
            cursor: 'pointer',
          }}
        >
          New Transaction
        </button>
        <button
          data-role="button-secondary"
          style={{
            padding: '8px 16px',
            borderRadius: 6,
            background: 'transparent',
            color: '#6B7280',
            fontSize: 13,
            fontWeight: 500,
            border: '1px solid #D1D5DB', // DRIFT: should be #E5E7EB
            cursor: 'pointer',
          }}
        >
          Export CSV
        </button>
      </div>
    </div>
  )
}
