import { loadAudit, computeMetaVector } from '@/lib/audit';
import { DashboardClient } from '@/components/DashboardClient';

export default function Dashboard() {
  const audit = loadAudit();
  
  // Pre-compute meta vectors on server
  const auditWithVectors = audit.map(a => ({
    ...a,
    metaVector: computeMetaVector(a)
  }));
  
  return <DashboardClient audit={auditWithVectors} />;
}