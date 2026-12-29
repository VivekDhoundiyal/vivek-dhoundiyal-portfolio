export interface TzConversionPage {
  slug: string;
  targetCode: string;
  targetName: string;
  targetTimeZone: string;
  cityLabel: string;
  dstNote: string;
  bestSlotsSummary: string;
  indiaTeammateNotes: string[];
}

export const TZ_CONVERSION_PAGES: TzConversionPage[] = [
  {
    slug: 'ist-to-est',
    targetCode: 'EST / EDT',
    targetName: 'US Eastern Time',
    targetTimeZone: 'America/New_York',
    cityLabel: 'New York',
    dstNote:
      'India (IST, UTC+5:30) does not observe Daylight Saving Time. During EST (Nov–Mar), Delhi is 10 hours 30 minutes ahead of New York. During EDT (Mar–Nov), the gap shrinks to 9 hours 30 minutes—gaining an extra morning overlap hour.',
    bestSlotsSummary: '6:30 PM – 10:00 PM IST aligns directly with 8:00 AM – 12:30 PM New York time.',
    indiaTeammateNotes: [
      'US East Coast founders get a full workday of async progress waiting in Slack and CRM before their 8:30 AM coffee, followed by live sync and prospect-call overlap through US lunch.',
      'Scheduling discovery calls with US East Coast prospects between 7:00 PM and 10:00 PM IST feels completely natural for a remote India-based Account Executive.',
      'Send crisp Loom walkthroughs and written deal updates at the end of the US morning so handoffs stay smooth without late-night fatigue.',
    ],
  },
  {
    slug: 'ist-to-cst',
    targetCode: 'CST / CDT',
    targetName: 'US Central Time',
    targetTimeZone: 'America/Chicago',
    cityLabel: 'Chicago',
    dstNote:
      'India never shifts clocks. Delhi is 11 hours 30 minutes ahead of Chicago during standard time (CST) and 10 hours 30 minutes ahead during daylight saving time (CDT).',
    bestSlotsSummary: '7:30 PM – 10:30 PM IST overlaps cleanly with 8:00 AM – 12:00 PM Chicago time.',
    indiaTeammateNotes: [
      'Central Time teams (Chicago, Austin, Dallas) pair cleanly with an afternoon-evening Delhi window for daily standups and morning pipeline reviews.',
      'An India-based seller can complete account enrichment, outbound sequencing, and follow-up drafts during Indian daytime hours so every touch lands at the top of a Central Time prospect inbox.',
      'Reserve 8:00 PM – 10:30 PM IST for live prospect discovery calls across Texas and the Midwest.',
    ],
  },
  {
    slug: 'ist-to-pst',
    targetCode: 'PST / PDT',
    targetName: 'US Pacific Time',
    targetTimeZone: 'America/Los_Angeles',
    cityLabel: 'San Francisco',
    dstNote:
      'Delhi is 13 hours 30 minutes ahead of San Francisco in winter (PST) and 12 hours 30 minutes ahead in summer (PDT). Because both regions are nearly opposite, clear async habits matter most.',
    bestSlotsSummary: '8:30 PM – 10:30 PM IST (8:00 AM – 10:00 AM PT) or 8:30 AM – 10:30 AM IST (previous evening PT) works cleanly for standing team syncs.',
    indiaTeammateNotes: [
      'West Coast startups benefit from a natural follow-the-sun cadence: your India teammate researches leads, cleans CRM stages, and writes proposals while San Francisco sleeps.',
      'Keep shared standups brief (20 minutes at 8:30 AM PT / evening IST) and push status checks into structured Slack threads and CRM notes.',
      'When selling globally into EMEA or APAC from a SF-headquartered company, a Delhi AE covers those full business days seamlessly without night shifts.',
    ],
  },
  {
    slug: 'ist-to-gmt',
    targetCode: 'GMT / BST',
    targetName: 'UK Time (London)',
    targetTimeZone: 'Europe/London',
    cityLabel: 'London',
    dstNote:
      'Delhi is 5 hours 30 minutes ahead of London during GMT (winter) and 4 hours 30 minutes ahead during British Summer Time (BST). Both time zones share huge overlap.',
    bestSlotsSummary: '1:30 PM – 10:00 PM IST gives 7.5 to 8.5 continuous hours of overlapping business hours with 9:00 AM – 6:00 PM London.',
    indiaTeammateNotes: [
      'London and Delhi share almost an entire workday. A B2B seller starting at 1:00 PM IST joins UK morning standups and stays live with UK prospects until London closes.',
      'SaaS and EOR teams in the UK often pair Delhi commercial reps with European territories because live demo scheduling requires zero timezone friction.',
      'Morning IST hours (9:30 AM – 1:00 PM) give quiet focus time for target-account research before UK phones open.',
    ],
  },
  {
    slug: 'ist-to-cet',
    targetCode: 'CET / CEST',
    targetName: 'Central European Time',
    targetTimeZone: 'Europe/Berlin',
    cityLabel: 'Berlin',
    dstNote:
      'India is 4 hours 30 minutes ahead of Berlin, Paris, and Amsterdam during CET (winter), and 3 hours 30 minutes ahead during CEST (summer).',
    bestSlotsSummary: '1:00 PM – 9:30 PM IST overlaps across 5 to 6 core European working hours (9:00 AM – 5:00 PM CET/CEST).',
    indiaTeammateNotes: [
      'Berlin, Amsterdam, and Paris teams enjoy nearly effortless live collaboration with Delhi—most working days overlap from European morning until European late afternoon.',
      'Prospects across DACH and Nordics can book demos across 6+ open calendar hours every single weekday.',
      'Keep Friday afternoon handoffs documented before CET weekend wrap-up so Monday mornings start with zero backlog.',
    ],
  },
  {
    slug: 'ist-to-gst',
    targetCode: 'GST',
    targetName: 'Gulf Standard Time (Dubai)',
    targetTimeZone: 'Asia/Dubai',
    cityLabel: 'Dubai',
    dstNote:
      'Neither India (UTC+5:30) nor the UAE (UTC+4:00) observes Daylight Saving Time. Delhi is permanently 1 hour 30 minutes ahead of Dubai year-round.',
    bestSlotsSummary: 'Full 8+ hour workday overlap from 10:30 AM IST (9:00 AM GST) through 7:30 PM IST (6:00 PM GST).',
    indiaTeammateNotes: [
      'A 90-minute time gap feels identical to working in the same city. UAE startups regularly hire Delhi B2B sellers for MENA and India expansion.',
      'Live team huddles, instant deal desk approvals, and joint prospect calls happen freely throughout the entire workday.',
      'Keep an eye on Gulf regional workweeks (Monday–Friday in UAE, Sunday–Thursday in some Gulf markets) when booking outbound cadences.',
    ],
  },
  {
    slug: 'ist-to-sgt',
    targetCode: 'SGT',
    targetName: 'Singapore Time',
    targetTimeZone: 'Asia/Singapore',
    cityLabel: 'Singapore',
    dstNote:
      'Neither Singapore (UTC+8:00) nor India (UTC+5:30) observes Daylight Saving Time. Singapore is consistently 2 hours 30 minutes ahead of Delhi year-round.',
    bestSlotsSummary: '11:30 AM – 4:30 PM IST matches afternoon Singapore hours (2:00 PM – 7:00 PM SGT), plus early IST mornings cover SGT mornings.',
    indiaTeammateNotes: [
      'APAC headquarters in Singapore overlap effortlessly with Delhi across virtually the full working day.',
      'India-based B2B sales managers routinely cover both Singapore/SEA enterprise accounts in the morning and Indian or European accounts later in the day.',
      'Zero seasonal clock changes mean recurring weekly pipeline reviews never shift.',
    ],
  },
  {
    slug: 'ist-to-aest',
    targetCode: 'AEST / AEDT',
    targetName: 'Australian Eastern Time',
    targetTimeZone: 'Australia/Sydney',
    cityLabel: 'Sydney',
    dstNote:
      'Sydney moves between AEST (UTC+10:00, 4h30m ahead of Delhi) and AEDT (UTC+11:00, 5h30m ahead during Oct–Apr).',
    bestSlotsSummary: '9:30 AM – 1:30 PM IST lines up with 2:00 PM – 7:00 PM Sydney time.',
    indiaTeammateNotes: [
      'Australian teams get live midday/afternoon collaboration with India-based teammates starting at 9:30 AM IST.',
      'Pairing an early-day India schedule covers ANZ accounts cleanly while still overlapping with Singapore and early Europe.',
      'Document call recaps and next steps right after Sydney closes so async handoffs stay crisp.',
    ],
  },
];
