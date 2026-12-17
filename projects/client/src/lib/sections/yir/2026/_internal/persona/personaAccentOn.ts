import type { YirPersonaId } from '$lib/requests/models/YirPersonaId.ts';
import { contrastedAccent } from './contrastedAccent.ts';
import { personaPalette } from './personaPalette.ts';

type PersonaAccentOnParams = {
  id: YirPersonaId;
  on: YirPersonaId;
  minContrast: number;
};

export function personaAccentOn({
  id,
  on,
  minContrast,
}: PersonaAccentOnParams): string {
  return contrastedAccent({
    color: personaPalette(id).accent,
    against: personaPalette(on).background,
    minContrast,
  });
}
