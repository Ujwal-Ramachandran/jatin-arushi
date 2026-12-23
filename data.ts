export const config = {
  names: "Jatin & Arushi",
  target: Date.parse("2027-01-23T00:00:00+05:30"),
};
function event(
  title: string,
  day: number,
  time: string,
  venue: string,
  address: string,
  sub: string,
) {
  return {
    title,
    day,
    start: "2027-01-" + day + "T" + time + ":00+05:30",
    venue,
    address,
    sub,
    end: undefined as string | undefined,
  };
}
const area = "Chanakyapuri, New Delhi";
export const events = [
  event(
    "Pre-wedding celebrations",
    21,
    "19:00",
    "Le Diamond, MTNL Ground",
    "Yamuna Vihar, Delhi 110053",
    "7 pm · Bhaat Ceremony|8 pm · Mehendi & Sangeet|8 pm onwards · Dinner",
  ),
  event(
    "Haldi",
    23,
    "12:00",
    "Poolside Lawn, Hotel Samrat",
    area,
    "12 noon · Haldi Ceremony|1:30 pm onwards · Lunch",
  ),
  event(
    "Engagement & Sangeet",
    23,
    "18:00",
    "Kautilya Hall, Hotel Samrat",
    area,
    "6 pm · Sagai (Engagement)|7:30 pm onwards · Dinner|Sangeet celebrations to follow",
  ),
  event(
    "Wedding",
    24,
    "10:00",
    "Lily Pool Lawn, The Ashok Hotel",
    area,
    "10 am · Reception of the Baraat|11 am · Saptapadi (Wedding Rituals)|1 pm onwards · Wedding Lunch",
  ),
  event(
    "Wedding Reception",
    26,
    "20:00",
    "Railway Officers’ Club",
    "Sarojini Nagar, New Delhi",
    "8 pm onwards · Dinner",
  ),
];
type EventInfo = (typeof events)[number];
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
    "UID:" + e.title.replace(/[^a-z]/gi, "") + "-202701@jatin-arushi.local",
    "DTSTAMP:" + utc(new Date().toISOString()),
    "DTSTART:" + utc(e.start),
    ...(e.end ? ["DTEND:" + utc(e.end)] : []),
    "SUMMARY:" + escape(config.names + " | " + e.title),
    "DESCRIPTION:" + escape(e.sub.split("|").join("\n")),
    "LOCATION:" + escape(e.venue + ", " + e.address),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map((l) => l.replace(/(.{73})(?=.)/g, "$1\r\n "))
    .join("\r\n");
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(data);
}
