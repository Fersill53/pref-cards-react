import { useEffect, useState } from 'react';
import { collection, doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from './firebase.js';

// Everyone who has an account, live, for admins only (the rules let nobody else
// list accounts). Returns { members, setStatus, setRole }.
export function useTeam(enabled, adminName) {
  const [members, setMembers] = useState([]);

  useEffect(() => {
    if (!enabled || !db) return undefined;
    return onSnapshot(
      collection(db, 'users'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ uid: d.id, ...d.data() }));
        setMembers(list.sort((a, b) => a.name.localeCompare(b.name)));
      },
      () => setMembers([])
    );
  }, [enabled]);

  return {
    members,
    setStatus: (uid, status) =>
      updateDoc(
        doc(db, 'users', uid),
        status === 'approved'
          ? { status, approvedAt: Date.now(), approvedBy: adminName }
          : { status }
      ),
    setRole: (uid, role) => updateDoc(doc(db, 'users', uid), { role }),
  };
}
