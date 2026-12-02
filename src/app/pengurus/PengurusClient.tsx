'use client';

import {
  Fade,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Text,
  VStack,
} from '@chakra-ui/react';
import { useCallback, useEffect, useState } from 'react';

import ContentWrapper from '~/app/components/ContentWrapper';

import { MaskedLine, NameVisibilityProvider } from './maskedName';
import OrgChart from './OrgChart';
import type {
  OldPeriodsData,
  PengurusData,
  PengurusPeriodKey,
} from './pengurusData';

const PERIODE_TABS = [
  '2026-2027',
  '2025-2026',
  '2024-2025',
  '2023-2024',
  '2022-2023',
] as const;

type PengurusClientProps = {
  canView: boolean;
  periods: PengurusData;
  oldPeriods: OldPeriodsData;
};

const PengurusClient = ({
  canView,
  periods,
  oldPeriods,
}: PengurusClientProps) => {
  const [tabIndex, setTabIndex] = useState(0);

  const login = useCallback(() => {
    const target = window.location.pathname + window.location.search;
    window.location.assign(
      `/api/auth/google?next=${encodeURIComponent(target)}`
    );
  }, []);

  useEffect(() => {
    const applyFromUrl = () => {
      const ta = new URLSearchParams(window.location.search).get('ta');
      const idx = ta
        ? PERIODE_TABS.indexOf(ta as (typeof PERIODE_TABS)[number])
        : 0;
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
        <NameVisibilityProvider canView={canView} onLogin={login}>
          <Tabs w="full" index={tabIndex} onChange={handleTabChange}>
            <TabList>
              {PERIODE_TABS.map((periode) => (
                <Tab key={periode}>{periode}</Tab>
              ))}
            </TabList>

            <TabPanels>
              {(['2026-2027', '2025-2026'] as PengurusPeriodKey[]).map(
                (periode) => (
                  <TabPanel key={periode}>
                    <OrgChart data={periods[periode]} />
                  </TabPanel>
                )
              )}
              {(['2024-2025', '2023-2024', '2022-2023'] as const).map(
                (periode) => (
                  <TabPanel key={periode}>
                    <VStack align="start" gap={6}>
                      {oldPeriods[periode].map((group) => (
                        <VStack
                          key={group.heading ?? group.lines[0]}
                          align="start"
                          spacing={2}
                        >
                          {group.heading && (
                            <Text fontWeight="bold">{group.heading}</Text>
                          )}
                          {group.lines.map((line) => (
                            <Text key={line}>
                              <MaskedLine text={line} />
                            </Text>
                          ))}
                        </VStack>
                      ))}
                    </VStack>
                  </TabPanel>
                )
              )}
            </TabPanels>
          </Tabs>
        </NameVisibilityProvider>
      </Fade>
    </ContentWrapper>
  );
};

export default PengurusClient;
