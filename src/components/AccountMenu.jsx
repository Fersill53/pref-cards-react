import { useEffect, useRef, useState } from 'react';

const initials = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '?';

// The signed-in person's circle in the corner: name, Team (admins) and Sign out.
export default function AccountMenu({ account, pendingCount, onTeam, onSignOut }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const isAdmin = account.role === 'admin';

  return (
    <div className="account" ref={ref}>
      <button
        type="button"
        className="account-button"
        aria-label={`Account: ${account.name}`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {initials(account.name)}
        {isAdmin && pendingCount > 0 && <span className="account-badge">{pendingCount}</span>}
      </button>
      {open && (
        <div className="account-menu" role="menu">
          <div className="account-who">
            <div className="account-name">{account.name}</div>
            <div className="account-email">{account.email}</div>
            <div className="account-role">{isAdmin ? 'Admin' : 'Editor'}</div>
          </div>
          {isAdmin && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onTeam();
              }}
            >
              Team
              {pendingCount > 0 && <span className="account-pending">{pendingCount} waiting</span>}
            </button>
          )}
          <button type="button" role="menuitem" onClick={onSignOut}>
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
