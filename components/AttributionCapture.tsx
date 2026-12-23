'use client';

import { useEffect } from 'react';
import { startAttribution } from '@/lib/attribution';

export default function AttributionCapture() {
  useEffect(() => startAttribution(), []);
  return null;
}
