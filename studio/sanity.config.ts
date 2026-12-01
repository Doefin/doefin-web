'use client'

import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { permanentSlugPublishAction } from './permanentSlugPublishAction'
import { glossaryTerm } from './schemaTypes/glossaryTerm'
import { topic } from './schemaTypes/topic'
import { editorialArticle } from './schemaTypes/editorialArticle'
import { docPage } from './schemaTypes/docPage'
import { toolGuide } from './schemaTypes/toolGuide'
import { faqItem } from './schemaTypes/faqItem'
import { homeFaqPlacement } from './schemaTypes/homeFaqPlacement'
import { aboutPage } from './schemaTypes/aboutPage'
import { authorProfile } from './schemaTypes/authorProfile'
import { researchReport } from './schemaTypes/researchReport'
import { researchMethodology } from './schemaTypes/researchMethodology'
import { datedTypes } from './publishDates'

export default defineConfig({
  name: 'doefin-marketing',
  title: 'Doefin Marketing Site',
  projectId: 'yzvr33lo',
  dataset: 'production',
  plugins: [structureTool()],
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  schema: { types: [glossaryTerm, topic, editorialArticle, docPage, toolGuide, faqItem, homeFaqPlacement, aboutPage, authorProfile, researchReport, researchMethodology] },
  document: {
    actions: (previous, context) => {
      if (!['glossaryTerm', 'topic', 'editorialArticle', 'docPage', 'toolGuide', 'faqItem', 'homeFaqPlacement', 'aboutPage', 'authorProfile', 'researchReport', 'researchMethodology'].includes(context.schemaType)) return previous
      const stamped = ['glossaryTerm', 'topic', 'editorialArticle', 'docPage', 'toolGuide', 'researchReport', 'researchMethodology'].includes(context.schemaType)
      const actions = previous.filter(action => !['duplicate', 'restore'].includes(String(action.action))).map(action => stamped && action.action === 'publish' ? permanentSlugPublishAction(action, context) : action)
      // Dated types also get "Publish as update" (studio/publishDates.ts).
      const publish = previous.find(action => action.action === 'publish')
      return context.schemaType in datedTypes && publish ? [...actions, permanentSlugPublishAction(publish, context, { asUpdate: true })] : actions
    },
  },
})
