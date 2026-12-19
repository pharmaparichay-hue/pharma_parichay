"use client";

import type { ReactNode } from "react";

/**
 * A destructive form button that asks for confirmation before firing a server
 * action. Kept in a client component because event handlers (the confirm
 * dialog) can only live on the client side in React 19.
 */
export function ConfirmButton({
  action, confirm, inputs = [], btnClass, children,
}: {
  action: (data: FormData) => void | Promise<void>;
  confirm: string;
  inputs?: Array<{ name: string; value: string }>;
  btnClass?: string;
  children: ReactNode;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(confirm)) e.preventDefault();
      }}
    >
      {inputs.map((i) => (
        <input key={i.name} type="hidden" name={i.name} value={i.value} />
      ))}
      <button type="submit" className={btnClass}>{children}</button>
    </form>
  );
}
