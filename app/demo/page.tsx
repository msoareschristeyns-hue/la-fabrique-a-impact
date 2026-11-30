import type { Metadata } from 'next';
import DemoWorkspace from '../../components/DemoWorkspace';

export const metadata: Metadata = {
  title: 'Démo sans compte | La Fabrique à Impact',
  description: 'Essayez le parcours RSE d’une PME fictive, de ses priorités à la synthèse, sans compte ni mot de passe.',
};

export default function DemoPage() {
  return <DemoWorkspace />;
}
