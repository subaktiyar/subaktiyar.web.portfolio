"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function PasskeySignIn() {
  const router = useRouter();
  const [error, setError] = useState(false);
  async function signIn() {
    setError(false);
    const result = await authClient.signIn.passkey();
    if (result?.error) setError(true);
    else router.push("/studio");
  }
  return (
    <>
      <button type="button" className="btn" onClick={signIn}>
        Use a passkey
      </button>
      {error && (
        <p className="notice" role="alert">
          The passkey didn’t work. Add one from Profile after signing in another way.
        </p>
      )}
    </>
  );
}

type Key = { id: string; name?: string | null };

export function PasskeyList({ keys }: { keys: Key[] }) {
  const router = useRouter();
  const [error, setError] = useState("");
  async function run(task: Promise<{ error?: unknown } | null | undefined>, message: string) {
    setError("");
    if ((await task)?.error) setError(message);
    else router.refresh();
  }
  return (
    <div className="field">
      <b>Passkeys</b>
      <ul className="keys">
        {keys.map((k, i) => (
          <li key={k.id}>
            {k.name || `Passkey ${i + 1}`}
            <button
              type="button"
              className="danger"
              onClick={() =>
                confirm("Remove this passkey?") &&
                run(authClient.passkey.deletePasskey({ id: k.id }), "The passkey couldn’t be removed.")
              }
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="btn"
        onClick={() => run(authClient.passkey.addPasskey(), "The passkey wasn’t added. Try again.")}
      >
        Add a passkey
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
