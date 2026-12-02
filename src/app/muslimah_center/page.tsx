import { requireGoogleUser } from '~/lib/auth/chatGate';
import rawData from '~/lib/data/muslimah_center.json';
import { censorName } from '~/lib/utils/censorName';

import MuslimahCenterClient, { type Sentra } from './MuslimahCenterClient';

const data = rawData as Sentra[];

const maskLinkTitle = (linkTitle?: string) =>
  linkTitle && linkTitle.toLowerCase() !== 'contact'
    ? censorName(linkTitle)
    : linkTitle;

const MuslimahCenterPage = async () => {
  const viewer = await requireGoogleUser();
  const canView = Boolean(viewer);

  const sentras: Sentra[] = canView
    ? data
    : data.map((sentra) => ({
        ...sentra,
        linkTitle: maskLinkTitle(sentra.linkTitle),
      }));

  return <MuslimahCenterClient sentras={sentras} canView={canView} />;
};

export default MuslimahCenterPage;
