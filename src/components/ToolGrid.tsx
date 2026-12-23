import type { LangKey } from "@/lib/language";
import ToolCard, { type PublicTool } from "@/components/ToolCard";

type Props = {
    tools: PublicTool[];
    lang: LangKey;
};

export default function ToolGrid({ tools, lang }: Props) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {tools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} lang={lang} />
            ))}
        </div>
    );
}
