import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useToast } from "@/shared/ui/ToastProvider";
import { useAuth } from "./AuthProvider";

// Signing out is a page, so the editor can first ask about unsaved changes
export function SignOutPage() {
  const { signOut } = useAuth(), { attempt } = useToast(), navigate = useNavigate();
  useEffect(() => { navigate("/admin", { replace: true }); attempt(signOut); }, []);
  return null;
}
