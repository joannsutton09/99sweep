import { NextResponse } from 'next/server';
import { SPIN_PRIZES } from '@/lib/spin-engine';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({
      configured: false,
      canSpin: true,
      cooldownSecondsRemaining: 0,
      cooldownUntil: null,
      currentStreak: 1,
    });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: lastSpin } = await supabase
    .from('daily_spins')
    .select('cooldown_until, streak_day')
    .eq('user_id', user.id)
    .order('spun_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const cooldownMs = lastSpin?.cooldown_until ? new Date(lastSpin.cooldown_until).getTime() : 0;
  const diffSeconds = Math.max(0, Math.floor((cooldownMs - Date.now()) / 1000));

  return NextResponse.json({
    configured: true,
    canSpin: diffSeconds === 0,
    cooldownSecondsRemaining: diffSeconds,
    cooldownUntil: lastSpin?.cooldown_until ?? null,
    currentStreak: lastSpin?.streak_day ?? 1,
  });
}

export async function POST() {
  const supabase = await createSupabaseServerClient();

  // Weighted random selection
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

  if (!supabase) {
    return NextResponse.json({
      success: true,
      prize: selectedPrize,
      cooldownUntil,
      serverTimestamp: new Date().toISOString(),
    });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { data: lastSpin } = await supabase
    .from('daily_spins')
    .select('cooldown_until, streak_day')
    .eq('user_id', user.id)
    .order('spun_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (lastSpin?.cooldown_until && new Date(lastSpin.cooldown_until).getTime() > Date.now()) {
    return NextResponse.json(
      { success: false, error: 'Daily spin cooldown is still active.', cooldownUntil: lastSpin.cooldown_until },
      { status: 429 },
    );
  }

  const newStreak = ((lastSpin?.streak_day ?? 0) % 7) + 1;

  const { error: spinErr } = await supabase.from('daily_spins').insert({
    user_id: user.id,
    prize_type: selectedPrize.type,
    gc_amount: selectedPrize.gcAmount,
    sc_amount: selectedPrize.scAmount,
    streak_day: newStreak,
    cooldown_until: cooldownUntil,
  });

  if (spinErr) {
    return NextResponse.json({ success: false, error: spinErr.message }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    prize: selectedPrize,
    streak: newStreak,
    cooldownUntil,
    serverTimestamp: new Date().toISOString(),
  });
}
