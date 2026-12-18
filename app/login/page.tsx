import { Suspense } from "react";
import HeavenGate from "./HeavenGate";
import { login, signup } from "./actions";

async function GateWithMessage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const { message } = await searchParams;
  return <HeavenGate key={message ?? ""} login={login} signup={signup} message={message} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#0b1026" }} />}>
      <GateWithMessage searchParams={searchParams} />
    </Suspense>
  );
}
