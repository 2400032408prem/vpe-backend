import {FormEvent, useState} from 'react';
export const inputStyle = 'block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900';
export const buttonStyle = 'rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white disabled:opacity-50';
type Values = Record<string,string>;
export function Field({ name, label, type = 'text', max, min, initial, required = true }: {
  name: string; label: string; initial?:string; type?: string; max?: number; min?: number; required?: boolean;
}) {
  return <label className="block space-y-1 text-sm font-medium"><span>{label}</span>
    {type === 'textarea' ? <textarea className={inputStyle} name={name} defaultValue={initial} maxLength={max} required={required} />
      : <input className={inputStyle} name={name} defaultValue={initial} type={type} step={type==='number'?'0.01':undefined} min={type==='number'?0:undefined} minLength={min} maxLength={max} required={required} />}
  </label>;
}

export function PortalForm({ submit, action, children, resetAfter }: {
  submit: (values: Values) => Promise<void>; action: string; resetAfter?: boolean; children?: React.ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const values: Values = {};
    new FormData(event.currentTarget).forEach((value, name) => { values[name] = String(value); });
    setBusy(true);
    setError('');
    try { await submit(values); if(resetAfter) form.reset(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Request failed. Try again.'); }
    finally { setBusy(false); }
  }
  return <form onSubmit={send} className="space-y-4">
    {children}{error && <p role="alert" className="text-red-700">{error}</p>}
    <button className={buttonStyle} disabled={busy}>{busy ? 'Please wait…' : action}</button>
  </form>;
}

