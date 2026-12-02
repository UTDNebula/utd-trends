'use client';

import { type SearchQuery } from '@/types/SearchQuery';
import { Skeleton, Tooltip, Typography } from '@mui/material';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';

type LoadingRmpSummaryProps = {
  legacyId?: string;
};

export function LoadingRmpSummary({ legacyId }: LoadingRmpSummaryProps) {
  return (
    <>
      <Skeleton variant="text" />
      <Skeleton variant="text" />
      <Skeleton variant="text" className="w-1/2" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Typography
          variant="overline"
          className="text-gray-700 dark:text-gray-300"
        >
          AI REVIEW SUMMARY
        </Typography>
        {legacyId ? (
          <Link
            href={'https://www.ratemyprofessors.com/professor/' + legacyId}
            target="_blank"
            className="underline text-blue-600 hover:text-blue-800 visited:text-purple-600"
          >
            Visit Rate My Professors
          </Link>
        ) : (
          <p>Visit Rate My Professors</p>
        )}
      </div>
    </>
  );
}

type Props = {
  open: boolean;
  searchQuery: SearchQuery;
  legacyId: string;
};

const GENERIC_ERROR = 'Problem loading AI review summary.';

export default function RmpSummary({ open, searchQuery, legacyId }: Props) {
  const [summary, setSummary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const status = !open
    ? 'closed'
    : error
      ? 'error'
      : summary === null
        ? 'loading'
        : 'done';

  // Fetch when opened
  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    const params = new URLSearchParams();
    if (searchQuery.profFirst)
      params.append('profFirst', searchQuery.profFirst);
    if (searchQuery.profLast) params.append('profLast', searchQuery.profLast);
    fetch(`/api/rmpSummary?${params.toString()}`, {
      method: 'GET',
      next: { revalidate: 3600 },
    })
      .then(async (res) => {
        const data = await res.json();
        if (cancelled) return;

        // 404 errors have prettier looking errors defined in api/rmpSummary/route.ts
        if (res.status === 404) {
          setError(data.data);
          return;
        }
        if (data.message !== 'success') {
          // a non 404 error happened (could be 500), which could be an
          // internal error message, so just return a generic error for the users
          setError(GENERIC_ERROR);
          return;
        }
        setSummary(data.data);
      })
      .catch(() => {
        if (!cancelled) setError(GENERIC_ERROR);
      });

    return () => {
      cancelled = true;
    };
  }, [open, searchQuery]);

  if (status === 'error') {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p>{error}</p>
        <Link
          href={'https://www.ratemyprofessors.com/professor/' + legacyId}
          target="_blank"
          className="underline text-blue-600 hover:text-blue-800 visited:text-purple-600"
        >
          Visit Rate My Professors
        </Link>
      </div>
    );
  }

  if (!summary) {
    return <LoadingRmpSummary legacyId={legacyId} />;
  }

  return (
    <>
      <p>{summary}</p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tooltip
          title="This summary is AI generated. Please double check any important information"
          placement="right"
        >
          <Typography
            variant="overline"
            className="text-gray-700 dark:text-gray-300"
          >
            AI REVIEW SUMMARY
          </Typography>
        </Tooltip>
        <Link
          href={'https://www.ratemyprofessors.com/professor/' + legacyId}
          target="_blank"
          className="underline text-blue-600 hover:text-blue-800 visited:text-purple-600"
        >
          Visit Rate My Professors
        </Link>
      </div>
    </>
  );
}
