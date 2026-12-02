import { censorLine, censorName } from '~/lib/utils/censorName';

import type { OrgPeriodData } from './OrgChart';

export type PengurusPeriodKey = '2026-2027' | '2025-2026';
export type OldPeriodKey = '2024-2025' | '2023-2024' | '2022-2023';

export type OldPeriodGroup = {
  heading?: string;
  lines: string[];
};

export type PengurusData = Record<PengurusPeriodKey, OrgPeriodData>;
export type OldPeriodsData = Record<OldPeriodKey, OldPeriodGroup[]>;

const CENTER_SUBTITLE = '6 bidang & sentra';
const SENTRA_LITERASI = 'Sentra Literasi';

export const PERIOD_DATA: PengurusData = {
  '2026-2027': {
    period: '2026-2027',
    ketua: 'Bimo R. Samudro · Tia Restyani',
    divisions: [
      {
        cy: 92,
        name: 'Sekretariat',
        lines: [
          'Rindio Santoso / Imas Widya',
          'Agus Firmansyah / Fauziah F',
          'Rifki Apandi',
        ],
      },
      {
        cy: 220,
        name: 'Media',
        lines: ['Muhlis P / Rifki Fauzi', 'Mas Ecky / Nurlika C / Intan D'],
      },
      {
        cy: 348,
        name: 'Bendahara',
        lines: ['Girinda Wardhana / Widya F', 'Ronny Yerrie / Sasti A. N.'],
      },
    ],
    centers: [
      {
        cy: 486,
        name: 'Qowamah Center',
        subtitle: CENTER_SUBTITLE,
        children: [
          { name: 'Tarbiyah', people: ['Dede A M, M. Yanis'] },
          { name: 'Tahsin', people: ['Achmad S, Adam'] },
          { name: 'KBO', people: ['Febriandy, Sholeh,', 'Ashgaf, Prasetya'] },
          { name: SENTRA_LITERASI, people: ['Helman W, Bayu, Septian'] },
          { name: 'Sentra Sosial & Kreatif', people: ['Suhardiman, Sopian'] },
          { name: 'Sentra Sehat & Bugar', people: ['Ridwan, Karjito'] },
        ],
      },
      {
        cy: 736,
        name: 'Koordinator Kelas',
        subtitle: '7 kelas',
        children: [
          { name: 'Kelas KA1-AB', people: [] },
          { name: 'Kelas KA2-ABC', people: [] },
          { name: 'Kelas KA3-ABCD', people: [] },
          { name: 'Kelas Q1-AB', people: [] },
          { name: 'Kelas Q2-ABC', people: [] },
          { name: 'Kelas Q3-AB', people: [] },
          { name: 'Kelas Q4-AB', people: [] },
        ],
      },
      {
        cy: 1080,
        name: 'Muslimah Center',
        subtitle: CENTER_SUBTITLE,
        children: [
          { name: 'Kajian Ummahat', people: ['Asti S, Jati, Irma, dll'] },
          { name: 'Tarbiyah Tahsin', people: ['Ghia Astri, Linda K, dll'] },
          { name: SENTRA_LITERASI, people: ['Leni M, Linda S'] },
          { name: 'Sentra Sehat', people: ['Tiani, Noor Baiti, Kinta'] },
          { name: 'Sentra Bugar', people: ['Reti, Yuyun, Lela'] },
          { name: 'Sentra Kreatif', people: ['Puji, Ratna, dll'] },
        ],
      },
    ],
    height: 1280,
  },
  '2025-2026': {
    period: '2025-2026',
    ketua: 'Bimo R. Samudro · Tia Restyani',
    divisions: [
      {
        cy: 92,
        name: 'Sekretariat',
        lines: [
          'Rindio Santoso / Imas Widya',
          'Agus Firmansyah / Fauziah F',
          'Rifki Apandi',
        ],
      },
      {
        cy: 220,
        name: 'Bendahara',
        lines: ['Girinda Wardhana / Widya F', 'Ronny Yerrie / Sasti A. N.'],
      },
      {
        cy: 348,
        name: 'Media',
        lines: ['Mukhlis P / Rifki Fauzi', 'Mas Ecky / Nurlika C / Intan D'],
      },
    ],
    centers: [
      {
        cy: 486,
        name: 'Qowamah Center',
        subtitle: CENTER_SUBTITLE,
        children: [
          { name: 'Tarbiyah', people: ['Dede A M, M. Yanis'] },
          { name: 'Tahsin', people: ['Achmad S, Adam'] },
          { name: 'KBO', people: ['Febriandy, Sholeh,', 'Ashgaf, Prasetya'] },
          { name: SENTRA_LITERASI, people: ['Helman W, Bayu, Septian'] },
          { name: 'Sentra Sosial Kreatif', people: ['Suhardiman, Sopian'] },
          { name: 'Sentra Sehat Bugar', people: ['Ridwan, Karjito'] },
        ],
      },
      {
        cy: 736,
        name: 'Muslimah Center',
        subtitle: CENTER_SUBTITLE,
        children: [
          { name: 'Kajian Ummahat', people: ['Asti S, Jati, Irma, dll'] },
          { name: 'Tarbiyah Tahsin', people: ['Ghia Astri, Linda K, dll'] },
          { name: SENTRA_LITERASI, people: ['Leni M, Linda S'] },
          { name: 'Sentra Sehat', people: ['Tiani, Noor Baiti, Kinta'] },
          {
            name: 'Sentra Bugar',
            people: ['Reti, Yuyun, Lela,', 'Syukria Dewi'],
          },
          { name: 'Sentra Kreatif', people: ['Puji, Ratna, dll'] },
        ],
      },
    ],
    height: 940,
  },
};

export const OLD_PERIODS: OldPeriodsData = {
  '2024-2025': [
    { lines: ['Ketua : Bimo R. Samudro / Tia Restyani'] },
    {
      lines: [
        'Sekretaris 1 : Heru Martin / Annisa',
        'Sekretaris 2 : Rindio Santoso / Imas Widya',
      ],
    },
    {
      lines: [
        'Bendahara 1 : Girinda Wardhana / Widya',
        'Bendahara 2 : Ronny Yerrie / Sasti Ambarawati N.',
      ],
    },
    { lines: ['Media : Rifki Fauzi / Muhlis Prasetyo / Nurlika Cahyani'] },
    {
      heading: 'Divisi Tarbiyah',
      lines: [
        'Ketua : Samsam Nurhidayat',
        'KBO : Febriandy P. H., Adam Lubis',
        'Umum : Dede Mukhtar, Rajab',
        'Kajian Qowamah : Septian A. W.',
        'Tahsin Qowamah : Achmad Syaefillah',
        'Kajian Ummahat : Asti, Nunik, Lintang, Finny, Jati, Erna , Septiana Destri, Mardiyyah',
        'Kajian Ummahat : Asti, Nunik, Lintang, Finny, Jati, Erna, Yuyun',
        'Tahsin Ummahat : Ghia, Noor Baity, Yayah, Destri, Evi Y',
      ],
    },
    {
      heading: 'Divisi Ukhuwah',
      lines: [
        'Ketua : Wan Yoga, Pinto Jaya',
        'Qowamah Center : Helman Wijaya, Ridwan, Suhardiman',
        'Muslimah Center : Miska, Ratna',
        'Sentra Literasi Ilmu : Leni Melvita, Yuliana',
        'Sentra Sehat : Noor Baity, Tiani, Kinta',
        'Sentra Bugar : Rety, Yuyun, Dewi',
        'Sentra Kreatif : Puji',
      ],
    },
  ],
  '2023-2024': [
    {
      lines: [
        'Ketua : Herry Nugraha, Bairanti',
        'Wk. Ketua : Adi Nurdiansyah, Baidhuri',
      ],
    },
    {
      lines: [
        'Sekretaris 1 : Dinar, Rangga',
        'Sekretaris 2 : Annisa, Heru Martin',
      ],
    },
    { lines: ['Bendahara 1 : Tia, Bimo ', 'Bendahara 2 : Elisa, Muslich'] },
    {
      heading: 'Bidang Tarbiyah',
      lines: ['Ketua : Samsam Nurhidayat', 'Wakil : Achmad Syaefillah'],
    },
    {
      heading: 'Bidang Ukhuwah',
      lines: ['Ketua: Pinto Jaya', 'Wakil: Wan Yoga'],
    },
  ],
  '2022-2023': [{ lines: ['Ketua: Haris Dini, Bude'] }],
};

export const maskPeriod = (period: OrgPeriodData): OrgPeriodData => ({
  ...period,
  ketua: censorName(period.ketua),
  divisions: period.divisions.map((division) => ({
    ...division,
    lines: division.lines.map(censorName),
  })),
  centers: period.centers.map((center) => ({
    ...center,
    children: center.children.map((child) => ({
      ...child,
      people: child.people.map(censorName),
    })),
  })),
});

export const maskPengurusData = (data: PengurusData): PengurusData => ({
  '2026-2027': maskPeriod(data['2026-2027']),
  '2025-2026': maskPeriod(data['2025-2026']),
});

export const maskOldPeriods = (periods: OldPeriodsData): OldPeriodsData => ({
  '2024-2025': periods['2024-2025'].map((group) => ({
    ...group,
    lines: group.lines.map(censorLine),
  })),
  '2023-2024': periods['2023-2024'].map((group) => ({
    ...group,
    lines: group.lines.map(censorLine),
  })),
  '2022-2023': periods['2022-2023'].map((group) => ({
    ...group,
    lines: group.lines.map(censorLine),
  })),
});
