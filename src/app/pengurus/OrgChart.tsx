'use client';

import { Box, useColorModeValue } from '@chakra-ui/react';

import { MaskedSvgText } from './maskedName';

export type OrgDivision = {
  cy: number;
  name: string;
  lines: string[];
};

export type OrgChild = {
  name: string;
  people: string[];
};

export type OrgCenter = {
  cy: number;
  name: string;
  subtitle: string;
  children: OrgChild[];
};

export type OrgPeriodData = {
  period: string;
  ketua: string;
  divisions: OrgDivision[];
  centers: OrgCenter[];
  height: number;
};

const CHILD_COLS = [780, 1020, 1260];
const CHILD_ROW_STEP = 116;
const KETUA_CY = 404;

const OrgChart = ({ data }: { data: OrgPeriodData }) => {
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

  const trunkTop = data.divisions[0].cy;
  const trunkBottom = data.centers[data.centers.length - 1].cy;
  const taps = [
    ...data.divisions.slice(1).map((d) => d.cy),
    ...data.centers.map((c) => c.cy),
  ];
  const legendY = data.height - 60;

  return (
    <Box overflowX="auto" maxW="100%" pb={4}>
      <svg
        viewBox={`0 0 1400 ${data.height}`}
        role="img"
        aria-labelledby="pengurus-org-title pengurus-org-desc"
        style={{ display: 'block', width: '100%', minWidth: 1400 }}
      >
        <title id="pengurus-org-title">
          {`Struktur Pengurus Posku ${data.period}`}
        </title>
        <desc id="pengurus-org-desc">
          Bagan organisasi pengurus Posku periode {data.period} dari kiri ke
          kanan: Ketua Posku membawahi Sekretariat, Bendahara, Media, serta{' '}
          {data.centers.map((c) => c.name).join(' dan ')}, yang masing-masing
          membawahi bidang dan sentra.
        </desc>

        {/* Konektor Ketua -> divisi & center */}
        <g
          stroke={muted}
          strokeWidth="1.2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={`M 280 ${KETUA_CY} L 320 ${KETUA_CY}`} />
          <path
            d={`M 360 ${trunkTop} L 328 ${trunkTop} Q 320 ${trunkTop} 320 ${
              trunkTop + 8
            } L 320 ${trunkBottom - 8} Q 320 ${trunkBottom} 328 ${trunkBottom} L 360 ${trunkBottom}`}
          />
          {taps.map((tapY) => (
            <line key={tapY} x1="320" y1={tapY} x2="360" y2={tapY} />
          ))}
        </g>

        {/* Konektor center -> bidang & sentra */}
        {data.centers.map((center) => (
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
            y={KETUA_CY - 32}
            width="240"
            height="64"
            rx="6"
            fill={paper}
          />
          <rect
            x="40"
            y={KETUA_CY - 32}
            width="240"
            height="64"
            rx="6"
            fill={accentTint}
            stroke={accent}
            strokeWidth="1.2"
          />
          <text
            x="160"
            y={KETUA_CY - 2}
            textAnchor="middle"
            fill={ink}
            fontSize="14"
            fontWeight="600"
          >
            Ketua POSKU
          </text>
          <MaskedSvgText
            x={160}
            y={KETUA_CY + 16}
            text={data.ketua}
            fill={muted}
          />
        </g>

        {/* Divisi */}
        {data.divisions.map((node) => (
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
              <MaskedSvgText
                key={line}
                x={480}
                y={node.cy + 8 + index * 18}
                text={line}
                fill={muted}
              />
            ))}
          </g>
        ))}

        {/* Center (induk bidang & sentra) */}
        {data.centers.map((center) => (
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
              {center.subtitle}
            </text>
          </g>
        ))}

        {/* Bidang & sentra */}
        {data.centers.map((center) =>
          center.children.map((child, index) => {
            const col = index % 3;
            const row = Math.floor(index / 3);
            const colCx = CHILD_COLS[col];
            const y = center.cy - 96 + row * CHILD_ROW_STEP;
            const nameY = y + (child.people.length > 0 ? 28 : 44);
            return (
              <g key={`${center.name}-${child.name}`} fontFamily="inherit">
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
                  y={nameY}
                  textAnchor="middle"
                  fill={ink}
                  fontSize="13"
                  fontWeight="600"
                >
                  {child.name}
                </text>
                {child.people.map((line, lineIndex) => (
                  <MaskedSvgText
                    key={line}
                    x={colCx}
                    y={y + 50 + lineIndex * 16}
                    text={line}
                    fill={muted}
                  />
                ))}
              </g>
            );
          })
        )}

        {/* Legend */}
        <g fontFamily="inherit">
          <line
            x1="40"
            y1={legendY}
            x2="1360"
            y2={legendY}
            stroke={border}
            strokeWidth="1"
          />
          <text
            x="40"
            y={legendY + 28}
            fill={muted}
            fontSize="10"
            letterSpacing="0.08em"
          >
            KETERANGAN
          </text>
          <rect
            x="140"
            y={legendY + 18}
            width="16"
            height="12"
            rx="2"
            fill={accentTint}
            stroke={accent}
          />
          <text x="164" y={legendY + 28} fill={muted} fontSize="10">
            Pimpinan
          </text>
          <rect
            x="248"
            y={legendY + 18}
            width="16"
            height="12"
            rx="2"
            fill={fill}
            stroke={ink}
          />
          <text x="272" y={legendY + 28} fill={muted} fontSize="10">
            Divisi, bidang &amp; sentra
          </text>
        </g>
      </svg>
    </Box>
  );
};

export default OrgChart;
