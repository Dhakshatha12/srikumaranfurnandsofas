import type { Metadata } from 'next';
import { BeingBuilt } from '@/components/layout/being-built';

export const metadata: Metadata = { title: 'Sofas' };

export default function SofasPage() {
  return <BeingBuilt title="Sofas">This page is being built next. It will hold every sofa, with filters for shape and fabric.</BeingBuilt>;
}
