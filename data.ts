export type EventInfo = {
  title: string;
  sub: string;
  start: string;
  end?: string;
  venue: string;
  address: string;
};
export const events: EventInfo[] = [
  {
    title: "Haldi",
    sub: "Coloured in sunshine",
    start: "2027-01-23T06:30:00Z",
    end: "2027-01-23T09:30:00Z",
    venue: "Lower Lawn, Hotel Samrat",
    address: "Kautilya Marg, Chanakyapuri, New Delhi",
  },
  {
    title: "Sangeet",
    sub: "A night of rhythm and revelry",
    start: "2027-01-23T13:00:00Z",
    venue: "The Kautilya, Hotel Samrat",
    address: "New Delhi",
  },
  {
    title: "Shaadi",
    sub: "The beginning of forever",
    start: "2027-01-24T04:30:00Z",
    end: "2027-01-24T10:00:00Z",
    venue: "Lilly Pool Lawn, The Ashok",
    address: "50-B Chanakyapuri, New Delhi",
  },
];
export const config = {
  labels: ["Two Skies", "Delhi", ...events.map((e) => e.title), "Blessings"],
  seconds: [12, 13, 14, 15, 16, 10],
  speeds: [0.5, 1, 2],
  music: "./melody.mp3",
  rsvp: false,
  target: Date.parse("2027-01-22T18:30:00Z"),
  names: "Jatin & Arushi",
  intro: [
    "She flew in from Canada.",
    "He flew in from Singapore.",
    "Two doves set out for the same city.",
  ],
  invite: "Together with our families, we invite you to celebrate our wedding.",
  blessing: "We look forward to your presence and blessings",
  parents: [
    "Rajesh Kumar and Sangeeta Gupta;",
    "Shashi Bhushan and Bharti Goswami.",
  ],
};
export function timing(e: EventInfo, timeZone?: string) {
  const date = (s: string) =>
    new Date(s).toLocaleDateString("en-GB", {
      timeZone,
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  const hour = (s: string) =>
    new Date(s)
      .toLocaleTimeString("en-US", {
        timeZone,
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
      .toLowerCase();
  return [
    date(e.start),
    hour(e.start) +
      (e.end
        ? " – " +
          (date(e.start) === date(e.end) ? "" : date(e.end) + " ") +
          hour(e.end)
        : " onwards"),
  ];
}
export function calendar(e: EventInfo) {
  const utc = (s: string) =>
    new Date(s).toISOString().replace(/[-:]/g, "").replace(".000", "");
  const escape = (s: string) =>
    s.replace(/[\\,;]/g, "\\$&").replace(/\n/g, "\\n");
  const data = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Jatin Arushi//Wedding//EN",
    "BEGIN:VEVENT",
    "UID:" + e.title + "-202701@jatin-arushi.local",
    "DTSTAMP:" + utc(new Date().toISOString()),
    "DTSTART:" + utc(e.start),
    ...(e.end ? ["DTEND:" + utc(e.end)] : []),
    "SUMMARY:" + escape(config.names + " | " + e.title),
    "LOCATION:" + escape(e.venue + ", " + e.address),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map((l) => l.replace(/(.{73})(?=.)/g, "$1\r\n "))
    .join("\r\n");
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(data);
}
