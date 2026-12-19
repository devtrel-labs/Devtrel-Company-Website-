// Team portfolios for the About page. The section stays hidden until this list has entries.
//
// Example entry:
// {
//   name: "Full Name",
//   role: "Lead engineer",
//   bio: "One or two sentences about what this person builds and what they handled in earlier roles.",
//   photo: "/team/full-name.webp", // optional, square image in public/team/
//   links: [
//     ["LinkedIn", "https://www.linkedin.com/in/…"],
//     ["GitHub", "https://github.com/…"],
//   ],
// },

export type TeamMember = {
  name: string;
  role: string;
  bio: string;
  photo?: string;
  links: readonly (readonly [label: string, url: string])[];
};

export const team: readonly TeamMember[] = [];
