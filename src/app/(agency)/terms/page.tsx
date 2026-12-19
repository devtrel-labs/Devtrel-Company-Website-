import { meta } from "@/components/agency/Book";
import Policy from "@/components/agency/Policy";
export const metadata = meta(
  "Website terms",
  "How to use Devtrel’s website, technical articles and inquiry form.",
);
export default function Terms() {
  return <Policy kind="terms" />;
}
