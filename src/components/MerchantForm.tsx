'use client';

import Link from 'next/link';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { type Field, type FieldName, type LegalType, formShown, merchantFields, merchantForm as copy } from '@/content/merchant';
import { cls } from '@/lib/format';
import type { ShopState } from '@/three/shop3d';

type Values = Record<FieldName, string>;
type Errors = Partial<Record<FieldName | 'category' | 'send', string>>;

const EMPTY: Values = { name: '', register: '', branches: '1', address: '', contact: '', position: '', phone: '', email: '' };
const STEPS = copy.steps.length;

/** Digits only, without the country code people sometimes add. */
const phoneDigits = (v: string) => v.replace(/\D/g, '').replace(/^976(?=\d{8}$)/, '');

function check(field: Field, raw: string, type: LegalType): string | undefined {
  const v = raw.trim();
  if (!v) return field.required ? copy.errors.empty : undefined;
  if (field.name === 'register') {
    if (type === 'ORG') return /^\d{7}$/.test(v) ? undefined : copy.errors.orgRegister;
    return /^[А-ЯЁӨҮ]{2}\d{8}$/.test(v.toUpperCase()) ? undefined : copy.errors.personRegister;
  }
  if (field.name === 'phone') return phoneDigits(v).length === 8 ? undefined : copy.errors.phone;
  if (field.name === 'email') return /^\S+@\S+\.\S{2,}$/.test(v) ? undefined : copy.errors.email;
}

/** Stands in for the backend until it exists: waits a moment, and fails when there is no connection. */
async function send() {
  await new Promise((done) => setTimeout(done, 900));
  if (!navigator.onLine) throw new Error('offline');
}

/**
 * The merchant request, three short steps: who is asking and in what trade, the shop, and whom to call. Each step is
 * checked when the visitor moves on, and a mistake is explained under its own field. Answers are passed to the 3D shop
 * beside the form through `onShop`, which acts on them.
 */
export default function MerchantForm({ onShop }: { onShop: (next: Partial<ShopState>) => void }) {
  const [step, setStep] = useState(0);
  const [type, setType] = useState<LegalType>('ORG');
  const [category, setCategory] = useState('');
  const [values, setValues] = useState(EMPTY);
  const [says, setSays] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'open' | 'sending' | 'done'>('open');
  const card = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  /* a new step starts at its own top, and a screen reader hears its name */
  useEffect(() => {
    if (!moved.current) return;
    title.current?.focus({ preventScroll: true });
    const el = card.current;
    if (!el) return;
    /* sent: the page got shorter, so bring the whole shop back into view for its opening */
    if (status === 'done') el.closest('section')?.scrollIntoView();
    else if (el.getBoundingClientRect().top < parseFloat(getComputedStyle(el).scrollMarginTop) - 1) el.scrollIntoView();
  }, [step, status]);

  if (!formShown) {
    return (
      <div className="mcard mclosed">
        <p>{copy.fallback.text}</p>
        <a className="btn fill" href={copy.fallback.href} target="_blank" rel="noopener">
          {copy.fallback.button}
        </a>
      </div>
    );
  }

  const fields = step === 0 ? [] : merchantFields[type][step - 1];
  const go = (to: number) => {
    moved.current = true;
    setErrors({});
    setSays('');
    setStep(to);
    /* one more part of the shop lights up with every step behind the visitor */
    onShop({ lights: Math.max(to, category ? 1 : 0) });
  };
  const set = (name: FieldName, value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
    if (name === 'name') {
      onShop({ sign: value, lights: 2 });
      setSays(value.trim() ? copy.says.name : '');
    }
  };
  const setBranches = (n: number) => {
    const next = Math.min(999, Math.max(1, n || 1));
    set('branches', String(next));
    onShop({ branches: next });
    setSays(copy.says.branches(next));
  };
  const chooseType = (next: LegalType) => {
    setType(next);
    /* a company's name and register are not the person's */
    setValues((v) => ({ ...v, name: '', register: '', branches: '1' }));
    onShop({ floors: next === 'ORG' ? 2 : 1, sign: '', branches: 1 });
    setSays(copy.says[next]);
  };
  const chooseCategory = (id: string) => {
    setCategory(id);
    setErrors({});
    onShop({ good: id, lights: 1 });
    setSays(copy.says.category);
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status !== 'open') return;
    const form = e.currentTarget;
    const found: Errors = {};
    if (step === 0 && !category) found.category = copy.errors.category;
    fields.forEach((f) => {
      const wrong = check(f, values[f.name], type);
      if (wrong) found[f.name] = wrong;
    });
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (step < STEPS - 1) return go(step + 1);
    setStatus('sending');
    try {
      await send();
      moved.current = true;
      setStatus('done');
      onShop({ lights: 3, open: true, night: false });
    } catch {
      setErrors({ send: copy.errors.send });
      setStatus('open');
    }
  };

  if (status === 'done') {
    return (
      <div className="mcard mdone" ref={card}>
        <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
          <circle cx="32" cy="32" r="32" fill="var(--orange)" />
          <path d="M20 33l8.5 8.5L45 25" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h3 ref={title} tabIndex={-1}>
          {copy.done.title}
        </h3>
        <p>{copy.done.text(phoneDigits(values.phone))}</p>
        <Link className="btn line" href="/">
          {copy.done.home}
        </Link>
        {!copy.ready ? <small>{copy.done.preview}</small> : null}
      </div>
    );
  }

  return (
    <div className="mcard" ref={card}>
      <div className="mprog">
        <span className="mbars" aria-hidden="true">
          {copy.steps.map((s, i) => (
            <i key={s.title} className={i <= step ? 'on' : undefined} />
          ))}
        </span>
        <small>{copy.progress(step + 1, STEPS)}</small>
      </div>
      <h3 ref={title} tabIndex={-1}>
        {copy.steps[step].title}
      </h3>
      <p className="msays" aria-live="polite">
        <span key={says}>{says || copy.steps[step].text}</span>
      </p>
      <form onSubmit={submit} noValidate>
        {step === 0 ? (
          <>
            <fieldset aria-describedby={errors.category ? 'm-category-error' : undefined}>
              <legend className="sr">{copy.category.label}</legend>
              <div className="mgoods">
                {copy.category.options.map((o) => (
                  <label key={o.id}>
                    <input type="radio" name="category" checked={category === o.id} onChange={() => chooseCategory(o.id)} />
                    <img src={`/img/goods/${o.id}.webp`} alt="" width={300} height={225} />
                    <span>{o.label}</span>
                  </label>
                ))}
              </div>
              {errors.category ? (
                <p className="merr" id="m-category-error" role="alert">
                  {errors.category}
                </p>
              ) : null}
            </fieldset>
            <fieldset>
              <legend>{copy.type.label}</legend>
              <div className="mtypes">
                {copy.type.options.map((o) => (
                  <label className="mtype" key={o.id}>
                    <input type="radio" name="type" checked={type === o.id} onChange={() => chooseType(o.id as LegalType)} />
                    <b>{o.title}</b>
                    <span>{o.text}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </>
        ) : (
          <div className="mfields" key={step}>
            {fields.map((f) => {
              const wrong = errors[f.name];
              if (f.name === 'branches') {
                const n = Number(values.branches);
                return (
                  <div className="mfield half" key={f.name}>
                    <label htmlFor="m-branches">{f.label}</label>
                    <div className="mcount">
                      <button type="button" aria-label={copy.fewer} disabled={n < 2} onClick={() => setBranches(n - 1)}>
                        −
                      </button>
                      <input id="m-branches" name="branches" type="text" inputMode="numeric" autoComplete="off" value={values.branches} onChange={(e) => setBranches(parseInt(e.target.value.replace(/\D/g, ''), 10))} />
                      <button type="button" aria-label={copy.more} onClick={() => setBranches(n + 1)}>
                        +
                      </button>
                    </div>
                  </div>
                );
              }
              return (
                <div className={cls('mfield', f.half && 'half', wrong && 'wrong')} key={f.name}>
                  <label htmlFor={`m-${f.name}`}>
                    {f.label}
                    {f.required ? null : <small>{copy.optional}</small>}
                  </label>
                  <input
                    id={`m-${f.name}`}
                    name={f.name}
                    type={f.inputMode === 'email' ? 'email' : f.inputMode === 'tel' ? 'tel' : 'text'}
                    value={values[f.name]}
                    onChange={(e) => set(f.name, e.target.value)}
                    placeholder={f.placeholder}
                    autoComplete={f.autoComplete ?? 'off'}
                    inputMode={f.inputMode}
                    autoCapitalize={f.name === 'register' ? 'characters' : undefined}
                    maxLength={200}
                    aria-required={f.required}
                    aria-invalid={wrong ? true : undefined}
                    aria-describedby={wrong ? `m-${f.name}-error` : undefined}
                  />
                  {wrong ? (
                    <p className="merr" id={`m-${f.name}-error`}>
                      {wrong}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
        {errors.send ? (
          <p className="merr" role="alert">
            {errors.send}
          </p>
        ) : null}
        <div className="mact">
          {step > 0 ? (
            <button type="button" className="btn line" onClick={() => go(step - 1)} disabled={status === 'sending'}>
              {copy.back}
            </button>
          ) : null}
          <button type="submit" className="btn fill" disabled={status === 'sending'}>
            {status === 'sending' ? copy.sending : step < STEPS - 1 ? copy.next : copy.send}
          </button>
        </div>
      </form>
    </div>
  );
}
