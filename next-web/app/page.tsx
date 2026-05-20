import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";

export default async function Page() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: todos, error } = await supabase.from("todos").select();

  if (error) {
    return (
      <main className="p-8">
        <p className="text-red-600">Supabase: {error.message}</p>
        <p className="text-sm text-gray-600 mt-2">
          Create a <code>todos</code> table in Supabase or adjust this query.
        </p>
      </main>
    );
  }

  return (
    <main className="p-8">
      <ul>
        {todos?.map((todo: { id: string | number; name?: string }) => (
          <li key={todo.id}>{todo.name ?? String(todo.id)}</li>
        ))}
      </ul>
    </main>
  );
}
