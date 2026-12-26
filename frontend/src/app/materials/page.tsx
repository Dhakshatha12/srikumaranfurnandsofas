import type { Metadata } from 'next';
import { BeingBuilt } from '@/components/layout/being-built';

export const metadata: Metadata = { title: 'Fabrics' };

export default function MaterialsPage() {
  return <BeingBuilt title="Fabrics">This page is still to be built. It will show each fabric up close, with its colours.</BeingBuilt>;
}
