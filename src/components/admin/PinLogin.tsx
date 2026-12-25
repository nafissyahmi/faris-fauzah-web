'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { limits } from '@/config/wedding';
import { useLang } from '@/lib/i18n';
import { BottomNav } from '../BottomNav';
import { Icon } from '../Icon';
import { LangToggle } from '../LangToggle';
import { MonogramMenu } from '../MonogramMenu';

type Err = null | 'wrong' | 'locked' | 'error' | 'setup';
const PIN_LEN = limits.adminPinLength;

export function PinLogin() {
  const { t } = useLang();
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<Err>(null);
  const [toastKey, setToastKey] = useState(0);
  const [shake, setShake] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const dismiss = useCallback(() => {
    clearTimeout(timer.current);
    setErr(null);
  }, []);

  const showError = useCallback((e: Exclude<Err, null>) => {
    setErr(e);
    setToastKey((k) => k + 1);
    setShake(true);
    setTimeout(() => setShake(false), 340);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setErr(null);
      setPin('');
    }, 3500);
  }, []);

  const submit = useCallback(
    async (value: string) => {
      if (busy || value.length !== PIN_LEN) return;
      setBusy(true);
      try {
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ pin: value }),
        });
        if (res.ok) {
          router.refresh();
          return;
        }
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        showError(body.error === 'wrong_pin' ? 'wrong' : body.error === 'locked' ? 'locked' : body.error === 'not_configured' ? 'setup' : 'error');
      } catch {
        showError('error');
      } finally {
        setBusy(false);
      }
    },
    [busy, router, showError],
  );

  const press = useCallback(
    (d: string) => {
      if (busy) return;
      if (err) dismiss();
      setPin((cur) => {
        const next = (err ? '' : cur).concat(d).slice(0, PIN_LEN);
        if (next.length === PIN_LEN) setTimeout(() => submit(next), 120);
        return next;
      });
    },
    [busy, err, dismiss, submit],
  );

  const back = () => !busy && setPin((p) => p.slice(0, -1));
  const clear = () => !busy && setPin('');

  // Physical keyboard support.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') back();
      else if (e.key === 'Enter') submit(pin);
      else if (e.key === 'Escape' && err) dismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => () => clearTimeout(timer.current), []);

  const errText = {
    wrong: [t.wrongPinTitle, t.wrongPinBody],
    locked: [t.lockedTitle, t.lockedBody],
    error: [t.errorTitle, t.errorBody],
    setup: [t.errorTitle, t.setupMissing],
  } as const;
  const isErr = err !== null;

  const keyCls =
    'min-h-[54px] short:min-h-[46px] tiny:min-h-[42px] rounded-xl border border-primary/30 bg-white/10 text-white font-title text-title-md font-bold tabular-nums hover:bg-white/20 active:bg-primary active:text-on-primary transition-colors disabled:opacity-60';

  return (
    <div className="min-h-dvh flex flex-col bg-secondary text-on-secondary max-w-md mx-auto relative overflow-x-hidden pb-nav">
      <div aria-hidden="true" className="fixed inset-0 bg-secondary -z-10" />
      <div aria-hidden="true" className="absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-primary/10 blur-3xl pointer-events-none" />

      <header className="relative z-30 px-page-x pt-md tiny:pt-sm flex items-center justify-between gap-sm">
        <MonogramMenu active="admin" dark />
        <LangToggle dark />
      </header>

      <main className="flex-1 px-page-x py-lg short:py-sm flex flex-col items-center justify-center gap-lg short:gap-md tiny:gap-sm text-center relative z-10">
        <div className="flex flex-col items-center gap-2 max-w-xs">
          <span className="w-14 h-14 tiny:hidden rounded-full bg-primary/15 border border-primary/45 text-primary flex items-center justify-center">
            <Icon name="shield_lock" className="text-[26px]" />
          </span>
          <p className="font-label text-[11px] uppercase tracking-[0.22em] text-primary/85 font-bold mt-1">{t.coupleVault}</p>
          <h1 className="font-headline text-headline-lg text-white">{t.enterPin}</h1>
          <p className="font-body text-[14px] text-white/75 leading-relaxed">{t.vaultBody}</p>
        </div>

        <div
          className={`flex items-center justify-center gap-3 ${shake ? 'anim-pin-shake' : ''}`}
          role="img"
          aria-label={`${t.pinEntry}: ${pin.length}/${PIN_LEN}`}
        >
          {Array.from({ length: PIN_LEN }, (_, i) => {
            const filled = i < pin.length;
            const cls = isErr
              ? `border-[#FF6B7F] ${filled ? 'bg-[#EB2D4B]/30' : 'bg-transparent'}`
              : filled
                ? 'border-primary bg-primary scale-110'
                : 'border-primary/50 bg-transparent';
            return <span key={i} className={`w-4 h-4 rounded-full border-2 transition-all ${cls}`} />;
          })}
        </div>

        <div className="w-full max-w-[280px] grid grid-cols-3 gap-3 short:gap-2" role="group" aria-label={t.pinKeypad}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button key={d} type="button" disabled={busy} onClick={() => press(d)} className={keyCls}>
              {d}
            </button>
          ))}
          <button type="button" disabled={busy} onClick={clear} className="min-h-[54px] short:min-h-[46px] tiny:min-h-[42px] rounded-xl border border-primary/20 bg-white/5 text-primary font-label text-label-md font-bold hover:bg-white/15 transition-colors">
            {t.clear}
          </button>
          <button type="button" disabled={busy} onClick={() => press('0')} className={keyCls}>
            0
          </button>
          <button type="button" disabled={busy} onClick={back} aria-label={t.backspace} className="min-h-[54px] short:min-h-[46px] tiny:min-h-[42px] rounded-xl border border-primary/20 bg-white/5 text-primary flex items-center justify-center hover:bg-white/15 transition-colors">
            <Icon name="backspace" className="text-[22px]" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => submit(pin)}
          disabled={busy || pin.length !== PIN_LEN}
          className="w-full max-w-[280px] min-h-[50px] p-1 rounded-full border border-primary/65 bg-secondary/40 hover:border-primary transition-colors disabled:cursor-not-allowed"
        >
          <span className={`w-full min-h-[42px] px-5 py-2 rounded-full bg-primary text-on-primary font-label text-label-md font-bold inline-flex items-center justify-center gap-2 hover:bg-deep-wine transition-colors ${pin.length !== PIN_LEN && !busy ? 'opacity-80' : ''}`}>
            <Icon name={busy ? 'hourglass_top' : 'lock'} className="text-[18px]" />
            <span>{busy ? t.unlocking : t.unlock}</span>
          </span>
        </button>
      </main>

      <BottomNav active="admin" variant="dark" />

      {/* Scrim + crimson toast */}
      <div
        onClick={dismiss}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/55 transition-opacity duration-200 ${isErr ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      />
      <div className={`toast-wrap fixed left-4 right-4 z-50 mx-auto max-w-[362px] pointer-events-none ${isErr ? '' : 'toast-hidden'}`} aria-hidden={!isErr}>
        <div role="alert" className="relative w-full rounded-2xl bg-[#C81E3A]/95 backdrop-blur-md border border-[#FF8A99]/55 text-white overflow-hidden shadow-[0_16px_38px_rgba(0,0,0,0.55)] pointer-events-auto">
          {err && (
            <>
              <div className="px-4 py-3 flex items-center gap-3.5 text-left">
                <span aria-hidden="true" className="w-10 h-10 rounded-full bg-white/15 border border-white/40 text-white flex items-center justify-center shrink-0">
                  <Icon name="gpp_bad" className="text-[22px]" />
                </span>
                <div className="flex-1 min-w-0 pr-5">
                  <p className="font-label text-[14px] font-bold uppercase tracking-wide text-white leading-tight">{errText[err][0]}</p>
                  <p className="font-body text-[12.5px] text-white/90 leading-snug mt-0.5">{errText[err][1]}</p>
                </div>
                <button type="button" onClick={dismiss} aria-label={t.dismiss} className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full inline-flex items-center justify-center text-white/80 hover:text-white hover:bg-white/15 transition-colors">
                  <Icon name="close" className="text-[17px]" />
                </button>
              </div>
              <div className="h-1 w-full bg-black/20">
                <div key={toastKey} className="h-full bg-primary/85 rounded-r-full anim-toast-countdown" />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
