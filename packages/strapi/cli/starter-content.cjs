const emailDefaults = require('../src/plugins/emails/templates.json');

async function importStarterContent(app) {
  const homepage = app.documents('api::homepage.homepage');
  if (!(await homepage.findFirst())) {
    await homepage.create({
      status: 'published',
      data: {
        headerHeadline: 'Gemeinsam nutzen',
        headerDescription:
          'Finde Ressourcen, die du in deiner Nähe ausleihen kannst.',
        resourcesSectionHeadline: 'Ressourcen entdecken',
        accordionSectionHeadline: 'So funktioniert die Ausleihe',
        accordionAccordion: {
          accordionItems: [
            {
              title: 'Wie frage ich eine Ressource an?',
              description:
                'Öffne eine Ressource und wähle den gewünschten Zeitraum für deine Anfrage.',
            },
          ],
        },
      },
    });
  }

  const search = app.documents(
    'api::resources-search-page.resources-search-page'
  );
  if (!(await search.findFirst())) {
    await search.create({
      data: {
        header: { headline: 'Ressourcen suchen' },
        faqSectionHeadline: 'Häufige Fragen',
      },
    });
  }

  if (!app.plugin('emails')) return;
  const templates = app.documents('plugin::emails.email-template');
  const existing = await templates.findFirst();
  if (!existing) {
    await templates.create({ data: emailDefaults });
    return;
  }
  const missing = Object.fromEntries(
    Object.entries(emailDefaults).filter(([field]) => !existing[field]?.trim())
  );
  if (Object.keys(missing).length) {
    await templates.update({ documentId: existing.documentId, data: missing });
  }
}

module.exports = { importStarterContent };
