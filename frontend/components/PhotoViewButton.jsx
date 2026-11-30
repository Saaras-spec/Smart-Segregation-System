'use client';

import { useState } from 'react';
import { BACKEND_ORIGIN } from '../lib/api';
import { getToken } from '../lib/auth';

/**
 * Fetches a protected waste collection photo with the user's JWT
 * and opens it in a new tab via an object URL.
 */
export default function PhotoViewButton({ imageUrl }) {
  const [loading, setLoading] = useState(false);

  const handleOpen = async () => {
    if (loading || !imageUrl) return;
    setLoading(true);
    try {
      const token = getToken();
      const response = await fetch(`${BACKEND_ORIGIN}${imageUrl}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) {
        throw new Error('Unable to load image');
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      window.open(objectUrl, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
    } catch {
      // Fallback: nothing to open if unauthorized or missing
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleOpen}
      disabled={loading}
      className="text-xs font-medium text-emerald-600 hover:underline disabled:opacity-50"
    >
      {loading ? 'Loading...' : 'View'}
    </button>
  );
}
