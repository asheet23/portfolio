import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';

type Props = {
  /** Path of a file in the static folder, for example /openapi/trip-planner.yaml. */
  path: string;
  children: React.ReactNode;
};

// Links to a static file and respects the site's baseUrl (for example /portfolio/).
export default function StaticLink({ path, children }: Props) {
  return <a href={useBaseUrl(path)}>{children}</a>;
}
