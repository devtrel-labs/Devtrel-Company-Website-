import { meta } from "@/components/agency/Book";
import Policy from "@/components/agency/Policy";
export const metadata = meta(
  "Privacy",
  "What happens when you send Devtrel a project inquiry, who has access and how to ask about your information.",
);
export default function Privacy() {
  return <Policy kind="privacy" />;
}
