'use client';

import { useMemo, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import PriceChart, { useWebSocketPriceData } from './PriceChart';
import type { ScannerResult } from '../lib/types';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronUpDownIcon,
  CheckBadgeIcon,
  LockClosedIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  ChatBubbleLeftRightIcon,
  PaperAirplaneIcon,
  FireIcon,
} from '@heroicons/react/24/solid';
import { VirtualItem } from '@tanstack/virtual-core';

interface TokenTableProps {
  title: string;
  tokens: ScannerResult[];
  loading: boolean;
  onLoadMore: () => void;
  hasMore: boolean;
  isLoadingMore?: boolean;
}

/** единый шаблон колонок: обязательно одинаков для header+rows */
const GRID =
  'grid grid-cols-[320px_110px_80px_110px_110px_160px_110px_90px_90px_90px_120px_140px_120px]';
/** общая мин-ширина (х-скролл) */
const MINW = 'min-w-[1600px]';

/* --- утилиты форматирования --- */
const num = (v: unknown) =>
  typeof v === 'number'
    ? v
    : typeof v === 'string'
      ? Number.parseFloat(v || '0')
      : 0;

const fmtPrice = (s: string) => {
  const p = parseFloat(s);
  if (!Number.isFinite(p)) return '$0';
  if (p < 0.000001) return `$${p.toExponential(2)}`;
  if (p < 0.01) return `$${p.toFixed(6)}`;
  if (p < 1) return `$${p.toFixed(4)}`;
  if (p < 100) return `$${p.toFixed(2)}`;
  return `$${p.toFixed(0)}`;
};

const money = (s: string) => {
  const n = parseFloat(s);
  if (!Number.isFinite(n)) return '$0';
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(2)}K`;
  return `$${n.toFixed(2)}`;
};

const fmtAge = (ts: string) => {
  const d = Date.now() - new Date(ts).getTime();
  const h = Math.floor(d / 36e5);
  const m = Math.floor((d % 36e5) / 6e4);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

const changeColor = (v?: string) => {
  const n = parseFloat(v || '0');
  if (n > 0) return 'text-emerald-400';
  if (n < 0) return 'text-rose-400';
  return 'text-gray-400';
};

const Change = ({ label, value }: { label: string; value?: string }) => {
  const n = parseFloat(value || '0');
  return (
    <div className={`flex items-center gap-1 text-xs ${changeColor(value)}`}>
      <span className='text-gray-400'>{label}</span>
      {n > 0 ? (
        <ArrowUpIcon className='h-3.5 w-3.5' />
      ) : n < 0 ? (
        <ArrowDownIcon className='h-3.5 w-3.5' />
      ) : (
        <ChevronUpDownIcon className='h-3.5 w-3.5 text-gray-500' />
      )}
      <span>{Number.isFinite(n) ? `${n}%` : '-'}</span>
    </div>
  );
};

const ChainPill = ({ id }: { id: number }) => {
  const map: Record<number, { name: string; dot: string }> = {
    1: { name: 'ETH', dot: 'bg-blue-400' },
    56: { name: 'BSC', dot: 'bg-yellow-400' },
    8453: { name: 'BASE', dot: 'bg-blue-500' },
    900: { name: 'SOL', dot: 'bg-violet-400' }, // твой SOL id
  };
  const c = map[id] || map[1];
  return (
    <span className='inline-flex items-center gap-1 rounded-md bg-gray-700/60 px-2 py-0.5 text-[10px] text-gray-200 ring-1 ring-gray-600'>
      <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
      {c.name}
    </span>
  );
};

const StatusDot = ({
  ok,
  title,
  icon,
}: {
  ok?: boolean | null;
  title: string;
  icon: 'verified' | 'locked' | 'safe' | 'burned' | 'freeze' | 'mint';
}) => {
  const base = 'h-5 w-5 rounded-full grid place-items-center ring-1';
  const palette =
    ok === false
      ? 'bg-rose-950 text-rose-400 ring-rose-700/40'
      : ok === true
        ? 'bg-emerald-950 text-emerald-400 ring-emerald-700/40'
        : 'bg-gray-800 text-gray-400 ring-gray-700/40';

  const Icon =
    icon === 'verified'
      ? CheckBadgeIcon
      : icon === 'locked'
        ? LockClosedIcon
        : icon === 'safe'
          ? ShieldCheckIcon
          : icon === 'burned'
            ? FireIcon
            : LockClosedIcon;

  return (
    <span className={`${base} ${palette}`} title={title}>
      <Icon className='h-3.5 w-3.5' />
    </span>
  );
};

const Socials = ({ t }: { t: ScannerResult }) => (
  <div className='flex items-center gap-2 text-gray-300'>
    {t.webLink && (
      <a
        href={t.webLink}
        target='_blank'
        rel='noreferrer'
        title='Website'
        className='hover:text-white'
      >
        <GlobeAltIcon className='h-4 w-4' />
      </a>
    )}
    {t.discordLink && (
      <a
        href={t.discordLink}
        target='_blank'
        rel='noreferrer'
        title='Discord'
        className='hover:text-white'
      >
        <ChatBubbleLeftRightIcon className='h-4 w-4' />
      </a>
    )}
    {t.telegramLink && (
      <a
        href={t.telegramLink}
        target='_blank'
        rel='noreferrer'
        title='Telegram'
        className='hover:text-white'
      >
        <PaperAirplaneIcon className='h-4 w-4 rotate-45' />
      </a>
    )}
  </div>
);

const HeaderCell = ({
  label,
  field,
  onSort,
  sortBy,
  sortOrder,
  align = 'left',
}: {
  label: string;
  field?: keyof ScannerResult;
  onSort: (f: keyof ScannerResult) => void;
  sortBy: keyof ScannerResult;
  sortOrder: 'asc' | 'desc';
  align?: 'left' | 'right' | 'center';
}) => (
  <div
    className={`px-3 ${align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : ''} ${
      field ? 'cursor-pointer hover:text-white' : ''
    }`}
    onClick={field ? () => onSort(field) : undefined}
  >
    <span className='inline-flex items-center gap-1'>
      {label}
      {field && sortBy === field && (
        <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
      )}
    </span>
  </div>
);

export default function TokenTable({
  title,
  tokens,
  loading,
  onLoadMore,
  hasMore,
  isLoadingMore = false,
}: TokenTableProps) {
  const [sortBy, setSortBy] = useState<keyof ScannerResult>('volume');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const sorted = useMemo(() => {
    return [...tokens].sort((a, b) => {
      const av =
        sortBy === 'age' ? new Date(a.age as string).getTime() : num(a[sortBy]);
      const bv =
        sortBy === 'age' ? new Date(b.age as string).getTime() : num(b[sortBy]);
      return sortOrder === 'asc' ? av - bv : bv - av;
    });
  }, [tokens, sortBy, sortOrder]);

  const handleSort = (field: keyof ScannerResult) => {
    if (sortBy === field) setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  /* ---- ВИРТУАЛИЗАЦИЯ (единый scroll) ---- */
  const parentRef = useRef<HTMLDivElement>(null);
  const rowVirtualizer = useVirtualizer({
    count: sorted.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 52, // высота строки
    overscan: 8,
  });

  if (loading) {
    return (
      <div className='rounded-lg border border-gray-800 bg-gray-900/60'>
        <div className='p-4'>
          <h3 className='mb-3 text-lg font-semibold text-white'>{title}</h3>
          <div className='space-y-2'>
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className='h-12 animate-pulse rounded bg-gray-800/80'
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='rounded-lg border border-gray-800 bg-gray-950/70'>
      <div className='p-4'>
        <h3 className='mb-3 text-lg font-semibold text-white'>{title}</h3>

        {/* один общий скролл по X и Y */}
        <div ref={parentRef} className='h-[560px] overflow-auto'>
          <div className={`${MINW}`}>
            {/* sticky header */}
            <div
              className={`${GRID} sticky top-0 z-10 border-b border-gray-800/80 bg-gray-950/90 pb-2 text-[12px] font-medium text-gray-400 backdrop-blur`}
            >
              <HeaderCell
                label='Token'
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
              <HeaderCell
                label='Price'
                field='price'
                align='right'
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
              <HeaderCell
                label='Age'
                field='age'
                align='center'
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
              <HeaderCell
                label='Volume'
                field='volume'
                align='right'
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
              <HeaderCell
                label='M.Cap'
                field='currentMcap'
                align='right'
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
              <HeaderCell
                label='Change'
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
              <HeaderCell
                label='Liquidity'
                field='liquidity'
                align='right'
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
              <HeaderCell
                label='Txns'
                field='txns'
                align='right'
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
              <HeaderCell
                label='Buys'
                field='buys'
                align='right'
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
              <HeaderCell
                label='Sells'
                field='sells'
                align='right'
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
              <HeaderCell
                label='Makers'
                field='makers'
                align='right'
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
              <HeaderCell
                label='Social'
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
              <HeaderCell
                label='Security'
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
            </div>

            {/* виртуализированное тело */}
            <div
              style={{
                height: rowVirtualizer.getTotalSize(),
                position: 'relative',
              }}
            >
              {rowVirtualizer.getVirtualItems().map((vRow: VirtualItem) => {
                const t: ScannerResult = sorted[vRow.index];
                return (
                  <Row
                    key={vRow.key}
                    token={t}
                    top={vRow.start}
                    index={vRow.index}
                    // передаём ref, который вызывает измерение виртуализатором
                    measureRef={rowVirtualizer.measureElement}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {hasMore && (
          <div className='mt-3 text-center'>
            <button
              onClick={onLoadMore}
              disabled={isLoadingMore}
              className='rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {isLoadingMore ? 'Loading...' : 'Load more'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

type RowProps = {
  token: ScannerResult;
  top: number;
  index: number;
  measureRef: (el: Element | null) => void;
};

/* --- строка таблицы (без собственного скролла) --- */
function Row({ token, top, index, measureRef }: RowProps) {
  const mock = useMemo(() => {
    const t = Math.floor(Date.now() / 60000) * 60000;
    return [
      {
        timestamp: t - 60000,
        price: parseFloat(token.price) * 0.98,
        volume: 0,
        change: 0,
      },
      {
        timestamp: t - 30000,
        price: parseFloat(token.price) * 1.02,
        volume: 0,
        change: 0,
      },
      { timestamp: t, price: parseFloat(token.price), volume: 0, change: 0 },
    ];
  }, [token.price]);

  const data = useWebSocketPriceData(mock, '1H');
  const diff24 = parseFloat(token.diff24H || '0');

  return (
    <div
      ref={measureRef}
      data-index={index}
      className={`${GRID} ${MINW} items-center border-b border-gray-800/80 bg-gray-900/40 hover:bg-gray-900/70`}
      style={{ position: 'absolute', top, left: 0, right: 0, height: 52 }}
    >
      {/* Token */}
      <div className='flex items-center gap-3 px-3 relative z-10'>
        <div className='pointer-events-none absolute inset-y-1 left-3 right-[calc(100%-260px)] z-0 [mask-image:linear-gradient(to_left,black,transparent)]'>
          <PriceChart
            data={data}
            width={400}
            height={40}
            color={diff24 >= 0 ? '#10B981' : '#EF4444'}
            showGrid={false}
          />
        </div>
        {token.token1ImageUri ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={token.token1ImageUri}
            alt={token.token1Name}
            className='h-8 w-8 rounded-full object-cover ring-1 ring-gray-700'
            onError={e =>
              ((e.target as HTMLImageElement).style.display = 'none')
            }
          />
        ) : (
          <div className='grid h-8 w-8 place-items-center rounded-full bg-blue-600 text-xs font-semibold text-white'>
            {token.token1Symbol?.[0] || '?'}
          </div>
        )}
        <div className='min-w-0'>
          <div className='flex items-center gap-2'>
            <span className='truncate font-medium text-gray-100'>
              {token.token1Name}
            </span>
            <ChainPill id={token.chainId} />
          </div>
          <div className='text-[11px] text-gray-400'>{token.token1Symbol}</div>
        </div>
      </div>

      {/* Price */}
      <div className='px-3 text-right'>
        <div className='font-medium text-gray-100'>{fmtPrice(token.price)}</div>
        <div className='text-[11px] text-gray-500'>FDV {money(token.fdv)}</div>
      </div>

      {/* Age */}
      <div className='px-3 text-center text-sm text-gray-300'>
        {fmtAge(token.age)}
      </div>

      {/* Volume */}
      <div className='px-3 text-right text-gray-100'>{money(token.volume)}</div>

      {/* M.Cap */}
      <div className='px-3 text-right'>
        <div className='text-gray-100'>{money(token.currentMcap)}</div>
        <div className='text-[11px] text-gray-500'>
          Init {money(token.initialMcap)}
        </div>
      </div>

      {/* Change */}
      <div className='px-3'>
        <div className='grid grid-cols-2 gap-x-3 gap-y-1'>
          <Change label='5m' value={token.diff5M} />
          <Change label='1h' value={token.diff1H} />
          <Change label='6h' value={token.diff6H} />
          <Change label='24h' value={token.diff24H} />
        </div>
      </div>

      {/* Liquidity */}
      <div className='px-3 text-right'>
        <div className='text-gray-100'>{money(token.liquidity)}</div>
        <div
          className={`text-[11px] ${
            parseFloat(token.percentChangeInLiquidity) >= 0
              ? 'text-emerald-400'
              : 'text-rose-400'
          }`}
        >
          {parseFloat(token.percentChangeInLiquidity) >= 0 ? '+' : ''}
          {token.percentChangeInLiquidity}%
        </div>
      </div>

      {/* Txns */}
      <div className='px-3 text-right'>
        <div className='text-gray-100'>
          {token.txns?.toLocaleString() || '0'}
        </div>
        <div className='text-[11px] text-gray-500'>txns</div>
      </div>

      {/* Buys */}
      <div className='px-3 text-right text-gray-100'>
        {token.buys?.toLocaleString() || '0'}
      </div>

      {/* Sells */}
      <div className='px-3 text-right text-gray-100'>
        {token.sells?.toLocaleString() || '0'}
      </div>

      {/* Makers */}
      <div className='px-3 text-right'>
        <div className='text-gray-100'>
          {token.makers?.toLocaleString() || '0'}
        </div>
        <div className='text-[11px] text-gray-500'>makers</div>
      </div>

      {/* Social */}
      <div className='px-3'>
        <Socials t={token} />
      </div>

      {/* Security */}
      <div className='px-3'>
        <div className='flex items-center gap-2'>
          <StatusDot
            ok={token.contractVerified}
            title='Verified'
            icon='verified'
          />
          <StatusDot
            ok={token.isFreezeAuthDisabled}
            title='Freezable'
            icon='freeze'
          />
          <StatusDot
            ok={token.isMintAuthDisabled}
            title='Mintable'
            icon='mint'
          />
          <StatusDot ok={token.liquidityLocked} title='Locked' icon='locked' />
          <StatusDot
            ok={token.honeyPot === false}
            title='Honeypot check'
            icon='safe'
          />
          <StatusDot ok={false} title='Burned' icon='burned' />
        </div>
      </div>

      {/* Chart */}
      {/*            <div className="px-3 flex items-center justify-end h-[52px]">
                <PriceChart
                    data={data}
                    width={110}
                    height={36}
                    color={diff24 >= 0 ? '#10B981' : '#EF4444'}
                    showGrid={false}
                />
            </div>*/}
    </div>
  );
}
