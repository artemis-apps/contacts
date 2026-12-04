import type { Translation } from '@ismou-workspace/translations';
import type { ContactsMessages } from './en';

export const fr: Translation<ContactsMessages> = {
  layout: {
    appName: 'Contacts',
    readOnly: 'Accès en lecture seule',
    search: 'Rechercher des contacts',
    navigation: 'Contacts',
    views: 'Vues',
    backToContacts: 'Retour aux contacts',
  },
  contacts: {
    views: {
      all: 'Tous les contacts',
      shared: 'Partagés avec moi',
      recent: 'Ajoutés récemment',
      company: 'Par entreprise',
    },
    viewCounts: {
      all: (count: number) => (count <= 1 ? `${count} contact` : `${count} contacts`),
      shared: (count: number) =>
        count <= 1 ? `${count} contact partagé avec vous` : `${count} contacts partagés avec vous`,
      recent: (count: number) =>
        count <= 1
          ? `${count} ajouté ces 30 derniers jours`
          : `${count} ajoutés ces 30 derniers jours`,
      company: (count: number) => (count <= 1 ? `${count} entreprise` : `${count} entreprises`),
    },
    groups: {
      today: 'Aujourd’hui',
      thisWeek: 'Cette semaine',
      thisMonth: 'Ce mois-ci',
      noCompany: 'Sans entreprise',
    },
    list: {
      labelTitle: 'Libellé',
      people: (count: number) => (count <= 1 ? `${count} personne` : `${count} personnes`),
      results: (count: number, search: string) =>
        count <= 1
          ? `${count} résultat pour « ${search} »`
          : `${count} résultats pour « ${search} »`,
      loading: 'Chargement des contacts',
      loadFailed: 'Impossible de charger les contacts',
      unavailable: (app: string) => `${app} est injoignable : ses contacts manquent.`,
      backToAll: 'Retour à tous les contacts',
      clearSearch: 'Effacer la recherche',
      noDetails: 'Aucune coordonnée',
      actionsFor: (name: string) => `Actions pour ${name}`,
      in: (app: string) => `Dans ${app}`,
    },
    empty: {
      empty: {
        title: 'Votre carnet d’adresses est vide',
        description:
          'Ajoutez les personnes avec qui vous travaillez et gardez leurs coordonnées à portée de clic.',
      },
      noResults: {
        title: (search: string) => `Aucun contact ne correspond à « ${search} »`,
        description: 'Essayez un prénom, un nom, une adresse e-mail ou une entreprise.',
      },
      noRecent: {
        title: 'Aucun nouveau contact récemment',
        description: 'Les contacts ajoutés ces 30 derniers jours s’affichent ici.',
      },
      noShared: {
        title: 'Rien n’a encore été partagé avec vous',
        description: 'Les contacts que d’autres personnes partagent avec vous s’affichent ici.',
      },
      emptyLabel: {
        title: 'Aucun contact ne porte ce libellé',
        description: 'Ajoutez ce libellé depuis la fiche d’un contact, ou déposez-le dessus.',
      },
      unknownLabel: {
        title: 'Ce libellé n’existe plus',
        description: 'Il a peut-être été supprimé.',
      },
    },
    menu: {
      email: 'Envoyer un e-mail',
      call: 'Appeler',
      openIn: (app: string) => `Ouvrir dans ${app}`,
      moveTo: 'Déplacer vers',
      labels: 'Libellés',
    },
    detail: {
      closeContact: 'Fermer le contact',
      email: 'E-mail',
      call: 'Appeler',
      loadFailed: 'Impossible de charger ce contact',
      goneTitle: 'Ce contact n’existe plus',
      goneDescription:
        'Il a peut-être été supprimé ou déplacé. Choisissez quelqu’un dans la liste.',
      sharedWithYou: (level: string) => `Partagé avec vous · ${level}`,
      savedIn: (app: string) => `Enregistré dans ${app}`,
      saveFailed: 'Impossible d’enregistrer cette modification.',
    },
    fields: {
      firstName: { label: 'Prénom', placeholder: 'Ajouter un prénom' },
      lastName: { label: 'Nom', placeholder: 'Ajouter un nom' },
      email: { label: 'E-mail', placeholder: 'Ajouter une adresse e-mail' },
      phone: { label: 'Téléphone', placeholder: 'Ajouter un numéro de téléphone' },
      company: { label: 'Entreprise', placeholder: 'Ajouter une entreprise' },
      birthday: { label: 'Anniversaire', placeholder: 'Ajouter une date d’anniversaire' },
    },
    validation: {
      firstName: 'Saisissez un prénom de 100 caractères maximum.',
      lastName: 'Utilisez 100 caractères maximum.',
      email: 'Saisissez une adresse e-mail valide.',
      phone: 'Utilisez 40 caractères maximum.',
      company: 'Utilisez 120 caractères maximum.',
      birthday: 'Saisissez une date valide.',
    },
    provenance: {
      addedByYou: 'Ajouté par vous via',
      addedByOther: 'Ajouté par un autre compte via',
      updated: (date: string) => `Modifié le ${date}`,
    },
    avatar: {
      change: 'Changer la photo',
      title: 'Photo du contact',
      description: (name: string) =>
        `Importez une photo de ${name}, ou laissez-nous dessiner un visage.`,
    },
    create: {
      action: 'Nouveau contact',
      title: 'Nouveau contact',
      description:
        'Commencez par un nom ; ajoutez l’e-mail, le téléphone et l’entreprise juste après.',
      failed: 'Impossible de créer le contact',
      submit: 'Créer le contact',
      saveIn: 'Enregistrer dans',
    },
    delete: {
      title: (name: string) => `Supprimer ${name} ?`,
      description:
        'Ce contact et toutes les informations enregistrées avec lui seront définitivement supprimés.',
      descriptionAt: (app: string) =>
        `Ce contact sera définitivement supprimé de ${app}, avec toutes les informations enregistrées avec lui.`,
      failed: 'Impossible de supprimer',
    },
    move: {
      failed: 'Impossible de déplacer le contact',
    },
  },
  labels: {
    section: 'Libellés',
    new: 'Nouveau libellé',
    empty: 'Ajoutez des libellés à vos contacts pour les retrouver en un clic.',
    actionsFor: (name: string) => `Actions pour le libellé ${name}`,
    contactCount: (count: number) => (count <= 1 ? `${count} contact` : `${count} contacts`),
    added: (name: string, label: string) => `Libellé « ${label} » ajouté à ${name}`,
    addFailed: (name: string) => `Impossible d’ajouter le libellé à ${name}`,
    colors: {
      blue: 'Bleu',
      cyan: 'Cyan',
      green: 'Vert',
      violet: 'Violet',
      yellow: 'Jaune',
      orange: 'Orange',
      red: 'Rouge',
    },
    form: {
      createTitle: 'Nouveau libellé',
      editTitle: 'Modifier le libellé',
      createDescription: 'Regroupez des contacts de toutes provenances sous un nom et une couleur.',
      editDescription: 'Tous les contacts qui le portent affichent la modification.',
      name: 'Nom',
      color: 'Couleur',
      invalidName: 'Saisissez un nom de 60 caractères maximum.',
      create: 'Créer le libellé',
      failed: 'Impossible d’enregistrer le libellé',
    },
    delete: {
      title: (name: string) => `Supprimer le libellé « ${name} » ?`,
      description: 'Ses contacts restent où ils sont ; seul le libellé disparaît.',
      failed: 'Impossible de supprimer',
      submit: 'Supprimer le libellé',
    },
    picker: {
      edit: 'Modifier les libellés',
      title: 'Libellés',
      none: 'Aucun libellé pour l’instant.',
      saveFailed: 'Impossible d’enregistrer les libellés',
    },
  },
};
