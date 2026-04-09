"use client";

import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "next/navigation";
import { AlertMessage } from "@/components/ui/alert-message";
import styles from "./query-toast.module.css";

type ToastNotice = {
  id: string;
  tone: "success" | "error";
  message: string;
};

export function QueryToast() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const success = searchParams.get("success");
  const error = searchParams.get("error");
  const notices: ToastNotice[] = [];

  if (success) {
    notices.push({ id: `success:${success}`, tone: "success", message: success });
  }
  if (error) {
    notices.push({ id: `error:${error}`, tone: "error", message: error });
  }

  if (notices.length === 0) return null;

  function clearParam(param: "success" | "error") {
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.delete(param);
    const nextQuery = nextParams.toString();
    const nextUrl = nextQuery ? `${pathname}?${nextQuery}` : pathname;
    router.replace(nextUrl, { scroll: false });
  }

  return (
    <div className={styles.stack}>
      {notices.map((item) => (
        <AlertMessage
          key={item.id}
          tone={item.tone}
          message={item.message}
          onClose={() => clearParam(item.tone)}
        />
      ))}
    </div>
  );
}
