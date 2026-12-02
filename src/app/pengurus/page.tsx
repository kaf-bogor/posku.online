import { requireGoogleUser } from '~/lib/auth/chatGate';

import PengurusClient from './PengurusClient';
import {
  maskOldPeriods,
  maskPengurusData,
  OLD_PERIODS,
  PERIOD_DATA,
} from './pengurusData';

const PengurusPage = async () => {
  // Nama pengurus hanya dikirim ke browser bila user sudah login.
  const viewer = await requireGoogleUser();
  const canView = Boolean(viewer);

  return (
    <PengurusClient
      canView={canView}
      periods={canView ? PERIOD_DATA : maskPengurusData(PERIOD_DATA)}
      oldPeriods={canView ? OLD_PERIODS : maskOldPeriods(OLD_PERIODS)}
    />
  );
};

export default PengurusPage;
