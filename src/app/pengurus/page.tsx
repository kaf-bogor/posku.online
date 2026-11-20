'use client';

import {
  Box,
  Fade,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Text,
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';
import { useCallback, useEffect, useState } from 'react';

import ContentWrapper from '~/app/components/ContentWrapper';

const divisions = [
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
];

const centers = [
  {
    cy: 486,
    name: 'Qowamah Center',
    children: [
      { name: 'Tarbiyah', people: ['Dede A M, M. Yanis'] },
      { name: 'Tahsin', people: ['Achmad S, Adam'] },
      { name: 'KBO', people: ['Febriandy, Sholeh,', 'Ashgaf, Prasetya'] },
      { name: 'Sentra Literasi', people: ['Helman W, Bayu, Septian'] },
      { name: 'Sentra Sosial Kreatif', people: ['Suhardiman, Sopian'] },
      { name: 'Sentra Sehat Bugar', people: ['Ridwan, Karjito'] },
    ],
  },
  {
    cy: 736,
    name: 'Muslimah Center',
    children: [
      { name: 'Kajian Ummahat', people: ['Asti S, Jati, Irma, dll'] },
      { name: 'Tarbiyah Tahsin', people: ['Ghia Astri, Linda K, dll'] },
      { name: 'Sentra Literasi', people: ['Leni M, Linda S'] },
      { name: 'Sentra Sehat', people: ['Tiani, Noor Baiti, Kinta'] },
      { name: 'Sentra Bugar', people: ['Reti, Yuyun, Lela,', 'Syukria Dewi'] },
      { name: 'Sentra Kreatif', people: ['Puji, Ratna, dll'] },
    ],
  },
];

const CHILD_COLS = [780, 1020, 1260];
const CHILD_ROW_STEP = 116;

const PERIODE_TABS = ['2025-2026', '2024-2025', '2023-2024', '2022-2023'];

const PengurusPage = () => {
  const ink = useColorModeValue('#2d3142', '#f5f5f5');
  const muted = useColorModeValue('#4f5d75', '#bfc0c0');
  const border = useColorModeValue(
    'rgba(45,49,66,0.12)',
    'rgba(245,245,245,0.12)'
  );
  const fill = useColorModeValue('#f5f5f5', '#2d3142');
  const paper = useColorModeValue('#ffffff', '#1a1d29');
  const accent = useColorModeValue('#eb6c36', '#f08a59');
  const accentTint = useColorModeValue(
    'rgba(235,108,54,0.08)',
    'rgba(240,138,89,0.10)'
  );

  const [tabIndex, setTabIndex] = useState(0);

  useEffect(() => {
    const applyFromUrl = () => {
      const ta = new URLSearchParams(window.location.search).get('ta');
      const idx = ta ? PERIODE_TABS.indexOf(ta) : 0;
      setTabIndex(idx >= 0 ? idx : 0);
    };
    applyFromUrl();
    window.addEventListener('popstate', applyFromUrl);
    return () => window.removeEventListener('popstate', applyFromUrl);
  }, []);

  const handleTabChange = useCallback((index: number) => {
    setTabIndex(index);
    const url = `${window.location.pathname}?ta=${PERIODE_TABS[index]}`;
    window.history.pushState(
      { ...(window.history.state || {}), __tab: PERIODE_TABS[index] },
      '',
      url
    );
  }, []);

  return (
    <ContentWrapper withPadding={false}>
      <Fade in>
        <Tabs w="full" index={tabIndex} onChange={handleTabChange}>
          <TabList>
            <Tab>2025-2026</Tab>
            <Tab>2024-2025</Tab>
            <Tab>2023-2024</Tab>
            <Tab>2022-2023</Tab>
          </TabList>

          <TabPanels>
            <TabPanel>
              <Box overflowX="auto" maxW="100%" pb={4}>
                <svg
                  viewBox="0 0 1400 940"
                  role="img"
                  aria-labelledby="pengurus-org-title pengurus-org-desc"
                  style={{ display: 'block', width: '100%', minWidth: 1400 }}
                >
                  <title id="pengurus-org-title">
                    Struktur Pengurus Posku 2025-2026
                  </title>
                  <desc id="pengurus-org-desc">
                    Bagan organisasi pengurus Posku periode 2025-2026 dari kiri
                    ke kanan: Ketua Posku membawahi Sekretariat, Bendahara,
                    Media, serta Qowamah Center dan Muslimah Center, yang
                    masing-masing membawahi enam bidang dan sentra.
                  </desc>

                  {/* Konektor Ketua -> divisi & center */}
                  <g
                    stroke={muted}
                    strokeWidth="1.2"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M 280 404 L 320 404" />
                    <path d="M 360 92 L 328 92 Q 320 92 320 100 L 320 728 Q 320 736 328 736 L 360 736" />
                    {[220, 348, 486].map((tapY) => (
                      <line key={tapY} x1="320" y1={tapY} x2="360" y2={tapY} />
                    ))}
                  </g>

                  {/* Konektor center -> bidang & sentra */}
                  {centers.map((center) => (
                    <g
                      key={`conn-${center.name}`}
                      stroke={muted}
                      strokeWidth="1.2"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line
                        x1="600"
                        y1={center.cy}
                        x2={CHILD_COLS[CHILD_COLS.length - 1]}
                        y2={center.cy}
                      />
                      {CHILD_COLS.map((colCx) => (
                        <line
                          key={colCx}
                          x1={colCx}
                          y1={center.cy - 20}
                          x2={colCx}
                          y2={center.cy + 20}
                        />
                      ))}
                    </g>
                  ))}

                  {/* Ketua Posku (focal) */}
                  <g fontFamily="inherit">
                    <rect
                      x="40"
                      y="372"
                      width="240"
                      height="64"
                      rx="6"
                      fill={paper}
                    />
                    <rect
                      x="40"
                      y="372"
                      width="240"
                      height="64"
                      rx="6"
                      fill={accentTint}
                      stroke={accent}
                      strokeWidth="1.2"
                    />
                    <text
                      x="160"
                      y="402"
                      textAnchor="middle"
                      fill={ink}
                      fontSize="14"
                      fontWeight="600"
                    >
                      Ketua Posku
                    </text>
                    <text
                      x="160"
                      y="420"
                      textAnchor="middle"
                      fill={muted}
                      fontSize="10"
                    >
                      Bimo R. Samudro · Tia Restyani
                    </text>
                  </g>

                  {/* Divisi */}
                  {divisions.map((node) => (
                    <g key={node.name} fontFamily="inherit">
                      <rect
                        x="360"
                        y={node.cy - 52}
                        width="240"
                        height="104"
                        rx="6"
                        fill={paper}
                      />
                      <rect
                        x="360"
                        y={node.cy - 52}
                        width="240"
                        height="104"
                        rx="6"
                        fill={fill}
                        stroke={ink}
                        strokeWidth="1"
                      />
                      <text
                        x="480"
                        y={node.cy - 20}
                        textAnchor="middle"
                        fill={ink}
                        fontSize="14"
                        fontWeight="600"
                      >
                        {node.name}
                      </text>
                      {node.lines.map((line, index) => (
                        <text
                          key={line}
                          x="480"
                          y={node.cy + 8 + index * 18}
                          textAnchor="middle"
                          fill={muted}
                          fontSize="10"
                        >
                          {line}
                        </text>
                      ))}
                    </g>
                  ))}

                  {/* Center (induk bidang & sentra) */}
                  {centers.map((center) => (
                    <g key={center.name} fontFamily="inherit">
                      <rect
                        x="360"
                        y={center.cy - 32}
                        width="240"
                        height="64"
                        rx="6"
                        fill={paper}
                      />
                      <rect
                        x="360"
                        y={center.cy - 32}
                        width="240"
                        height="64"
                        rx="6"
                        fill={fill}
                        stroke={ink}
                        strokeWidth="1"
                      />
                      <text
                        x="480"
                        y={center.cy - 2}
                        textAnchor="middle"
                        fill={ink}
                        fontSize="14"
                        fontWeight="600"
                      >
                        {center.name}
                      </text>
                      <text
                        x="480"
                        y={center.cy + 16}
                        textAnchor="middle"
                        fill={muted}
                        fontSize="10"
                      >
                        6 bidang &amp; sentra
                      </text>
                    </g>
                  ))}

                  {/* Bidang & sentra */}
                  {centers.map((center) =>
                    center.children.map((child, index) => {
                      const col = index % 3;
                      const row = Math.floor(index / 3);
                      const colCx = CHILD_COLS[col];
                      const y = center.cy - 96 + row * CHILD_ROW_STEP;
                      return (
                        <g key={child.name} fontFamily="inherit">
                          <rect
                            x={colCx - 100}
                            y={y}
                            width="200"
                            height="76"
                            rx="6"
                            fill={paper}
                          />
                          <rect
                            x={colCx - 100}
                            y={y}
                            width="200"
                            height="76"
                            rx="6"
                            fill={fill}
                            stroke={ink}
                            strokeWidth="1"
                          />
                          <text
                            x={colCx}
                            y={y + 28}
                            textAnchor="middle"
                            fill={ink}
                            fontSize="13"
                            fontWeight="600"
                          >
                            {child.name}
                          </text>
                          {child.people.map((line, lineIndex) => (
                            <text
                              key={line}
                              x={colCx}
                              y={y + 50 + lineIndex * 16}
                              textAnchor="middle"
                              fill={muted}
                              fontSize="10"
                            >
                              {line}
                            </text>
                          ))}
                        </g>
                      );
                    })
                  )}

                  {/* Legend */}
                  <g fontFamily="inherit">
                    <line
                      x1="40"
                      y1="880"
                      x2="1360"
                      y2="880"
                      stroke={border}
                      strokeWidth="1"
                    />
                    <text
                      x="40"
                      y="908"
                      fill={muted}
                      fontSize="10"
                      letterSpacing="0.08em"
                    >
                      KETERANGAN
                    </text>
                    <rect
                      x="140"
                      y="898"
                      width="16"
                      height="12"
                      rx="2"
                      fill={accentTint}
                      stroke={accent}
                    />
                    <text x="164" y="908" fill={muted} fontSize="10">
                      Pimpinan
                    </text>
                    <rect
                      x="248"
                      y="898"
                      width="16"
                      height="12"
                      rx="2"
                      fill={fill}
                      stroke={ink}
                    />
                    <text x="272" y="908" fill={muted} fontSize="10">
                      Divisi, bidang &amp; sentra
                    </text>
                  </g>
                </svg>
              </Box>
            </TabPanel>
            <TabPanel>
              <VStack align="start" gap={6}>
                <VStack align="start" spacing={0}>
                  <Text>Ketua : Bimo R. Samudro / Tia Restyani</Text>
                </VStack>
                <VStack align="start">
                  <Text>Sekretaris 1 : Heru Martin / Annisa</Text>
                  <Text>Sekretaris 2 : Rindio Santoso / Imas Widya</Text>
                </VStack>
                <VStack align="start">
                  <Text>Bendahara 1 : Girinda Wardhana / Widya</Text>
                  <Text>Bendahara 2 : Ronny Yerrie / Sasti Ambarawati N.</Text>
                </VStack>
                <VStack align="start">
                  <Text>
                    Media : Rifki Fauzi / Muhlis Prasetyo / Nurlika Cahyani
                  </Text>
                </VStack>
                <VStack align="start">
                  <Text fontWeight="bold">Divisi Tarbiyah</Text>
                  <Text>Ketua : Samsam Nurhidayat</Text>
                  <Text>KBO : Febriandy P. H., Adam Lubis</Text>
                  <Text>Umum : Dede Mukhtar, Rajab</Text>
                  <Text>Kajian Qowamah : Septian A. W.</Text>
                  <Text>Tahsin Qowamah : Achmad Syaefillah</Text>
                  <Text>
                    Kajian Ummahat : Asti, Nunik, Lintang, Finny, Jati, Erna ,
                    Septiana Destri, Mardiyyah
                  </Text>
                  <Text>
                    Kajian Ummahat : Asti, Nunik, Lintang, Finny, Jati, Erna,
                    Yuyun
                  </Text>
                  <Text>
                    Tahsin Ummahat : Ghia, Noor Baity, Yayah, Destri, Evi Y
                  </Text>
                </VStack>
                <VStack align="start">
                  <Text fontWeight="bold">Divisi Ukhuwah</Text>
                  <Text>Ketua : Wan Yoga, Pinto Jaya</Text>
                  <Text>
                    Qowamah Center : Helman Wijaya, Ridwan, Suhardiman
                  </Text>
                  <Text>Muslimah Center : Miska, Ratna</Text>
                  <Text>Sentra Literasi Ilmu : Leni Melvita, Yuliana</Text>
                  <Text>Sentra Sehat : Noor Baity, Tiani, Kinta</Text>
                  <Text>Sentra Bugar : Rety, Yuyun, Dewi </Text>
                  <Text>Sentra Kreatif : Puji</Text>
                </VStack>
              </VStack>
            </TabPanel>
            <TabPanel>
              <VStack align="start" gap={6}>
                <VStack align="start" spacing={0}>
                  <Text>Ketua : Herry Nugraha, Bairanti</Text>
                  <Text>Wk. Ketua : Adi Nurdiansyah, Baidhuri</Text>
                </VStack>
                <VStack align="start">
                  <Text>Sekretaris 1 : Dinar, Rangga</Text>
                  <Text>Sekretaris 2 : Annisa, Heru Martin</Text>
                </VStack>
                <VStack align="start">
                  <Text>Bendahara 1 : Tia, Bimo </Text>
                  <Text>Bendahara 2 : Elisa, Muslich</Text>
                </VStack>
                <VStack align="start">
                  <Text fontWeight="bold">Bidang Tarbiyah </Text>
                  <Text>Ketua : Samsam Nurhidayat</Text>
                  <Text>Wakil : Achmad Syaefillah</Text>
                </VStack>
                <VStack align="start">
                  <Text fontWeight="bold">Bidang Ukhuwah</Text>
                  <Text>Ketua: Pinto Jaya</Text>
                  <Text>Wakil: Wan Yoga</Text>
                </VStack>
              </VStack>
            </TabPanel>
            <TabPanel>
              <Text>Ketua: Haris Dini, Bude </Text>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </Fade>
    </ContentWrapper>
  );
};

export default PengurusPage;
