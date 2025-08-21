import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import type { User as FirebaseUser } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import type { UserDoc } from "../../types";

type Ctx = {
  fbUser: FirebaseUser | null;
  profile: (UserDoc & { id: string }) | null;
  loading: boolean;
};
const AuthCtx = createContext<Ctx>({ fbUser: null, profile: null, loading: true });
export const useAuth = () => useContext(AuthCtx);

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<(UserDoc & { id: string }) | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setFbUser(u);
      if (u) {
        const snap = await getDoc(doc(db, "users", u.uid));
        setProfile(snap.exists() ? { id: snap.id, ...(snap.data() as UserDoc) } : null);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
  }, []);

  return <AuthCtx.Provider value={{ fbUser, profile, loading }}>{children}</AuthCtx.Provider>;
}
