export function AuthHeading({ title, description }: { title: string; description: string }) {
    return (
        <div className="mb-6 space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h1>
            <p className="text-sm text-gray-600">{description}</p>
        </div>
    );
}
