import { useEffect, useState } from "react";
import { getRoles } from "../api/roles";

export function useRoles() {
  const [roles, setRoles] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadRoles() {
      try {
        const data = await getRoles();

        if (cancelled) return;
        setRoles(data);
        setError("");
      } catch (loadError) {
        console.error(loadError);

        if (cancelled) return;
        setError("Nie udało się pobrać ról z serwera.");
      }
    }

    loadRoles();

    return () => {
      cancelled = true;
    };
  }, []);

  return { roles, error };
}
