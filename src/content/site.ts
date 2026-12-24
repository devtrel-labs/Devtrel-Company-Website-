// Business details shown on the Contact page and in the consultation booking picker.
// Fill in the TODO values before launch. Empty strings hide that channel.

export type Region = {
  name: string;
  city: string;
  timeZone: string;
  group: "us" | "world";
  home?: boolean;
};

export const site = {
  consultation: {
    // TODO: confirm the call length and whether the first call is free.
    minutes: 30,
    free: true as boolean,
    // Optional live scheduling link (Cal.com, Calendly, Google Calendar booking page…).
    // When set, the Contact page shows an "Open the live calendar" button next to the picker.
    calendarUrl: "" as string,
  },
  // TODO: confirm how quickly you reply to new inquiries.
  replyWithin: "one business day" as string,
  studio: {
    // The team's IANA time zone. Keep it the same as the time zone in Cal.com.
    timeZone: "America/Chicago" as string,
    // Working days, 1 = Monday … 7 = Sunday.
    days: [1, 2, 3, 4, 5],
    // Consultation hours in the studio time zone (24-hour clock, end is exclusive).
    start: 9,
    end: 18,
  },
  // Regions shown in the time zone coverage table, US first. `home` marks the team's own zone.
  regions: [
    { name: "Eastern", city: "New York", timeZone: "America/New_York", group: "us" },
    { name: "Central", city: "Chicago", timeZone: "America/Chicago", group: "us", home: true },
    { name: "Mountain", city: "Denver", timeZone: "America/Denver", group: "us" },
    { name: "Pacific", city: "Los Angeles", timeZone: "America/Los_Angeles", group: "us" },
    { name: "UK", city: "London", timeZone: "Europe/London", group: "world" },
    { name: "Central Europe", city: "Berlin", timeZone: "Europe/Berlin", group: "world" },
    { name: "Gulf", city: "Dubai", timeZone: "Asia/Dubai", group: "world" },
    { name: "Asia Pacific", city: "Singapore", timeZone: "Asia/Singapore", group: "world" },
    { name: "Australia", city: "Sydney", timeZone: "Australia/Sydney", group: "world" },
  ] as readonly Region[],
  // TODO: add the channels you want visitors to use. Empty values are hidden.
  channels: {
    email: "" as string,
    phone: "" as string,
    whatsapp: "" as string, // International number without "+" or spaces, e.g. "447700900123".
    linkedin: "" as string, // Full company page URL.
  },
} as const;
