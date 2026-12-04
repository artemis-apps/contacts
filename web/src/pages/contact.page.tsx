import { useParams } from 'react-router';
import { ContactDetail } from '../features/contacts/contact-detail';

/** One contact of any provider, in the detail panel beside the list. */
export function ContactPage() {
  const { providerId = '', ownerId = '', contactId = '' } = useParams();
  // Remounted per contact, so field drafts and errors never leak to the next one.
  return (
    <ContactDetail
      key={JSON.stringify([providerId, ownerId, contactId])}
      contactRef={{ providerId, ownerId, contactId }}
    />
  );
}
