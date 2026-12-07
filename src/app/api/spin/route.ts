import { NextResponse } from 'next/server';
import { SPIN_PRIZES } from '@/lib/spin-engine';
import { requirePlayerAuth, unauthorizedResponse } from '@/lib/auth-guard';

export async function POST() {
  const playerAuth = await requirePlayerAuth();
  if (!playerAuth) return unauthorizedResponse();
  // Server-side weighted random selection
  const totalWeight = SPIN_PRIZES.reduce((sum, p) => sum + p.weight, 0);
  let randomVal = Math.random() * totalWeight;
  let selectedPrize = SPIN_PRIZES[0];

  for (const prize of SPIN_PRIZES) {
    if (randomVal < prize.weight) {
      selectedPrize = prize;
      break;
    }
    randomVal -= prize.weight;
  }

  const cooldownUntil = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  return NextResponse.json({
    success: true,
    prize: selectedPrize,
    cooldownUntil,
    serverTimestamp: new Date().toISOString(),
  });
}
