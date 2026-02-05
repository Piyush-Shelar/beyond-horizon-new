// Celestial Events Service for Chatbot Integration

export interface CelestialEvent {
  name: string;
  date: string;
  time: string;
  type: 'eclipse' | 'meteor_shower' | 'planet_visibility' | 'comet' | 'full_moon' | 'new_moon';
  visibility: string;
  description: string;
  bestViewingTime?: string;
  peakTime?: string;
}

// Database of upcoming celestial events (you can expand this)
const CELESTIAL_EVENTS: CelestialEvent[] = [
  {
    name: "Full Moon - Snow Moon",
    date: "2026-02-02",
    time: "03:39",
    type: "full_moon",
    visibility: "Worldwide",
    description: "February full moon, traditionally called the Snow Moon. 100% illumination expected."
  },
  {
    name: "Annular Solar Eclipse",
    date: "2026-02-17",
    time: "17:41",
    type: "eclipse",
    visibility: "Global (check map for path)",
    description: "Annular solar eclipse visible across specific regions. Check visibility map for exact path."
  },
  {
    name: "Total Lunar Eclipse",
    date: "2026-03-03",
    time: "17:03",
    type: "eclipse",
    visibility: "Night side of Earth",
    description: "Total lunar eclipse visible from the night side of Earth. Dramatic red moon expected."
  },
  {
    name: "March Equinox",
    date: "2026-03-20",
    time: "20:15",
    type: "planet_visibility",
    visibility: "Worldwide",
    description: "Astronomical change of season. Equal day and night worldwide."
  },
  {
    name: "Lyrids Meteor Shower",
    date: "2026-04-22",
    time: "02:00",
    type: "meteor_shower",
    visibility: "Northern Hemisphere (Best)",
    description: "Annual meteor shower with ZHR ~18. Best viewing after midnight. Peak activity expected.",
    peakTime: "02:00-04:00"
  },
  {
    name: "Eta Aquariids Meteor Shower",
    date: "2026-05-06",
    time: "02:00",
    type: "meteor_shower",
    visibility: "Northern Hemisphere (Best)",
    description: "Annual meteor shower with ZHR ~50. Best viewing after midnight. Strong shower this year.",
    peakTime: "01:00-03:00"
  },
  {
    name: "Perseids Meteor Shower",
    date: "2026-08-12",
    time: "02:00",
    type: "meteor_shower",
    visibility: "Northern Hemisphere (Best)",
    description: "One of the best meteor showers of the year with up to 100 meteors per hour",
    peakTime: "02:00-04:00"
  },
  {
    name: "Draconids Meteor Shower",
    date: "2026-10-08",
    time: "02:00",
    type: "meteor_shower",
    visibility: "Northern Hemisphere (Best)",
    description: "Annual meteor shower with ZHR ~10. Best viewing after midnight. Variable activity.",
    peakTime: "01:00-03:00"
  },
  {
    name: "Orionids Meteor Shower",
    date: "2026-10-21",
    time: "02:00",
    type: "meteor_shower",
    visibility: "Northern Hemisphere (Best)",
    description: "Meteor shower from Halley's Comet debris with 20-30 meteors per hour",
    peakTime: "01:00-03:00"
  },
  {
    name: "Leonids Meteor Shower",
    date: "2026-11-17",
    time: "02:00",
    type: "meteor_shower",
    visibility: "Northern Hemisphere (Best)",
    description: "Annual meteor shower with ZHR ~15. Best viewing after midnight. Sometimes storm activity.",
    peakTime: "01:00-03:00"
  },
  {
    name: "Venus & Jupiter Conjunction",
    date: "2026-01-30",
    time: "19:00",
    type: "planet_visibility",
    visibility: "West Horizon (Post-sunset)",
    description: "Close approach of Venus and Jupiter. Angular separation: 55.6°. Beautiful evening sight.",
    bestViewingTime: "18:30-20:00"
  }
];

export const getCelestialEvents = (): CelestialEvent[] => {
  return CELESTIAL_EVENTS;
};

export const getUpcomingEvents = (days: number = 30): CelestialEvent[] => {
  const today = new Date();
  const futureDate = new Date(today.getTime() + (days * 24 * 60 * 60 * 1000));

  return CELESTIAL_EVENTS.filter(event => {
    const eventDate = new Date(event.date);
    return eventDate >= today && eventDate <= futureDate;
  }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
};

export const searchEvents = (query: string): CelestialEvent[] => {
  const lowerQuery = query.toLowerCase();
  return CELESTIAL_EVENTS.filter(event =>
    event.name.toLowerCase().includes(lowerQuery) ||
    event.type.toLowerCase().includes(lowerQuery) ||
    event.description.toLowerCase().includes(lowerQuery)
  );
};
