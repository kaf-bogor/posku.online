import { requireGoogleUser } from '~/lib/auth/chatGate';
import rawData from '~/lib/data/kalender_posku.json';
import { censorName } from '~/lib/utils/censorName';
import type { KalenderData } from '~/lib/utils/kalender';

import KalenderPoskuClient from './KalenderPoskuClient';

const data = rawData as KalenderData;

const maskPic = (pic?: string) => (pic ? censorName(pic) : pic);

const KalenderPoskuPage = async () => {
  const viewer = await requireGoogleUser();
  const canView = Boolean(viewer);

  const visibleData: KalenderData = canView
    ? data
    : {
        ...data,
        events: data.events.map((event) => ({
          ...event,
          pic: maskPic(event.pic),
        })),
        ongoing_programs: data.ongoing_programs.map((program) => ({
          ...program,
          pic: maskPic(program.pic),
        })),
      };

  return <KalenderPoskuClient data={visibleData} canView={canView} />;
};

export default KalenderPoskuPage;
