import { loadCandidates } from '@/lib/candidates';
import { ExplorerClient } from '@/components/ExplorerClient';

export default function Home() {
  const candidates = loadCandidates();
  return <ExplorerClient candidates={candidates} />;
}
