import { defineField, defineType } from 'sanity'
import { isSafeDocsHref } from '../../content/docs-contract'
import { publishedIdentity } from '../glossaryIdentity'
import { isTeamPortrait, shortBioLimit } from '../../content/team-contract'
const nonBlank=(v:unknown)=>typeof v==='string'&&v.trim().length>0||'Enter nonempty text.'
const researchProfileId = 'author-doefin-research'
const isResearchProfile = (id?: string) => !!id && publishedIdentity(id) === researchProfileId
export const authorProfile=defineType({name:'authorProfile',title:'Author profile',type:'document',initialValue:{kind:'person'},fields:[
  defineField({name:'slug',title:'Author ID',type:'string',readOnly:({document})=>isResearchProfile(document?._id),validation:r=>r.required().custom(async (v,{document,getClient})=>{
    if (isResearchProfile(document?._id)) return v === 'doefin-research' || 'Use the existing Doefin Research ID.'
    if (typeof v !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) || v === 'doefin-research') return 'Use a different ID with lowercase letters, numbers and hyphens.'
    const ids = await getClient({apiVersion:'2025-02-19'}).withConfig({perspective:'raw',useCdn:false})
      .fetch<string[]>('*[_type == "authorProfile" && slug == $slug]._id', {slug:v})
    const id = document?._id ? publishedIdentity(document._id) : undefined
    return ids.every(candidate=>publishedIdentity(candidate)===id) || 'Another author profile uses this ID.'
  })}),
  defineField({name:'kind',type:'string',readOnly:({document})=>isResearchProfile(document?._id),options:{list:[{title:'Organisation',value:'organization'},{title:'Person',value:'person'}]},validation:r=>r.required()}),
  defineField({name:'name',type:'string',validation:r=>r.required().custom(nonBlank)}),
  defineField({name:'url',type:'string',validation:r=>r.custom((v,{document})=>(!isResearchProfile(document?._id) && v == null) || isSafeDocsHref(v) || 'Use a site path or an HTTPS URL.')}),
  defineField({name:'description',type:'text',rows:4,validation:r=>r.custom((v,{document})=>(!isResearchProfile(document?._id) && v == null) || nonBlank(v))}),
  defineField({name:'metadataDescription',title:'Structured data description',type:'text',rows:3,validation:r=>r.custom(v=>v===undefined||v===null||nonBlank(v)===true||'Enter nonempty text.')}),
  defineField({name:'sameAs',title:'External identity URLs',type:'array',of:[{type:'url'}],description:'Public profiles, such as LinkedIn or X. A person needs at least one for their team page to appear.',validation:r=>r.unique()}),
  // Team page fields (content/team-contract.ts). A person's page appears only when all of them are set.
  defineField({name:'jobTitle',title:'Job title',type:'string',hidden:({document})=>document?.kind!=='person'}),
  defineField({name:'portrait',title:'Portrait',type:'string',hidden:({document})=>document?.kind!=='person',description:'Path of a real photo of the person already on this site, such as /images/v3/team/matteo-spinosa.webp. Never a generated image.',validation:r=>r.custom(v=>v==null||isTeamPortrait(v)||'Use a path under /images/v3/team/.')}),
  defineField({name:'shortBio',title:'Short bio',type:'text',rows:3,hidden:({document})=>document?.kind!=='person',description:`As approved by the person. Shown on the team page. Up to ${shortBioLimit} characters.`,validation:r=>r.max(shortBioLimit)}),
  defineField({name:'bio',title:'Longer bio (optional)',type:'array',of:[{type:'text'}],hidden:({document})=>document?.kind!=='person'}),
  defineField({name:'knowsAbout',title:'Subjects they write about (optional)',type:'array',of:[{type:'string'}],options:{layout:'tags'},hidden:({document})=>document?.kind!=='person'}),
  defineField({name:'order',title:'Order on the team page',type:'number',initialValue:100,hidden:({document})=>document?.kind!=='person'}),
  defineField({name:'showOnTeam',title:'Show a team page',type:'boolean',initialValue:false,hidden:({document})=>document?.kind!=='person',description:'The page appears only when this is on and the portrait, job title, short bio and at least one profile URL are set.'}),
],preview:{select:{title:'name',subtitle:'kind'}}})
