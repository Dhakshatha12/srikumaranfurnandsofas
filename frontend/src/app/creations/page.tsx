import type { Metadata } from 'next';
import { BeingBuilt } from '@/components/layout/being-built';

export const metadata: Metadata = { title: 'Our creations' };

export default function CreationsPage() {
  return <BeingBuilt title="Our creations">This page is still to be built. It will show finished sofas in customers’ homes.</BeingBuilt>;
}
