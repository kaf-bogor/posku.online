'use client';

import { Box, useColorModeValue } from '@chakra-ui/react';

type Teacher = { role: string; name: string };
type ClassInfo = { name: string; teachers: Teacher[] };

const ROOT_X = 40;
const ROOT_W = 240;
const ROOT_H = 64;
const ROOT_CX = ROOT_X + ROOT_W / 2;
const ROOT_RIGHT = ROOT_X + ROOT_W;
const CLASS_X = 360;
const CLASS_W = 300;
const PAD = 40;
const GAP = 16;
const BUS_X = 320;

function slugify(value: string): string {
  return value.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
}

export default function KelasOrgChart({
  classes,
  tahunAjaran,
}: {
  classes: ClassInfo[];
  tahunAjaran: string;
}) {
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

  const slug = `kelas-org-${slugify(tahunAjaran) || 'ta'}`;

  const nodeHeights = classes.map(
    (c) => Math.ceil(Math.max(64, 44 + c.teachers.length * 18) / 4) * 4
  );
  const totalH =
    nodeHeights.reduce((sum, h) => sum + h, 0) +
    Math.max(0, classes.length - 1) * GAP;

  const canvasW = CLASS_X + CLASS_W + PAD;
  const legendSepY = PAD + totalH + 40;
  const legendTextY = legendSepY + 28;
  const canvasH = legendTextY + 20;

  let cursor = PAD;
  const classY = nodeHeights.map((h) => {
    const y = cursor;
    cursor += h + GAP;
    return y;
  });
  const classCy = classY.map((y, i) => y + nodeHeights[i] / 2);

  const stackTop = classCy.length ? classCy[0] : PAD;
  const stackBottom = classCy.length ? classCy[classCy.length - 1] : PAD;
  const rootCy = (stackTop + stackBottom) / 2;
  const rootY = rootCy - ROOT_H / 2;

  return (
    <Box overflowX="auto" maxW="100%">
      <svg
        viewBox={`0 0 ${canvasW} ${canvasH}`}
        role="img"
        aria-labelledby={`${slug}-title ${slug}-desc`}
        style={{ display: 'block', width: '100%', minWidth: canvasW }}
      >
        <title id={`${slug}-title`}>
          Bagan kelas dan pengajar Kuttab Al-Fatih Bogor TA {tahunAjaran}
        </title>
        <desc id={`${slug}-desc`}>
          Bagan organisasi dari kiri ke kanan: Kuttab Al-Fatih Bogor TA{' '}
          {tahunAjaran} membawahi {classes.length} kelas, dan setiap kelas
          mencantumkan pengajarnya.
        </desc>

        {/* Konektor */}
        <g
          stroke={muted}
          strokeWidth="1.2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={`M ${ROOT_RIGHT} ${rootCy} L ${BUS_X} ${rootCy}`} />
          <path d={`M ${BUS_X} ${stackTop} L ${BUS_X} ${stackBottom}`} />
          {classes.map((classInfo, i) => (
            <line
              key={classInfo.name}
              x1={BUS_X}
              y1={classCy[i]}
              x2={CLASS_X}
              y2={classCy[i]}
            />
          ))}
        </g>

        {/* Root */}
        <g fontFamily="inherit">
          <rect
            x={ROOT_X}
            y={rootY}
            width={ROOT_W}
            height={ROOT_H}
            rx="6"
            fill={paper}
          />
          <rect
            x={ROOT_X}
            y={rootY}
            width={ROOT_W}
            height={ROOT_H}
            rx="6"
            fill={accentTint}
            stroke={accent}
            strokeWidth="1.2"
          />
          <text
            x={ROOT_CX}
            y={rootY + 30}
            textAnchor="middle"
            fill={ink}
            fontSize="14"
            fontWeight="600"
          >
            Kuttab Al-Fatih
          </text>
          <text
            x={ROOT_CX}
            y={rootY + 48}
            textAnchor="middle"
            fill={muted}
            fontSize="10"
          >
            {`TA ${tahunAjaran} · ${classes.length} kelas`}
          </text>
        </g>

        {/* Kelas & pengajar */}
        {classes.map((classInfo, i) => {
          const y = classY[i];
          const h = nodeHeights[i];
          return (
            <g key={classInfo.name} fontFamily="inherit">
              <rect
                x={CLASS_X}
                y={y}
                width={CLASS_W}
                height={h}
                rx="6"
                fill={paper}
              />
              <rect
                x={CLASS_X}
                y={y}
                width={CLASS_W}
                height={h}
                rx="6"
                fill={fill}
                stroke={ink}
                strokeWidth="1"
              />
              <text
                x={CLASS_X + 16}
                y={y + 24}
                fill={ink}
                fontSize="13"
                fontWeight="600"
              >
                {classInfo.name}
              </text>
              {classInfo.teachers.length === 0 ? (
                <text x={CLASS_X + 16} y={y + 46} fill={muted} fontSize="10">
                  Pengajar belum terisi
                </text>
              ) : (
                classInfo.teachers.map((teacher, tIndex) => (
                  <text
                    key={`${teacher.role}-${teacher.name}`}
                    x={CLASS_X + 16}
                    y={y + 46 + tIndex * 18}
                    fill={muted}
                    fontSize="10"
                  >
                    {teacher.role
                      ? `${teacher.role}: ${teacher.name}`
                      : teacher.name}
                  </text>
                ))
              )}
            </g>
          );
        })}

        {/* Legend */}
        <g fontFamily="inherit">
          <line
            x1={PAD}
            y1={legendSepY}
            x2={canvasW - PAD}
            y2={legendSepY}
            stroke={border}
            strokeWidth="1"
          />
          <text
            x={PAD}
            y={legendTextY}
            fill={muted}
            fontSize="10"
            letterSpacing="0.08em"
          >
            KETERANGAN
          </text>
          <rect
            x="140"
            y={legendTextY - 10}
            width="16"
            height="12"
            rx="2"
            fill={accentTint}
            stroke={accent}
          />
          <text x="164" y={legendTextY} fill={muted} fontSize="10">
            Kuttab
          </text>
          <rect
            x="248"
            y={legendTextY - 10}
            width="16"
            height="12"
            rx="2"
            fill={fill}
            stroke={ink}
          />
          <text x="272" y={legendTextY} fill={muted} fontSize="10">
            Kelas &amp; pengajar
          </text>
        </g>
      </svg>
    </Box>
  );
}
