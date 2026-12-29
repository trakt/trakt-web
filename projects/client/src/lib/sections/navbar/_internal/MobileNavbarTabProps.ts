export type MobileNavbarTabProps = ChildrenProps & {
  href: string;
  title: string;
  activeMatch?: 'exact' | 'nested';
  indicatorGroup?: string;
};
