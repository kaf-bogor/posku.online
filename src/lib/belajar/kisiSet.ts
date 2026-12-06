import type { ModulId } from '~/lib/types/belajar';

import { CAMPURAN } from './kisiBase';
import type { KisiTopik, Mapel } from './kisiBase';
import { MAPEL_QONUNI_2 } from './kisiKisi';
import { MAPEL_KUTTAB_AWAL_2 } from './kisiKuttabAwal2';

/** Daftar mapel tiap kisi-kisi; kunci = id modul di /belajar/<id>. */
export const KISI: Partial<Record<ModulId, Mapel[]>> = {
  'qonuni-2': MAPEL_QONUNI_2,
  'kuttab-awal-2': MAPEL_KUTTAB_AWAL_2,
};

export function getMapelList(setId: string): Mapel[] | undefined {
  return KISI[setId as ModulId];
}

export function getMapel(setId: string, mapelId: string): Mapel | undefined {
  return getMapelList(setId)?.find((m) => m.id === mapelId);
}

/** Topik dari URL; "campuran" mengembalikan topik campuran semua kuis. */
export function getTopik(
  setId: string,
  mapelId: string,
  topikId: string
): { mapel: Mapel; topik: KisiTopik | null } | undefined {
  const mapel = getMapel(setId, mapelId);
  if (!mapel) return undefined;
  if (topikId === CAMPURAN) return { mapel, topik: null };
  const topik = mapel.topik.find((t) => t.id === topikId);
  return topik ? { mapel, topik } : undefined;
}

export function kisiHref(
  setId: string,
  mapelId?: string,
  topikId?: string
): string {
  return ['/belajar', setId, mapelId, topikId].filter(Boolean).join('/');
}

export { CAMPURAN };
export type { KisiTopik, Mapel };
