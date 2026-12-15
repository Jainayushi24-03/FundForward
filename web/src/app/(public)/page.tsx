import { Button } from "../../components/ui/button";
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
            <Button type="submit" className="mt-4">Sign out</Button>
          </form>
        </>
      ) : (
        <a href="/api/auth/signin?callbackUrl=%2F">Sign in with Google</a>
      )}
    </main>
  );
}
