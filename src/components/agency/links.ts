import { services } from "@/content/services";
import { solutions } from "@/content/solutions";

export const mainNav = ["Services", "Solutions", "About", "Contact"] as const;

export const directory: [string, [string, string][]][] = [
  [
    "Devtrel",
    [
      ["Home", "/"],
      ["Services", "/services"],
      ["Solutions", "/solutions"],
      ["About", "/about"],
      ["Contact", "/contact"],
    ],
  ],
  ["Services", services.map((s) => [s.name, "/services#service-" + s.id])],
  ["Solutions", solutions.slice(0, 4).map((s) => [s.sector, "/solutions#" + s.id])],
  [
    "Connect",
    [
      ["Book a meeting", "/book-a-meeting"],
      ["Book a consultation", "/contact#book"],
      ["Send a brief", "/contact#brief"],
      ["Privacy", "/privacy"],
      ["Site terms", "/terms"],
    ],
  ],
];
