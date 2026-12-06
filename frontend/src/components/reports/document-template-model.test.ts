import { expect, it } from 'vitest'
import { availableFields, documentFromBlocks, fieldElement, previewDocument, readDocument, writeDocument, type TemplateDocument } from './document-template-model'

it('round-trips literal text, styles and field order without storing browser markup', () => {
  const sheet = document.createElement('div')
  const value: TemplateDocument = {
    version: 1,
    content: [{
      type: 'paragraph', style: 'title', align: 'center',
      runs: [{ text: '<Informe & revisión> ', marks: ['bold'] }, { field: 'section', marks: [] }],
    }, { type: 'field', field: 'grades' }],
  }
  writeDocument(sheet, value)
  expect(sheet.querySelector('script')).toBeNull()
  expect(readDocument(sheet)).toEqual(value)
})

it('splits a line around a table token and ignores visual spacing markers', () => {
  const sheet = document.createElement('div')
  sheet.append(document.createTextNode('Antes'), fieldElement('grades'), document.createTextNode('\u200bDespués'))
  const { content } = readDocument(sheet)
  expect(content.map(node => node.type)).toEqual(['paragraph', 'field', 'paragraph'])
  expect(content.at(-1)).toMatchObject({ runs: [{ text: 'Después' }] })
})

it('converts a saved block template to the same document order without duplicates', () => {
  const converted = documentFromBlocks(
    { blocks: ['header', 'logo', 'roster', 'signatures', 'header'] }, 'notes_section',
  )
  expect(converted.content.map(node => node.type)).toEqual([
    'paragraph', 'paragraph', 'field', 'field', 'field',
  ])
  expect(converted.content.filter(node => node.type === 'field').map(node =>
    node.type === 'field' ? node.field : ''))
    .toEqual(['logo', 'grades', 'signature'])
})

it('keeps legacy free text while converting a saved block template', () => {
  const converted = documentFromBlocks(
    { blocks: ['header', { type: 'text', content: 'Observación previa', align: 'center' }] },
    'notes_section',
  )
  const text = converted.content.find(node => node.type === 'paragraph' && node.runs.some(run => 'text' in run && run.text === 'Observación previa'))
  expect(text).toMatchObject({ align: 'center' })
})

it('renders sample data for the editor preview without saving', () => {
  const preview = previewDocument({
    version: 1,
    content: [
      { type: 'paragraph', runs: [{ field: 'institution' }, { text: ' · ' }, { field: 'section' }] },
      { type: 'field', field: 'grades' },
    ],
  }, 'notes_section')
  expect(preview[0]).toMatchObject({ type: 'paragraph', runs: [
    { text: 'Colegio Demo' }, { text: ' · ' }, { text: '1° A' },
  ] })
  expect(preview[1]).toMatchObject({ type: 'table', headers: expect.arrayContaining(['Estudiante']) })
})

it('limits student fields to individual reports and respects allowed blocks', () => {
  expect(availableFields('notes_section', ['header']).map(([id]) => id)).not.toContain('student_nie')
  expect(availableFields('notes_individual', ['header']).map(([id]) => id)).toContain('student_nie')
  expect(availableFields('attendance_individual', ['header']).map(([id]) => id)).not.toContain('attendance')
})
