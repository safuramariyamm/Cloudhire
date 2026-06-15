import { Suspense } from 'react';
import ApplicantsClient from './ApplicantsClient';

export default function ApplicantsPage() {
  return (
    <Suspense>
      <ApplicantsClient />
    </Suspense>
  );
}