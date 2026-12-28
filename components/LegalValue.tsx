import { missingText } from '../lib/legal';

export default function LegalValue({ value }: { value: string | null }) {
  return value ? <>{value}</> : <mark className="legalMissing">{missingText}</mark>;
}
