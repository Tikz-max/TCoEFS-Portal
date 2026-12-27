import { pill } from "./ui";

/** Plain GET form: works without JavaScript and gives a link that can be shared. */
export function VerifyForm({ value = "" }: { value?: string }) {
  return (
    <form action="/verify" method="get" className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <label className="field-label flex-1">
        Certificate number
        <input name="number" defaultValue={value} required maxLength={80} autoComplete="off" autoCapitalize="characters" spellCheck={false} className="field min-h-12 font-normal" />
      </label>
      <button type="submit" className={`${pill.solid} cursor-pointer`}>
        Verify
      </button>
    </form>
  );
}
