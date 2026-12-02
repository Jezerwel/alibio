'use client';

import { useState } from 'react';
import { sendSignInLink } from '@/app/sign-in/actions';

export function SignInForm() {
  const [state, setState] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, setPending] = useState(false);
  return (
    <form
      className="signin__form book"
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        setState(await sendSignInLink(String(new FormData(e.currentTarget).get('email') ?? '')).finally(() => setPending(false)));
      }}
    >
      <div className="book__field">
        <label htmlFor="s-email">Email</label>
        <input id="s-email" name="email" type="email" required autoComplete="email" autoCapitalize="none" spellCheck={false}
          enterKeyHint="send" aria-describedby={state ? 's-msg' : undefined} />
      </div>
      <button type="submit" className="book__submit" disabled={pending}>{pending ? 'Sending…' : 'Email me a sign-in link'}</button>
      {state && <p id="s-msg" role={state.ok ? 'status' : 'alert'} className={state.ok ? 'signin__ok' : 'book__error'}>{state.message}</p>}
    </form>
  );
}
