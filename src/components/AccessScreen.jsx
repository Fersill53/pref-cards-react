// Shown to signed-in people who aren't approved: waiting, removed by an admin, or
// when their account couldn't be checked.
export default function AccessScreen({ status, account, signOut }) {
  const removed = status === 'removed';
  const failed = status === 'error';
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="hero-eyebrow">OR reference</div>
        <h1 className="auth-brand">Surgical Preference Cards</h1>
        <h2 className="auth-title">
          {failed ? 'Couldn’t check your account' : removed ? 'You don’t have access' : 'Waiting for approval'}
        </h2>
        <p className="auth-hint">
          {failed
            ? 'Check your connection and reload the page.'
            : removed
            ? 'An admin has removed your access to these cards. Ask an admin on your team if you think this is a mistake.'
            : 'Your account was created. An admin on your team needs to approve it — this page opens the cards automatically as soon as they do.'}
        </p>
        {account && (
          <p className="auth-account">
            Signed in as <strong>{account.name}</strong>
            <br />
            {account.email}
          </p>
        )}
        <button type="button" className="btn auth-submit" onClick={signOut}>
          Sign out
        </button>
      </div>
    </div>
  );
}
