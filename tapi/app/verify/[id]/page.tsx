"use client";
import { useEffect, useState } from "react";
import { verifyAccount } from "../../services/auth";
import { useParams, useRouter } from "next/navigation";

export default function VerifyAccountPage() {
  const { id } = useParams();
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const accountId = Array.isArray(id) ? id[0] : id;
    if (!accountId) return;
    verifyAccount(accountId).then((res) => {
      setMessage(res.message || (res.success ? "Account verified!" : "Verification failed."));
      setSuccess(res.success);
      if (res.success) {
        setTimeout(() => router.push("/auth/login"), 2000);
      }
    }).catch(() => setMessage("Something went wrong!"));
  }, [id, router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-white">
      <div className="p-8 w-full max-w-lg text-center bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl p-8 border border-white/20 relative">
         <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-3xl blur-xl -z-10"></div>
        <p className={`${success ? "bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm animate-fadeIn" : "bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm animate-fadeIn"}`}>
          {success ? "You are successfully verified, now you can login to access your account." : "Your account verification failed, try register yourself or contact support, " + message}
        </p>
      </div>
    </div>
  );
}
