import { WEBVIEW_PARAMS } from '$lib/utils/url/webviewParams.ts';

type YirOwnerCredential = { slurm: string } | { token: string };

type ResolveYirOwnerCredentialProps = {
  searchParams: URLSearchParams;
  token: string | Nil;
};

export function resolveYirOwnerCredential({
  searchParams,
  token,
}: ResolveYirOwnerCredentialProps): YirOwnerCredential | null {
  const slurm = searchParams.get(WEBVIEW_PARAMS.slurm);
  if (slurm) return { slurm };
  if (token) return { token };

  return null;
}
