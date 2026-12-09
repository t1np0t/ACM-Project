const sources = [
    { value: "google", name: "Google Books"},
    { value: "openlibrary", name: "Open Library"},
    { value: "anilist", name: "AniList"}
] as const;

export type BookSource = typeof sources[number]["value"];

export default function ApiOptions({ value, onChange }: { value: BookSource; onChange: (source: BookSource) => void }) {
    return (
        <fieldset aria-describedby="api-options-help" className="mt-5 min-w-0">
            <legend className="text-sm font-semibold text-[#162f53]">Search source</legend>
            <p id="api-options-help" className="mt-1 text-xs leading-5 text-[#6f819f]">
                Switch between results without searching again.
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {sources.map((source) => (
                    <label key={source.value} className="relative cursor-pointer">
                        <input
                            type="radio"
                            name="api_options"
                            value={source.value}
                            checked={value === source.value}
                            onChange={() => onChange(source.value)}
                            className="peer sr-only"
                        />
                        <span className="flex min-h-16 items-center gap-3 rounded-xl border border-[#dce5f1] bg-white px-4 py-3 transition-colors hover:border-[#9fb3eb] peer-checked:border-[#284dce] peer-checked:bg-[#f7f9ff] peer-checked:[&_.selection-dot]:opacity-100 peer-checked:[&_.selection-ring]:border-[#284dce] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#284dce]">
                            <span aria-hidden="true" className="selection-ring flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#9badc7] bg-white">
                                <span className="selection-dot h-1.5 w-1.5 rounded-full bg-[#284dce] opacity-0" />
                            </span>
                            <span className="min-w-0">
                                <span className="block text-sm font-medium text-[#162f53]">{source.name}</span>
                            </span>
                        </span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
}
