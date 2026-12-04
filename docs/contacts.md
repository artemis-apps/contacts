# Contacts

The contacts app provides `contacts.contact` and shows the contacts of every provider in one list: search, create (at a provider picked among those taking contacts, the contacts app first), edit, delete, move to another provider. Pictures (`photo`, `avatar`) are offered only for providers implementing those operations.

**Labels** are the contacts app's own (`/api/labels`, its session): a name and a colour, each account's, holding references (`{ providerId, ownerId, contactId }`) to contacts of any provider. A contact no provider answers for is simply not shown; moving a contact carries its labels along, deleting it drops them.

- Its server serves contacts as a provider only: each contact belongs to its owner (`sub` of the provider token) and records who created it, through which app; `within` a shared contact, a call reaches that contact only. Its web client reaches every contact, its own included, through the relay.
- The list mixes every provider's contacts, their own and those shared with the account; each row shows its provider's icon once several providers answer, and a provider that could not be reached is named above the list. Rows can be dropped on a label of the sidebar.
- What a contact offers follows its provider and the account's access (`useEntityAbility`): fields are edited where `update` is allowed, deleted where `delete` is, and its picture changes where the provider implements both `photo` and `avatar` (the picker offers both). A contact of another provider links to its page there ("Open in Google").
- Creating offers the providers that store the account's own contacts (`consented`), are reachable and implement `create`, in the core's order; a single one is used without asking.
- Moving is offered on the account's own contacts, to its other creating providers: created there from its fields (`contactInputOf`), then deleted here, then its labels follow (`POST memberMove`). A generated face follows where the target draws faces; a photo stays behind.
- Labelling changes no contact: the label routes need `contacts.contact:read` only. When an account is deleted, its contacts (with their photos) and its labels go, and so do the references in anyone's labels to the contacts it owned.
