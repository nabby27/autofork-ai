import { requireCurrentUser } from "@/core/identity";

export default async function DashboardPage() {
    const user = await requireCurrentUser();

    return (
        <section className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Welcome, {user.displayName()}</h1>
            <p className="text-gray-600">This is your AutoFork space. Your content will show up here.</p>
        </section>
    );
}
