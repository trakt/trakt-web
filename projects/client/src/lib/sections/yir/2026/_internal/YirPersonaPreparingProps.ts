import type { YirDetail } from '$lib/requests/models/YirDetail.ts';

export type YirPersonaPreparingProps = {
  year: number;
  detail: YirDetail | null;
  isDelayed: boolean;
  onyearsofar: () => void;
};
