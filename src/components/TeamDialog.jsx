import Modal from './Modal.jsx';
import { formatWhen } from '../utils/history.js';

// Admins approve new accounts, choose who else is an admin, and remove access.
export default function TeamDialog({ account, members, onSetStatus, onSetRole, onClose }) {
  const pending = members.filter((m) => m.status === 'pending');
  const approved = members.filter((m) => m.status === 'approved');
  const removed = members.filter((m) => m.status === 'removed');
  const adminCount = approved.filter((m) => m.role === 'admin').length;

  function remove(member) {
    const verb = member.status === 'pending' ? 'Decline' : 'Remove';
    if (window.confirm(`${verb} ${member.name}? They won't be able to see the cards.`)) {
      onSetStatus(member.uid, 'removed');
    }
  }

  const who = (m) => (
    <div className="member-who">
      <div className="member-name">
        {m.name}
        {m.uid === account.uid && <span className="member-you">you</span>}
      </div>
      <div className="member-email">{m.email}</div>
    </div>
  );

  return (
    <Modal
      title="Team"
      onClose={onClose}
      footer={
        <>
          <span className="spacer" />
          <button type="button" className="btn" onClick={onClose}>
            Close
          </button>
        </>
      }
    >
      <p className="format-hint">
        Anyone can create an account from the sign-in screen; they can&rsquo;t see the cards until
        an admin approves them here. Everyone approved can edit cards. Admins can also manage the
        team.
      </p>

      <div className="edit-heading">Waiting for approval ({pending.length})</div>
      {pending.length === 0 ? (
        <p className="empty-hint">Nobody is waiting.</p>
      ) : (
        <ul className="member-list">
          {pending.map((m) => (
            <li key={m.uid} className="member pending">
              {who(m)}
              <div className="member-meta">asked {formatWhen(m.createdAt)}</div>
              <div className="member-actions">
                <button type="button" className="btn btn-sm btn-primary" onClick={() => onSetStatus(m.uid, 'approved')}>
                  Approve
                </button>
                <button type="button" className="btn btn-sm btn-danger" onClick={() => remove(m)}>
                  Decline
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="edit-heading">Members ({approved.length})</div>
      <ul className="member-list">
        {approved.map((m) => {
          const lastAdmin = m.role === 'admin' && adminCount <= 1;
          const self = m.uid === account.uid;
          return (
            <li key={m.uid} className="member">
              {who(m)}
              <div className="member-actions">
                <select
                  aria-label={`Role for ${m.name}`}
                  value={m.role}
                  disabled={self || lastAdmin}
                  title={self ? 'You can’t change your own role' : undefined}
                  onChange={(e) => onSetRole(m.uid, e.target.value)}
                >
                  <option value="editor">Editor</option>
                  <option value="admin">Admin</option>
                </select>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  disabled={self || lastAdmin}
                  onClick={() => remove(m)}
                >
                  Remove
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {removed.length > 0 && (
        <>
          <div className="edit-heading">Removed ({removed.length})</div>
          <ul className="member-list">
            {removed.map((m) => (
              <li key={m.uid} className="member removed">
                {who(m)}
                <div className="member-actions">
                  <button type="button" className="btn btn-sm" onClick={() => onSetStatus(m.uid, 'approved')}>
                    Give access back
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Modal>
  );
}
