import { auth, signOut } from "../../auth";

export default async function Home() {
  const session = await auth();
  return (
    <main>
      <h1>FundForward</h1>
      {session?.user ? (
        <>
          <p>Signed in as {session.user.email}</p>
          <form action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}>
            <button type="submit">Sign out</button>
          </form>
        </>
      ) : (
        <a href="/api/auth/signin?callbackUrl=%2F">Sign in with Google</a>
      )}
    </main>
  );
}
