import { DocumentTemplateEditor, type TemplateDesignerProps } from './document-template-editor'

export function ReportTemplateDesigner(props: TemplateDesignerProps) {
  return <DocumentTemplateEditor {...props} />
}

export type { TemplateDesignerProps }
