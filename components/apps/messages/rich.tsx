import { pieces } from "@/lib/assistant/bubbles";
import { CopyIcon } from "../../ui/bits";

/** The words of one bubble: text, lists, numbered steps, code and bold. Anything else stays plain text. */
export function Rich({ text }: { text: string }) {
  return pieces(text).map((piece, i) => {
    if (piece.kind === "text")
      return (
        <p key={i} className="mt-1.5 whitespace-pre-wrap first:mt-0">
          <Inline text={piece.text} />
        </p>
      );
    if (piece.kind === "code")
      return (
        <div key={i} className="group/code relative -mx-[6px] -my-px">
          <pre className="no-bar overflow-x-auto rounded-[12px] bg-[#16191c] px-3 py-2.5 pr-10 font-mono text-[12px] leading-[1.6] text-[#e8ebee]" tabIndex={0}>{piece.text}</pre>
          <span data-theme="dark" className="absolute right-1 top-1"><CopyIcon text={piece.text} label="Copy the code" /></span>
        </div>
      );
    const List = piece.kind === "list" ? "ul" : "ol";
    return (
      <List key={i} className={`mt-1.5 space-y-1 first:mt-0 ${piece.kind === "list" ? "list-disc pl-[1.15em] marker:text-current/45" : "list-decimal pl-[1.45em] marker:font-medium marker:text-current/60"}`}>
        {piece.items.map((item, n) => (
          <li key={n}><Inline text={item} /></li>
        ))}
      </List>
    );
  });
}

const Inline = ({ text }: { text: string }) =>
  text.split(/(\*\*.+?\*\*|`[^`\n]+`)/).map((part, i) => {
    if (part.startsWith("**") && part.length > 4) return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.length > 2) return <code key={i} className="rounded-[5px] bg-current/10 px-1 py-px font-mono text-[.88em]">{part.slice(1, -1)}</code>;
    return part;
  });
